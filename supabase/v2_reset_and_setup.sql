-- ============================================================================
-- UDONE V2 (Futurama) - SCRIPT DE LIMPIEZA Y CONFIGURACIÓN LIMPIA
-- Ejecutar en: Supabase Dashboard -> SQL Editor
-- ============================================================================
-- ⚠️ ADVERTENCIA: Las líneas de LIMPIEZA borran los datos de entregas/usuarios
-- anteriores para arrancar limpio este semestre. Revisa antes de ejecutar.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. LIMPIEZA DE DATOS ANTERIORES (V1 y posibles pruebas de V2)
-- ----------------------------------------------------------------------------
-- Nota: Supabase bloquea borrar objetos de Storage por SQL (storage.protect_delete).
-- Para vaciar buckets viejos, hazlo desde el panel: Storage -> [bucket] -> Empty bucket.

-- Vaciar tablas de V1 si existen (mantiene intacto el esquema o puedes borrarlas)
DO $$
BEGIN
  IF to_regclass('public.defense_questions') IS NOT NULL THEN TRUNCATE TABLE public.defense_questions RESTART IDENTITY CASCADE; END IF;
  IF to_regclass('public.ai_reports') IS NOT NULL THEN TRUNCATE TABLE public.ai_reports RESTART IDENTITY CASCADE; END IF;
  IF to_regclass('public.deliveries') IS NOT NULL THEN TRUNCATE TABLE public.deliveries RESTART IDENTITY CASCADE; END IF;
  IF to_regclass('public.group_members') IS NOT NULL THEN TRUNCATE TABLE public.group_members RESTART IDENTITY CASCADE; END IF;
  IF to_regclass('public.groups') IS NOT NULL THEN TRUNCATE TABLE public.groups RESTART IDENTITY CASCADE; END IF;
  IF to_regclass('public.exam_sessions') IS NOT NULL THEN TRUNCATE TABLE public.exam_sessions RESTART IDENTITY CASCADE; END IF;
  IF to_regclass('public.projects') IS NOT NULL THEN TRUNCATE TABLE public.projects RESTART IDENTITY CASCADE; END IF;
  IF to_regclass('public.students') IS NOT NULL THEN TRUNCATE TABLE public.students RESTART IDENTITY CASCADE; END IF;
END $$;

-- Reiniciar tablas V2 si ya existían
DROP TABLE IF EXISTS public.v2_deliveries CASCADE;
DROP TABLE IF EXISTS public.v2_group_members CASCADE;
DROP TABLE IF EXISTS public.v2_groups CASCADE;
DROP TABLE IF EXISTS public.v2_grades CASCADE;
DROP TABLE IF EXISTS public.v2_projects CASCADE;
DROP TABLE IF EXISTS public.v2_students CASCADE;

-- Limpiar usuarios de Auth anteriores (para empezar con cuentas limpias)
DELETE FROM auth.users;

-- ----------------------------------------------------------------------------
-- 2. CREACIÓN DE ESTRUCTURAS LIMPIAS PARA V2
-- ----------------------------------------------------------------------------

