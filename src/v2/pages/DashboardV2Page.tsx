import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogOut,
  Rocket,
  FileText,
  UploadCloud,
  Lock,
  CheckCircle2,
  Clock,
  Award,
  ClipboardCheck,
  Users,
  ArrowLeft,
  Info,
  Zap,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { getCurrentStudentV2, logoutStudentV2 } from '../services/authV2Service';
import { STUDENTS_V2, type StudentV2 } from '../data/studentsV2';
import {
  DEMO_EXAMS_V2,
  DEMO_PROJECTS_V2,
  EVALUATION_PLAN_V2,
  type ExamV2,
  type ProjectV2,
} from '../data/mockDashboardV2';
import { Project1Countdown } from '../components/Project1Countdown';
import '../styles/futurama.css';

const EMPTY_EXAMS_V2: ExamV2[] = DEMO_EXAMS_V2.map((e) => ({
  ...e,
  subtitle:
    e.id === 1
      ? 'Aplicado el viernes 4 • Notas en proceso de corrección y carga'
      : e.subtitle,
  scorePoints: null,
  rawScore10: null,
  status: 'upcoming',
  dateLabel: e.id === 1 ? 'Corrigiendo notas' : 'Por presentar',
}));

export const DashboardV2Page: React.FC = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState<StudentV2>(STUDENTS_V2[0]);
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [exams, setExams] = useState<ExamV2[]>(EMPTY_EXAMS_V2);
  const [projects, setProjects] = useState<ProjectV2[]>(DEMO_PROJECTS_V2);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const session = await getCurrentStudentV2();
        if (session?.student) {
          const current = session.student;
          setStudent(current);
          setIsDemoMode(false);

          // 1. Cargar notas reales desde v2_grades
          const { data: gradesData } = await supabase
            .from('v2_grades')
            .select('item_type, item_number, raw_score_10, weighted_points')
            .eq('student_cedula', current.cedula);

          const mergedExams: ExamV2[] = EMPTY_EXAMS_V2.map((exam) => {
            const match = gradesData?.find(
              (g: any) => g.item_type === 'exam' && g.item_number === exam.id
            );
            if (!match) return exam;
            return {
              ...exam,
              rawScore10: match.raw_score_10 !== null ? Number(match.raw_score_10) : null,
              scorePoints: match.weighted_points !== null ? Number(match.weighted_points) : null,
              status: 'graded',
              dateLabel: 'Evaluado',
            };
          });
          setExams(mergedExams);

          // 2. Verificar si el estudiante ya entregó algún proyecto en v2_deliveries
          const { data: memberRows } = await supabase
            .from('v2_group_members')
            .select('group_id')
            .eq('student_cedula', current.cedula);

          let deliveredProjectIds: number[] = [];
          if (memberRows && memberRows.length > 0) {
            const groupIds = memberRows.map((m: any) => m.group_id);
            const { data: delRows } = await supabase
              .from('v2_deliveries')
              .select('project_id')
              .in('group_id', groupIds);
            deliveredProjectIds = (delRows || []).map((d: any) => Number(d.project_id));
          }

          const mergedProjects: ProjectV2[] = DEMO_PROJECTS_V2.map((proj) => {
            const gradeMatch = gradesData?.find(
              (g: any) => g.item_type === 'project' && g.item_number === proj.id
            );
            const isDelivered = deliveredProjectIds.includes(proj.id);

            return {
              ...proj,
              scorePoints:
                gradeMatch && gradeMatch.weighted_points !== null
                  ? Number(gradeMatch.weighted_points)
                  : null,
              status: gradeMatch
                ? 'graded'
                : isDelivered
                ? 'submitted'
                : proj.status,
              dueDateLabel: gradeMatch
                ? 'Calificado'
                : isDelivered
                ? 'Entregado'
                : proj.dueDateLabel,
            };
          });
          setProjects(mergedProjects);
        } else {
          // Modo sin login: muestra datos de demostración
          setStudent(STUDENTS_V2[0]);
          setIsDemoMode(true);
          setExams(DEMO_EXAMS_V2);
          setProjects(DEMO_PROJECTS_V2);
        }
      } catch {
        setStudent(STUDENTS_V2[0]);
        setIsDemoMode(true);
        setExams(DEMO_EXAMS_V2);
        setProjects(DEMO_PROJECTS_V2);
      } finally {
        setLoading(false);
      }
    };
    loadSession();
  }, []);

  const handleExit = async () => {
    if (!isDemoMode) {
      await logoutStudentV2();
    }
    navigate('/v2');
  };

  const triggerUpcomingNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((current) => (current === message ? null : current));
    }, 4200);
  };

  const examsEarned = exams.reduce((acc, e) => acc + (e.scorePoints ?? 0), 0);
  const projectsEarned = projects.reduce((acc, p) => acc + (p.scorePoints ?? 0), 0);
  const totalEarned = examsEarned + projectsEarned;

  const examsGradedCount = exams.filter((e) => e.status === 'graded').length;
  const projectsActiveCount = projects.filter((p) => p.status !== 'locked').length;

  const examsProgressPct = Math.min(100, (examsEarned / EVALUATION_PLAN_V2.basePoints) * 100);
  const projectsProgressPct = Math.min(100, (projectsEarned / EVALUATION_PLAN_V2.basePoints) * 100);

  if (loading) {
    return (
      <div className="futurama-root futurama-board-bg min-h-screen flex items-center justify-center">
        <div className="futurama-card px-6 py-4 font-extrabold text-[#141b2d]">
          Encendiendo motores Planet Express...
        </div>
      </div>
    );
  }

  return (
    <div className="futurama-root futurama-board-bg min-h-screen pb-14">
      {/* Navbar estilo caricatura Planet Express */}
      <header className="sticky top-0 z-30 bg-[#e5383b] border-b-[4px] border-[#141b2d] shadow-[0_4px_0px_#141b2d]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-[#78d9b5] border-[3px] border-[#141b2d] shadow-[3px_3px_0px_#141b2d] rounded-2xl p-1.5 shrink-0">
              <img
                src="/v2/nave-udone.png"
                alt="Nave Planet Express"
                className="w-11 h-auto object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="futurama-display text-base sm:text-lg text-[#ffde00] drop-shadow-[2px_2px_0px_#141b2d] leading-none">
                  UDONE 3000
                </span>
                {isDemoMode && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#ffde00] border-2 border-[#141b2d] text-[#141b2d]">
                    SIN LOGIN
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-bold text-white truncate mt-0.5">
                {student.nombres} {student.apellidos}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex flex-col items-end bg-[#fffdf5] border-[2.5px] border-[#141b2d] shadow-[3px_3px_0px_#141b2d] rounded-xl px-3 py-1">
              <span className="text-xs futurama-mono font-bold text-[#141b2d]">
                C.I. {student.cedula}
              </span>
              <span className="text-[10px] font-extrabold uppercase text-[#9b5de5]">
                SECCIÓN {student.seccion}
              </span>
            </div>
            <button
              onClick={handleExit}
              className="futurama-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#ffde00] hover:bg-[#ffe84d] text-xs font-extrabold text-[#141b2d] uppercase cursor-pointer"
            >
              {isDemoMode ? (
                <>
                  <ArrowLeft className="w-4 h-4" />
                  <span>Login</span>
                </>
              ) : (
                <>
                  <LogOut className="w-4 h-4" />
                  <span>Salir</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Aviso flotante estilo globo de cómic */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            className="fixed top-24 right-4 z-40 max-w-sm rounded-2xl bg-[#ffde00] border-[3px] border-[#141b2d] shadow-[5px_5px_0px_#141b2d] px-4 py-3 flex items-start gap-2.5"
          >
            <Info className="w-5 h-5 text-[#141b2d] shrink-0 mt-0.5" />
            <p className="text-xs font-bold text-[#141b2d] leading-relaxed">{notice}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-7 space-y-10">
        {/* Banner divertido de modo vista previa */}
        {isDemoMode && (
          <div className="futurama-card-sm bg-[#fff3b0] px-4 py-3 flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#ffde00] border-2 border-[#141b2d] shrink-0">
              <Zap className="w-4 h-4 text-[#e5383b] fill-[#e5383b]" />
            </div>
            <p className="text-xs sm:text-sm font-semibold text-[#141b2d]">
              <strong>¡Buenas noticias, todos!</strong> Estás en vista previa sin login con datos de ejemplo. Cuando conectemos Supabase verás tus notas reales.
            </p>
          </div>
        )}

        {/* SECCIÓN 1: PLAN DE EVALUACIÓN (BASE 7 PUNTOS) */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <span className="inline-block px-3 py-0.5 rounded-full bg-[#78d9b5] border-2 border-[#141b2d] text-[11px] font-extrabold uppercase tracking-wider text-[#141b2d] mb-1.5">
                Tablero de Tripulación • Año 3000
              </span>
              <h2 className="futurama-display text-2xl sm:text-3xl text-[#141b2d]">
                Tu Plan de Evaluación
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#fffdf5] border-[3px] border-[#141b2d] shadow-[3px_3px_0px_#141b2d] text-xs font-extrabold text-[#141b2d] w-fit">
              Base actual: <span className="text-[#e5383b]">7.0 PTS</span> (50% Parciales + 20% Proyectos)
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Tarjeta Principal: Tubo Neumático de Progreso */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-6 futurama-card overflow-hidden flex flex-col justify-between"
            >
              <div className="bg-[#ffde00] border-b-[3px] border-[#141b2d] px-6 py-3 flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-[#141b2d]">
                  Nota Acumulada Actual
                </span>
                <Award className="w-5 h-5 text-[#e5383b]" />
              </div>

              <div className="p-6">
                <div className="flex items-baseline gap-2.5">
                  <span className="futurama-display text-4xl sm:text-5xl text-[#141b2d]">
                    {totalEarned.toFixed(2)}
                  </span>
                  <span className="text-lg font-extrabold text-slate-600 futurama-mono">
                    / {EVALUATION_PLAN_V2.basePoints.toFixed(2)} pts
                  </span>
                </div>

                {/* Barra tipo tubo neumático de Nueva Nueva York */}
                <div className="mt-5">
                  <div className="flex justify-between text-xs font-extrabold text-[#141b2d] mb-2">
                    <span>Tubo de Progreso (Base 7.0 pts)</span>
                    <span className="px-2 py-0.5 rounded-md bg-[#141b2d] text-[#ffde00] futurama-mono">
                      {((totalEarned / EVALUATION_PLAN_V2.basePoints) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="futurama-tube h-6 w-full rounded-full overflow-hidden flex p-0.5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${examsProgressPct}%` }}
                      transition={{ duration: 0.7, ease: 'easeOut' }}
                      className="h-full bg-[#9b5de5] rounded-l-full border-r-2 border-[#141b2d]"
                      title={`Parciales: ${examsEarned.toFixed(2)} pts`}
                    />
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${projectsProgressPct}%` }}
                      transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
                      className="h-full bg-[#f15a24]"
                      title={`Proyectos: ${projectsEarned.toFixed(2)} pts`}
                    />
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center gap-4 text-xs font-bold text-[#141b2d]">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 rounded-md bg-[#9b5de5] border-2 border-[#141b2d]" />
                      Parciales (50% • 5.0 pts)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 rounded-md bg-[#f15a24] border-2 border-[#141b2d]" />
                      Proyectos (20% • 2.0 pts)
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* KPI Parciales (Morado Leela) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="lg:col-span-3 futurama-card overflow-hidden flex flex-col justify-between"
            >
              <div className="bg-[#9b5de5] border-b-[3px] border-[#141b2d] px-5 py-3 flex items-center justify-between text-white">
                <span className="text-xs font-black uppercase tracking-wider">Parciales • 50%</span>
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="futurama-display text-3xl text-[#141b2d]">
                    {examsEarned.toFixed(2)}
                  </p>
                  <p className="text-xs futurama-mono font-bold text-slate-600">de 5.00 puntos</p>
                  <p className="mt-2 inline-block px-2.5 py-0.5 rounded-full bg-[#ede3ff] border-2 border-[#141b2d] text-[11px] font-extrabold text-[#141b2d]">
                    {examsGradedCount} de 3 aplicados
                  </p>
                </div>
                <div className="mt-4 h-3 w-full rounded-full bg-[#e2e8f0] border-2 border-[#141b2d] overflow-hidden">
                  <div
                    className="h-full bg-[#9b5de5]"
                    style={{ width: `${(examsEarned / EVALUATION_PLAN_V2.examsMaxPoints) * 100}%` }}
                  />
                </div>
              </div>
            </motion.div>

            {/* KPI Proyectos (Verde Nave Planet Express) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14 }}
              className="lg:col-span-3 futurama-card overflow-hidden flex flex-col justify-between"
            >
              <div className="bg-[#78d9b5] border-b-[3px] border-[#141b2d] px-5 py-3 flex items-center justify-between text-[#141b2d]">
                <span className="text-xs font-black uppercase tracking-wider">Proyectos • 20%</span>
                <Rocket className="w-5 h-5 text-[#e5383b]" />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="futurama-display text-3xl text-[#141b2d]">
                    {projectsEarned.toFixed(2)}
                  </p>
                  <p className="text-xs futurama-mono font-bold text-slate-600">de 2.00 puntos</p>
                  <p className="mt-2 inline-block px-2.5 py-0.5 rounded-full bg-[#d8fbec] border-2 border-[#141b2d] text-[11px] font-extrabold text-[#141b2d]">
                    {projectsActiveCount} de 3 activos
                  </p>
                </div>
                <div className="mt-4 h-3 w-full rounded-full bg-[#e2e8f0] border-2 border-[#141b2d] overflow-hidden">
                  <div
                    className="h-full bg-[#f15a24]"
                    style={{
                      width: `${(projectsEarned / EVALUATION_PLAN_V2.projectsMaxPoints) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* SECCIÓN 2: PROYECTOS (3 MISIONES — 20%) */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="futurama-display text-xl sm:text-2xl text-[#141b2d] flex items-center gap-2">
                <span className="p-1.5 rounded-xl bg-[#f15a24] border-2 border-[#141b2d] text-white">
                  <Rocket className="w-5 h-5" />
                </span>
                Misiones de Proyecto (20%)
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1">
                3 entregas prácticas a lo largo del semestre (2.0 puntos en total).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {projects.map((project, idx) => {
              const isActive = project.status === 'active';
              const isDone = project.status === 'submitted' || project.status === 'graded';

              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 * idx }}
                  className={`futurama-card overflow-hidden flex flex-col justify-between ${
                    isActive || isDone ? 'bg-[#fffdf5]' : 'bg-[#dfe7ee]'
                  }`}
                >
                  <div>
                    {/* Cabecera de tarjeta de proyecto */}
                    <div
                      className={`px-5 py-3 border-b-[3px] border-[#141b2d] flex items-center justify-between ${
                        isActive || isDone ? 'bg-[#78d9b5]' : 'bg-[#a9bacb]'
                      }`}
                    >
                      <span className="futurama-mono text-xs font-bold text-[#141b2d]">
                        {project.code}
                      </span>
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#a3e635] border-2 border-[#141b2d] text-[#141b2d]">
                          <CheckCircle2 className="w-3 h-3" />
                          {project.dueDateLabel}
                        </span>
                      ) : isActive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#ffde00] border-2 border-[#141b2d] text-[#141b2d]">
                          <Clock className="w-3 h-3" />
                          {project.dueDateLabel}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#fffdf5] border-2 border-[#141b2d] text-slate-600">
                          <Lock className="w-3 h-3" />
                          {project.dueDateLabel}
                        </span>
                      )}
                    </div>

                    <div className="p-5">
                      <h4 className="text-lg font-extrabold text-[#141b2d] leading-snug">
                        {project.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-700 mt-2 leading-relaxed">
                        {project.summary}
                      </p>

                      <div className="mt-4 pt-3 border-t-2 border-dashed border-[#141b2d]/20 flex items-center justify-between text-xs font-bold text-[#141b2d]">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-[#9b5de5]" />
                          {project.minMembers}–{project.maxMembers} personas
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-[#fff3b0] border-2 border-[#141b2d] futurama-mono text-[11px]">
                          {project.maxPoints.toFixed(2)} pts
                        </span>
                      </div>

                      {/* Cuenta regresiva fija para el Proyecto 1 */}
                      {project.id === 1 && isActive && (
                        <div className="mt-3">
                          <Project1Countdown compact />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Botones de acción */}
                  <div className="px-5 pb-5">
                    {isActive ? (
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => navigate(`/v2/proyecto/${project.id}`)}
                          className="futurama-btn inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#ffde00] hover:bg-[#ffe84d] text-xs font-black text-[#141b2d] uppercase cursor-pointer"
                        >
                          <FileText className="w-4 h-4" />
                          Enunciado
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/v2/entregar/${project.id}`)}
                          className="futurama-btn inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#f15a24] hover:bg-[#ff6d38] text-xs font-black text-white uppercase cursor-pointer"
                        >
                          <UploadCloud className="w-4 h-4" />
                          Entregar
                        </button>
                      </div>
                    ) : isDone ? (
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => navigate(`/v2/proyecto/${project.id}`)}
                          className="futurama-btn inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#ffde00] hover:bg-[#ffe84d] text-xs font-black text-[#141b2d] uppercase cursor-pointer"
                        >
                          <FileText className="w-4 h-4" />
                          Enunciado
                        </button>
                        <div className="py-2.5 px-3 rounded-xl bg-[#d8fbec] border-2 border-[#141b2d] text-center text-xs font-black uppercase text-[#0d6e4c] flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          Entregado
                        </div>
                      </div>
                    ) : (
                      <div className="py-2.5 px-3 rounded-xl bg-[#cbd5e1] border-2 border-[#141b2d] text-center text-xs font-extrabold uppercase text-slate-700">
                        Misión en preparación
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* SECCIÓN 3: EXÁMENES PARCIALES (3 PARCIALES — 50%) */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="futurama-display text-xl sm:text-2xl text-[#141b2d] flex items-center gap-2">
                <span className="p-1.5 rounded-xl bg-[#9b5de5] border-2 border-[#141b2d] text-white">
                  <ClipboardCheck className="w-5 h-5" />
                </span>
                Exámenes Parciales (50%)
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1">
                3 evaluaciones parciales con un peso total de 5.0 puntos.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {exams.map((exam, idx) => {
              const isGraded = exam.status === 'graded' && exam.scorePoints !== null;
              const pct = isGraded ? Math.min(100, (exam.scorePoints! / exam.maxPoints) * 100) : 0;

              return (
                <motion.div
                  key={exam.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 * idx }}
                  className={`futurama-card overflow-hidden flex flex-col justify-between ${
                    isGraded ? 'bg-[#fffdf5]' : 'bg-[#edf2f7]'
                  }`}
                >
                  <div
                    className={`px-5 py-3 border-b-[3px] border-[#141b2d] flex items-center justify-between ${
                      isGraded ? 'bg-[#9b5de5] text-white' : 'bg-[#cbd5e1] text-[#141b2d]'
                    }`}
                  >
                    <h4 className="font-black text-sm uppercase tracking-wide">{exam.title}</h4>
                    {isGraded ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#a3e635] border-2 border-[#141b2d] text-[#141b2d]">
                        <CheckCircle2 className="w-3 h-3" />
                        {exam.dateLabel}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#fffdf5] border-2 border-[#141b2d] text-slate-600">
                        <Clock className="w-3 h-3" />
                        {exam.dateLabel}
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <p className="text-xs sm:text-sm font-semibold text-slate-700">
                      {exam.subtitle}
                    </p>

                    <div className="mt-5 pt-4 border-t-2 border-dashed border-[#141b2d]/20">
                      <div className="flex items-baseline justify-between mb-2">
                        <div>
                          <span className="futurama-display text-2xl text-[#141b2d]">
                            {isGraded ? exam.scorePoints!.toFixed(2) : '--'}
                          </span>
                          <span className="text-xs futurama-mono font-bold text-slate-600">
                            {' '}
                            / {exam.maxPoints.toFixed(2)} pts
                          </span>
                        </div>
                        {isGraded && exam.rawScore10 !== null && (
                          <span className="px-2.5 py-0.5 rounded-lg bg-[#ffde00] border-2 border-[#141b2d] text-xs futurama-mono font-bold text-[#141b2d]">
                            {exam.rawScore10.toFixed(1)} / 10
                          </span>
                        )}
                      </div>
                      <div className="h-3.5 w-full rounded-full bg-[#e2e8f0] border-2 border-[#141b2d] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-700 ${
                            isGraded ? 'bg-[#78d9b5]' : 'bg-transparent'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
