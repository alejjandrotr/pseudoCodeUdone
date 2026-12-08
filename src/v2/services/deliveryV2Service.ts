import { supabase } from '../../lib/supabase';
import type { StudentV2 } from '../data/studentsV2';

export interface AuthorshipQAItem {
  question_id: number;
  question: string;
  transcript: string;
  duration_sec: number;
}

export interface SubmitDeliveryV2Payload {
  projectId: number;
  submittedBy: StudentV2;
  teamMembers: StudentV2[];
  pseudoFile: File;
  codeFile: File;
  analysisFile: File;
  defenseTranscript: string;
  defenseDurationSec: number;
  authorshipQA: AuthorshipQAItem[];
}

export interface SubmitDeliveryV2Result {
  mode: 'supabase' | 'demo_fallback';
  deliveryId?: number;
  groupId?: number;
  folderPath: string;
  warning?: string;
}

const BUCKET_NAME = 'v2-deliveries';

function getFileExtension(filename: string, fallback: string): string {
  const parts = filename.split('.');
  if (parts.length < 2) return fallback;
  return parts.pop()!.toLowerCase().replace(/[^a-z0-9]/g, '') || fallback;
}

function buildAuthorshipReportText(
  teamMembers: StudentV2[],
  qa: AuthorshipQAItem[]
): string {
  const header = [
    '============================================================',
    'PREGUNTAS ALEATORIAS DE VERIFICACION DE AUTORIA (V2)',
    '============================================================',
    `Equipo: ${teamMembers.map((m) => `${m.nombres} ${m.apellidos} (${m.cedula})`).join(' | ')}`,
    `Fecha: ${new Date().toLocaleString('es-VE')}`,
    '',
  ];

  const body = qa.flatMap((item, idx) => [
    `------------------------------------------------------------`,
    `PREGUNTA ${idx + 1} (ID #${item.question_id})`,
    `Enunciado: ${item.question}`,
    `Duracion grabada: ${item.duration_sec}s`,
    `Respuesta transcrita:`,
    item.transcript.trim() || '(Sin texto transcrito detectado)',
    '',
  ]);

  return [...header, ...body].join('\n');
}

/**
 * Sube la entrega completa a Supabase (tablas v2_* + bucket v2-deliveries).
 * Estructura generada en Storage:
 *   v2-deliveries/proyecto_<projectId>/grupo_<groupId>_<cedulas>/
 *     ├── 00_resumen_entrega.json
 *     ├── 01_pseudocodigo.txt
 *     ├── 02_codigo.<ext>
 *     ├── 03_analisis.<ext>
 *     ├── 04_defensa_oral.txt
 *     └── 05_preguntas_autoria.txt
 */