-- 2.1 Estudiantes autorizados (Sección 501 + usuario de prueba profesor)
CREATE TABLE public.v2_students (
    cedula VARCHAR(20) PRIMARY KEY,
    nombres VARCHAR(120) NOT NULL,
    apellidos VARCHAR(120) NOT NULL,
    seccion VARCHAR(20) DEFAULT '501',
    registered BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2.2 Proyectos del semestre (3 proyectos = 20% / 2.0 pts)
CREATE TABLE public.v2_projects (
    id SERIAL PRIMARY KEY,
    code VARCHAR(30) NOT NULL,
    title VARCHAR(255) NOT NULL,
    summary TEXT,
    min_members INTEGER DEFAULT 2,
    max_members INTEGER DEFAULT 4,
    weight_percent NUMERIC(5,2) DEFAULT 6.67,
    max_points NUMERIC(4,2) DEFAULT 0.67,
    status VARCHAR(30) DEFAULT 'locked', -- 'active' | 'locked' | 'closed'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2.3 Notas individuales (3 parciales = 50% / 5.0 pts + 3 proyectos = 20% / 2.0 pts)
CREATE TABLE public.v2_grades (
    id SERIAL PRIMARY KEY,
    student_cedula VARCHAR(20) REFERENCES public.v2_students(cedula) ON DELETE CASCADE,
    item_type VARCHAR(20) NOT NULL CHECK (item_type IN ('exam', 'project')),
    item_number INTEGER NOT NULL CHECK (item_number BETWEEN 1 AND 3),
    raw_score_10 NUMERIC(4,2),
    weighted_points NUMERIC(4,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    UNIQUE (student_cedula, item_type, item_number)
);

-- 2.4 Grupos de entrega
CREATE TABLE public.v2_groups (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES public.v2_projects(id) ON DELETE CASCADE,
    group_code VARCHAR(120) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2.5 Integrantes de cada grupo
CREATE TABLE public.v2_group_members (
    group_id INTEGER REFERENCES public.v2_groups(id) ON DELETE CASCADE,
    student_cedula VARCHAR(20) REFERENCES public.v2_students(cedula) ON DELETE CASCADE,
    PRIMARY KEY (group_id, student_cedula)
);

-- 2.6 Entregas de proyectos (archivos + transcripción oculta + 4 preguntas de autoría)
CREATE TABLE public.v2_deliveries (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES public.v2_projects(id) ON DELETE CASCADE,
    group_id INTEGER REFERENCES public.v2_groups(id) ON DELETE CASCADE,
    submitted_by_cedula VARCHAR(20) REFERENCES public.v2_students(cedula) ON DELETE SET NULL,
    folder_path TEXT NOT NULL,
    pseudo_url TEXT,
    code_url TEXT,
    analysis_url TEXT,
    defense_transcript TEXT,
    defense_duration_sec INTEGER DEFAULT 0,
    authorship_qa JSONB DEFAULT '[]'::jsonb,
    status VARCHAR(40) DEFAULT 'submitted',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- ----------------------------------------------------------------------------
-- 3. POLÍTICAS RLS (Seguridad básica para V2)
-- ----------------------------------------------------------------------------
ALTER TABLE public.v2_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v2_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v2_grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v2_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v2_group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v2_deliveries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "v2_students_select" ON public.v2_students FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "v2_students_update" ON public.v2_students FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "v2_projects_select" ON public.v2_projects FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "v2_grades_select" ON public.v2_grades FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "v2_groups_all" ON public.v2_groups FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "v2_group_members_all" ON public.v2_group_members FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "v2_deliveries_all" ON public.v2_deliveries FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 4. BUCKET DE STORAGE LIMPIO PARA V2 ('v2-deliveries')
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('v2-deliveries', 'v2-deliveries', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "v2_deliveries_storage_insert" ON storage.objects;
CREATE POLICY "v2_deliveries_storage_insert"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'v2-deliveries');

DROP POLICY IF EXISTS "v2_deliveries_storage_select" ON storage.objects;
CREATE POLICY "v2_deliveries_storage_select"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'v2-deliveries');

DROP POLICY IF EXISTS "v2_deliveries_storage_update" ON storage.objects;
CREATE POLICY "v2_deliveries_storage_update"
ON storage.objects FOR UPDATE
TO anon, authenticated
USING (bucket_id = 'v2-deliveries');

-- ----------------------------------------------------------------------------
-- 5. CARGA DE LOS 42 ESTUDIANTES AUTORIZADOS + TU USUARIO DE PRUEBA
-- ----------------------------------------------------------------------------
INSERT INTO public.v2_students (cedula, nombres, apellidos, seccion) VALUES
('33492803', 'AARON SEBASTIÁN', 'HERNÁNDEZ OROPEZA', '501'),
('32968817', 'RAILID EVERLID', 'HERNÁNDEZ SALAZAR', '501'),
('33097648', 'DIANA VALENTINA', 'HERNÁNDEZ VÁSQUEZ', '501'),
('32968683', 'GERALDO JOSE', 'JIMENEZ GOMEZ', '501'),
('33052236', 'AARON SEKHEL', 'JIMENEZ SALAZAR', '501'),
('32768959', 'CAMILA ISABEL', 'LAGUADO ROMERO', '501'),
('33070228', 'IVAN ALEJANDRO', 'LÓPEZ MARCANO', '501'),
('31668104', 'JUAN JOSÉ', 'LUNAR REYES', '501'),
('34313852', 'SEBASTIAN ANDRES', 'MADURO VIVAS', '501'),
('33111215', 'DOUGLAS ALONSO', 'MAGO HERNÁNDEZ', '501'),
('32475220', 'FREDDY JUNIOR', 'MARCHAN VARGAS', '501'),
('32496117', 'DILIANNYS SINAILETH', 'MARIN FIGUEROA', '501'),
('32893336', 'MIGUEL ANDRES', 'MARTIARENA ORTIZ', '501'),
('32051715', 'DANIEL ENRIQUE', 'GONZALEZ RIOS', '501'),
('33649753', 'JOSMARYS ALEJANDRA', 'MARVAL RODRIGUEZ', '501'),
('33057636', 'ANDREINA DEL VALLE', 'MATA ZACARÍAS', '501'),
('32769091', 'ALEJANDRO GABRIEL', 'MILLÁN BELLORÍN', '501'),
('32968605', 'DANIEL EDUARDO', 'MILLÁN CEDEÑO', '501'),
('32790824', 'DYLAN ALESSANDRO', 'MILLAN MOCCO', '501'),
('33412276', 'MOISES GABRIEL', 'CAÑAS PRIETO', '501'),
('33324534', 'DUBLIN DAVID', 'MOYA MARQUEZ', '501'),
('33006510', 'JUAN ELIAS', 'NARVAEZ MARVAL', '501'),
('33070251', 'DANIEL', 'NUÑEZ', '501'),
('32475294', 'JORSBER JOSE', 'NUÑEZ GARCIA', '501'),
('34318966', 'SOPHIA ALEJANDRA', 'OLAYA HERNANDEZ', '501'),
('33062956', 'MARIA PAULA', 'ORTEGA QUEVEDO', '501'),
('33080519', 'ANDY GUILLERMO AARON', 'PALACIOS RAMIREZ', '501'),
('32448889', 'HUMBERTO RAMON', 'PATIÑO MARCANO', '501'),
('33292791', 'ADRIAN ALEJANDRO', 'PEDRIQUEZ BELLO', '501'),
('36135454', 'GABRIEL ENRIQUE', 'PERDOMO ROSALES', '501'),
('33062369', 'ALEJANDRO ALEXANDER', 'PINO LUNA', '501'),
('33293399', 'JENDER ORLAND', 'REYES RODRIGUEZ', '501'),
('32963342', 'ELIAN DANIEL', 'REYES SENA', '501'),
('33067215', 'JOSÉ FÉLIX', 'RIVAS ROMERO', '501'),
('33006589', 'KIMBERLY DEL VALLE', 'RODRIGUEZ GIL', '501'),
('32790988', 'ABRAHAM EMMANUEL', 'RODRÍGUEZ LEÓN', '501'),
('33062934', 'JESÚS DAVID', 'RODRÍGUEZ MARÍN', '501'),
('33062900', 'ANARELLA DEL VALLE', 'RODRIGUEZ RIOS', '501'),
('33379919', 'ALFREDLUIS JOSÉ', 'RODRÍGUEZ RODRÍGUEZ', '501'),
('33646335', 'ROGER EDUARDO', 'RODRIGUEZ RODRÍGUEZ', '501'),
('33548253', 'CESAR', 'ROJAS', '501'),
('33379762', 'CHRISTIAN', 'MATA', '501'),
-- Tu usuario de profesor / pruebas (incluimos 22650420 y 2650420 por si acaso)
('22650420', 'ALEJANDRO LUIS', 'MARCANO SILVA', '501'),
('2650420', 'ALEJANDRO LUIS', 'MARCANO SILVA (PRUEBA)', '501')
ON CONFLICT (cedula) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 6. CARGA DE PROYECTOS V2
-- ----------------------------------------------------------------------------
INSERT INTO public.v2_projects (id, code, title, summary, min_members, max_members, weight_percent, max_points, status) VALUES
(1, 'MISION-01', 'Operación Entrega Navideña', 'Sistema de gestión de regalos y nivel de sospecha de Santa Robot en Planet Express para Juan, Ana y Pedro + Protocolo de Reparto Justo.', 2, 4, 6.67, 0.67, 'active'),
(2, 'MISION-02', 'Proyecto 2', 'Segunda misión práctica del semestre.', 2, 3, 6.67, 0.67, 'locked'),
(3, 'MISION-03', 'Proyecto 3', 'Misión final integradora de la asignatura.', 1, 3, 6.66, 0.66, 'locked')
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('public.v2_projects', 'id'), COALESCE((SELECT MAX(id) FROM public.v2_projects), 1));
