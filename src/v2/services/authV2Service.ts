import { supabase } from '../../lib/supabase';
import { findStudentV2ByCedula, getV2AuthEmail, type StudentV2 } from '../data/studentsV2';

export interface AuthorizedStudentResult {
  student: StudentV2 | null;
  source: 'supabase' | 'local';
  alreadyRegistered?: boolean;
}

/**
 * Verifica si una cédula pertenece al listado autorizado de V2.
 * Intenta consultar la tabla `v2_students` en Supabase; si aún no ha sido creada,
 * utiliza el listado local de los 42 estudiantes como respaldo seguro.
 */
export async function checkAuthorizedStudentV2(rawCedula: string): Promise<AuthorizedStudentResult> {
  const cleanCedula = rawCedula.replace(/\D/g, '');
  if (!cleanCedula) {
    return { student: null, source: 'local' };
  }

  try {
    const { data, error } = await supabase
      .from('v2_students')
      .select('cedula, nombres, apellidos, seccion, registered')
      .eq('cedula', cleanCedula)
      .maybeSingle();

    if (!error) {
      if (!data) {
        return { student: null, source: 'supabase' };
      }
      return {
        student: {
          no: 0,
          cedula: data.cedula,
          nombres: data.nombres,
          apellidos: data.apellidos,
          seccion: data.seccion || '501',
        },
        source: 'supabase',
        alreadyRegistered: Boolean(data.registered),
      };
    }

    // Si la tabla todavía no existe en Supabase, hacemos fallback al listado local
    console.warn('v2_students no disponible en Supabase aún, usando respaldo local:', error.message);
  } catch (err) {
    console.warn('Error consultando v2_students, usando respaldo local:', err);
  }

  const localStudent = findStudentV2ByCedula(cleanCedula) || null;
  return { student: localStudent, source: 'local' };
}

export async function loginStudentV2(rawCedula: string, password: string) {
  const cleanCedula = rawCedula.replace(/\D/g, '');
  if (!cleanCedula) {
    throw new Error('Ingresa una cédula válida (solo números).');
  }

  const { student } = await checkAuthorizedStudentV2(cleanCedula);
  if (!student) {
    throw new Error('Esta cédula no figura en el manifiesto de la Sección 501. Comunícate con el profesor.');
  }

  const email = getV2AuthEmail(cleanCedula);
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.message.toLowerCase().includes('invalid login credentials')) {
      throw new Error('Cédula o contraseña incorrecta. Si es tu primera vez, regístrate primero en la pestaña "Registrarse".');
    }
    throw new Error(error.message);
  }

  return { user: data.user, student };
}

export async function registerStudentV2(rawCedula: string, password: string) {
  const cleanCedula = rawCedula.replace(/\D/g, '');
  if (!cleanCedula) {
    throw new Error('Ingresa una cédula válida (solo números).');
  }
  if (password.length < 6) {
    throw new Error('La contraseña debe tener al menos 6 caracteres.');
  }

  const { student, source } = await checkAuthorizedStudentV2(cleanCedula);
  if (!student) {
    throw new Error('Esta cédula no está autorizada para registrarse en la Sección 501.');
  }

  const email = getV2AuthEmail(cleanCedula);
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        cedula: student.cedula,
        nombres: student.nombres,
        apellidos: student.apellidos,
        seccion: student.seccion,
        cohort: 'v2-futurama',
      },
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes('already registered')) {
      throw new Error('ALREADY_REGISTERED');
    }
    throw new Error(error.message);
  }

  // Marcar como registrado en v2_students si la tabla existe
  if (source === 'supabase') {
    await supabase
      .from('v2_students')
      .update({ registered: true })
      .eq('cedula', cleanCedula);
  }

  return { user: data.user, student };
}

export async function getCurrentStudentV2() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !user.email?.endsWith('@v2.estudiantes.app')) {
    return null;
  }

  const cedula = user.email.split('@')[0];
  const { student } = await checkAuthorizedStudentV2(cedula);
  if (!student) return null;

  return { user, student };
}

export async function logoutStudentV2() {
  await supabase.auth.signOut();
}