export async function submitProjectDeliveryV2(
  payload: SubmitDeliveryV2Payload
): Promise<SubmitDeliveryV2Result> {
  const sortedCedulas = payload.teamMembers.map((m) => m.cedula).sort();
  const groupCode = sortedCedulas.join('-');

  try {
    // 1. Crear grupo en v2_groups
    const { data: groupData, error: groupError } = await supabase
      .from('v2_groups')
      .insert([
        {
          project_id: payload.projectId,
          group_code: groupCode,
        },
      ])
      .select()
      .single();

    if (groupError) throw groupError;
    const groupId: number = groupData.id;

    // 2. Insertar integrantes en v2_group_members
    const membersRows = payload.teamMembers.map((m) => ({
      group_id: groupId,
      student_cedula: m.cedula,
    }));
    const { error: membersError } = await supabase
      .from('v2_group_members')
      .insert(membersRows);

    if (membersError) throw membersError;

    // 3. Construir ruta limpia de carpeta para el grupo
    const folderPath = `proyecto_${payload.projectId}/grupo_${groupId}_${groupCode}`;

    const codeExt = getFileExtension(payload.codeFile.name, 'c');
    const analysisExt = getFileExtension(payload.analysisFile.name, 'pdf');

    const pseudoPath = `${folderPath}/01_pseudocodigo.txt`;
    const codePath = `${folderPath}/02_codigo.${codeExt}`;
    const analysisPath = `${folderPath}/03_analisis.${analysisExt}`;
    const defensePath = `${folderPath}/04_defensa_oral.txt`;
    const qaPath = `${folderPath}/05_preguntas_autoria.txt`;
    const summaryPath = `${folderPath}/00_resumen_entrega.json`;

    const defenseText = [
      '============================================================',
      'TRANSCRIPCION DE DEFENSA ORAL (OCULTA AL ESTUDIANTE)',
      '============================================================',
      `Enviado por: ${payload.submittedBy.nombres} ${payload.submittedBy.apellidos} (${payload.submittedBy.cedula})`,
      `Equipo: ${payload.teamMembers.map((m) => `${m.nombres} ${m.apellidos} (${m.cedula})`).join(' | ')}`,
      `Duracion grabada: ${payload.defenseDurationSec}s`,
      `Fecha: ${new Date().toLocaleString('es-VE')}`,
      '------------------------------------------------------------',
      '',
      payload.defenseTranscript.trim() || '(Sin texto transcrito detectado)',
    ].join('\n');

    const qaText = buildAuthorshipReportText(payload.teamMembers, payload.authorshipQA);

    const summaryJson = JSON.stringify(
      {
        project_id: payload.projectId,
        group_id: groupId,
        folder_path: folderPath,
        submitted_at: new Date().toISOString(),
        submitted_by: {
          cedula: payload.submittedBy.cedula,
          nombres: payload.submittedBy.nombres,
          apellidos: payload.submittedBy.apellidos,
        },
        team_members: payload.teamMembers.map((m) => ({
          cedula: m.cedula,
          nombres: m.nombres,
          apellidos: m.apellidos,
          seccion: m.seccion,
        })),
        original_filenames: {
          pseudocodigo: payload.pseudoFile.name,
          codigo: payload.codeFile.name,
          analisis: payload.analysisFile.name,
        },
        defense: {
          duration_sec: payload.defenseDurationSec,
          transcript: payload.defenseTranscript,
        },
        authorship_qa: payload.authorshipQA,
      },
      null,
      2
    );

    // 4. Subir los 6 archivos al bucket v2-deliveries
    const uploads = [
      supabase.storage.from(BUCKET_NAME).upload(pseudoPath, payload.pseudoFile, { upsert: true }),
      supabase.storage.from(BUCKET_NAME).upload(codePath, payload.codeFile, { upsert: true }),
      supabase.storage.from(BUCKET_NAME).upload(analysisPath, payload.analysisFile, { upsert: true }),
      supabase.storage
        .from(BUCKET_NAME)
        .upload(defensePath, new Blob([defenseText], { type: 'text/plain;charset=utf-8' }), {
          upsert: true,
        }),
      supabase.storage
        .from(BUCKET_NAME)
        .upload(qaPath, new Blob([qaText], { type: 'text/plain;charset=utf-8' }), {
          upsert: true,
        }),
      supabase.storage
        .from(BUCKET_NAME)
        .upload(summaryPath, new Blob([summaryJson], { type: 'application/json;charset=utf-8' }), {
          upsert: true,
        }),
    ];

    const uploadResults = await Promise.all(uploads);
    const failedUpload = uploadResults.find((r) => r.error);
    if (failedUpload?.error) {
      throw failedUpload.error;
    }

    const { data: pseudoPublic } = supabase.storage.from(BUCKET_NAME).getPublicUrl(pseudoPath);
    const { data: codePublic } = supabase.storage.from(BUCKET_NAME).getPublicUrl(codePath);
    const { data: analysisPublic } = supabase.storage.from(BUCKET_NAME).getPublicUrl(analysisPath);

    // 5. Registrar entrega en v2_deliveries
    const { data: deliveryData, error: deliveryError } = await supabase
      .from('v2_deliveries')
      .insert([
        {
          project_id: payload.projectId,
          group_id: groupId,
          submitted_by_cedula: payload.submittedBy.cedula,
          folder_path: folderPath,
          pseudo_url: pseudoPublic.publicUrl,
          code_url: codePublic.publicUrl,
          analysis_url: analysisPublic.publicUrl,
          defense_transcript: payload.defenseTranscript,
          defense_duration_sec: payload.defenseDurationSec,
          authorship_qa: payload.authorshipQA,
          status: 'submitted',
        },
      ])
      .select()
      .single();

    if (deliveryError) throw deliveryError;

    return {
      mode: 'supabase',
      deliveryId: deliveryData.id,
      groupId,
      folderPath,
    };
  } catch (err: any) {
    console.warn('No se pudo guardar aún en Supabase V2 (usando modo vista previa):', err);
    return {
      mode: 'demo_fallback',
      folderPath: `proyecto_${payload.projectId}/grupo_demo_${groupCode}`,
      warning: err?.message || 'Tablas o bucket V2 aún no creados en Supabase.',
    };
  }
}
