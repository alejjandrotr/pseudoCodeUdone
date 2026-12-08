export type ExamStatus = 'graded' | 'upcoming';
export type ProjectStatus = 'active' | 'submitted' | 'graded' | 'locked';

export interface ExamV2 {
  id: number;
  title: string;
  subtitle: string;
  weightPercent: number; // Suma de los 3 parciales = 50%
  maxPoints: number;     // Suma de los 3 parciales = 5.0 pts
  scorePoints: number | null; // Nota obtenida en escala de maxPoints (null si no aplicado)
  rawScore10: number | null;  // Nota referencial sobre 10 pts
  status: ExamStatus;
  dateLabel: string;
}

export interface ProjectV2 {
  id: number;
  code: string;
  title: string;
  summary: string;
  weightPercent: number; // Suma de los 3 proyectos = 20%
  maxPoints: number;     // Suma de los 3 proyectos = 2.0 pts
  scorePoints: number | null;
  minMembers: number;
  maxMembers: number;
  status: ProjectStatus;
  dueDateLabel: string;
}

export const EVALUATION_PLAN_V2 = {
  basePoints: 7.0,
  totalPercent: 70,
  examsPercent: 50,
  examsMaxPoints: 5.0,
  projectsPercent: 20,
  projectsMaxPoints: 2.0,
};

/**
 * Datos iniciales de demostración mientras se conecta la base de datos
 * y se carga el enunciado definitivo del Proyecto 1 y las notas del Parcial 1.
 */
export const DEMO_EXAMS_V2: ExamV2[] = [
  {
    id: 1,
    title: 'Parcial 1',
    subtitle: 'Fundamentos, Pseudocódigo y Selección',
    weightPercent: 16.67,
    maxPoints: 1.67,
    scorePoints: 1.34,
    rawScore10: 8.0,
    status: 'graded',
    dateLabel: 'Aplicado',
  },
  {
    id: 2,
    title: 'Parcial 2',
    subtitle: 'Ciclos Repetitivos y Estructuras',
    weightPercent: 16.67,
    maxPoints: 1.67,
    scorePoints: null,
    rawScore10: null,
    status: 'upcoming',
    dateLabel: 'Por presentar',
  },
  {
    id: 3,
    title: 'Parcial 3',
    subtitle: 'Arreglos, Matrices y Modularidad',
    weightPercent: 16.66,
    maxPoints: 1.66,
    scorePoints: null,
    rawScore10: null,
    status: 'upcoming',
    dateLabel: 'Por presentar',
  },
];

export const DEMO_PROJECTS_V2: ProjectV2[] = [
  {
    id: 1,
    code: 'MISION-01',
    title: 'Operación Entrega Navideña',
    summary:
      'Sistema de gestión de regalos y nivel de sospecha de Santa Robot en Planet Express para Juan, Ana y Pedro + Protocolo de Reparto Justo.',
    weightPercent: 6.67,
    maxPoints: 0.67,
    scorePoints: null,
    minMembers: 2,
    maxMembers: 4,
    status: 'active',
    dueDateLabel: 'Entrega abierta',
  },
  {
    id: 2,
    code: 'MISION-02',
    title: 'Proyecto 2',
    summary: 'Segunda misión práctica del semestre. Se habilitará al avanzar la unidad correspondiente.',
    weightPercent: 6.67,
    maxPoints: 0.67,
    scorePoints: null,
    minMembers: 2,
    maxMembers: 3,
    status: 'locked',
    dueDateLabel: 'Próximamente',
  },
  {
    id: 3,
    code: 'MISION-03',
    title: 'Proyecto 3',
    summary: 'Misión final integradora de la asignatura. Disponible en la recta final del curso.',
    weightPercent: 6.66,
    maxPoints: 0.66,
    scorePoints: null,
    minMembers: 1,
    maxMembers: 3,
    status: 'locked',
    dueDateLabel: 'Próximamente',
  },
];
