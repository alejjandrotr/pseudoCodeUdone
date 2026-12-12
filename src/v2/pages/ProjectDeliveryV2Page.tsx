import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Users,
  UploadCloud,
  Video,
  Mic,
  Square,
  CheckCircle2,
  AlertTriangle,
  Search,
  FileCode2,
  FileText,
  BookOpenCheck,
  Rocket,
  Radio,
  ShieldCheck,
  RotateCcw,
  HelpCircle,
  Sparkles,
  Eye,
  X,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';
import { STUDENTS_V2, type StudentV2 } from '../data/studentsV2';
import { getCurrentStudentV2 } from '../services/authV2Service';
import {
  pickRandomAuthorshipQuestions,
  type AuthorshipQuestion,
} from '../data/authorshipQuestionsV2';
import {
  submitProjectDeliveryV2,
  type SubmitDeliveryV2Result,
} from '../services/deliveryV2Service';
import '../styles/futurama.css';

const STEPS = [
  { id: 1, label: 'Equipo', icon: Users },
  { id: 2, label: 'Archivos', icon: UploadCloud },
  { id: 3, label: 'Defensa', icon: Video },
  { id: 4, label: 'Preguntas', icon: HelpCircle },
  { id: 5, label: 'Confirmar', icon: CheckCircle2 },
];

const MIN_MEMBERS = 2;
const MAX_MEMBERS = 4;
const MIN_TRANSCRIPT_CHARS = 40;
const MIN_QUESTION_ANSWER_CHARS = 15;
const RANDOM_QUESTIONS_COUNT = 4;

// Cédulas autorizadas con bypass de grabación de audio (defensa oral y preguntas por WhatsApp)
const AUDIO_BYPASS_CEDULAS = new Set<string>([
  '33646335', // Roger Rodríguez
  '33649753', // Josmarys Marval
  '33006589', // Kimberly Rodríguez
]);

interface QuestionAnswerState {
  transcript: string;
  durationSec: number;
}

export const ProjectDeliveryV2Page: React.FC = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();

  // Estudiante actual (si no hay login, usa modo vista previa con el primer estudiante)
  const [currentStudent, setCurrentStudent] = useState<StudentV2>(STUDENTS_V2[0]);
  const [isDemoMode, setIsDemoMode] = useState(true);

  // Navegación del Wizard (5 pasos)
  const [step, setStep] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);

  // Paso 1: Equipo (2 a 4 integrantes)
  const [selectedCedulas, setSelectedCedulas] = useState<string[]>([STUDENTS_V2[0].cedula]);
  const [searchTerm, setSearchTerm] = useState('');

  // Paso 2: Archivos (Pseudocódigo, Código fuente, Análisis) + Modal de lectura completa
  const [pseudoFile, setPseudoFile] = useState<File | null>(null);
  const [codeFile, setCodeFile] = useState<File | null>(null);
  const [analysisFile, setAnalysisFile] = useState<File | null>(null);
  const [pseudoFullText, setPseudoFullText] = useState('');
  const [codeFullText, setCodeFullText] = useState('');
  const [analysisFullText, setAnalysisFullText] = useState('');
  const [analysisPdfUrl, setAnalysisPdfUrl] = useState<string | null>(null);
  const [previewModal, setPreviewModal] = useState<{
    title: string;
    fileName: string;
    sizeBytes: number;
    content?: string;
    pdfUrl?: string | null;
  } | null>(null);

  // Paso 3: Cabina de grabación simulada + transcripción oculta mejorada
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hiddenTranscript, setHiddenTranscript] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [micLevel, setMicLevel] = useState<number[]>([22, 40, 28, 52, 35, 48, 25, 42, 30, 55, 28, 36]);

  // Paso 4: Set de 4 preguntas aleatorias por voz (transcripción oculta)
  const [randomQuestions] = useState<AuthorshipQuestion[]>(() =>
    pickRandomAuthorshipQuestions(RANDOM_QUESTIONS_COUNT)
  );
  const [questionAnswers, setQuestionAnswers] = useState<Record<number, QuestionAnswerState>>({});
  const [recordingQuestionId, setRecordingQuestionId] = useState<number | null>(null);

  // Paso 5: Envío + Diálogo en 2 tiempos de Farnsworth + Animación de despegue
  const [submitting, setSubmitting] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [deliveryResult, setDeliveryResult] = useState<SubmitDeliveryV2Result | null>(null);
  const [farnsworthSecondLine, setFarnsworthSecondLine] = useState(false);
  const [copiedQuestions, setCopiedQuestions] = useState(false);

  const isAudioBypass = AUDIO_BYPASS_CEDULAS.has(currentStudent.cedula);

  // Refs compartidas para motor de reconocimiento de voz con auto-reinicio
  const recognitionRef = useRef<any>(null);
  const activeChannelRef = useRef<'defense' | number | null>(null);
  const finalBufferRef = useRef('');
  const interimBufferRef = useRef('');
  const timerRef = useRef<number | null>(null);
  const waveTimerRef = useRef<number | null>(null);

  // Cargar sesión si existe
  useEffect(() => {
    const loadSession = async () => {
      try {
        const session = await getCurrentStudentV2();
        if (session?.student) {
          setCurrentStudent(session.student);
          setSelectedCedulas([session.student.cedula]);
          setIsDemoMode(false);
        } else {
          navigate('/v2');
        }
      } catch {
        navigate('/v2');
      }
    };
    loadSession();
  }, []);

  // Verificar soporte de SpeechRecognition
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
    }
    return () => {
      stopAnyRecording();
    };
  }, []);

  // Lectura completa de archivos para el modal de previsualización
  useEffect(() => {
    if (!pseudoFile) {
      setPseudoFullText('');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => setPseudoFullText(String(e.target?.result || ''));
    reader.readAsText(pseudoFile);
  }, [pseudoFile]);

  useEffect(() => {
    if (!codeFile) {
      setCodeFullText('');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => setCodeFullText(String(e.target?.result || ''));
    reader.readAsText(codeFile);
  }, [codeFile]);

  useEffect(() => {
    if (!analysisFile) {
      setAnalysisFullText('');
      setAnalysisPdfUrl(null);
      return;
    }
    const lower = analysisFile.name.toLowerCase();
    if (lower.endsWith('.pdf')) {
      const url = URL.createObjectURL(analysisFile);
      setAnalysisPdfUrl(url);
      setAnalysisFullText('');
      return () => URL.revokeObjectURL(url);
    }
    setAnalysisPdfUrl(null);
    if (lower.endsWith('.txt') || lower.endsWith('.md')) {
      const reader = new FileReader();
      reader.onload = (e) => setAnalysisFullText(String(e.target?.result || ''));
      reader.readAsText(analysisFile);
    } else {
      setAnalysisFullText('');
    }
  }, [analysisFile]);

  const stopAnyRecording = () => {
    const prevChannel = activeChannelRef.current;
    activeChannelRef.current = null;
    setIsRecording(false);
    setRecordingQuestionId(null);

    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (waveTimerRef.current) {
      window.clearInterval(waveTimerRef.current);
      waveTimerRef.current = null;
    }
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }

    // Rescatar cualquier frase interim pendiente al detener
    if (interimBufferRef.current.trim()) {
      finalBufferRef.current = `${finalBufferRef.current} ${interimBufferRef.current}`.trim();
      interimBufferRef.current = '';
      const combined = finalBufferRef.current;

      if (prevChannel === 'defense') {
        setHiddenTranscript(combined);
      } else if (typeof prevChannel === 'number') {
        setQuestionAnswers((prev) => ({
          ...prev,
          [prevChannel]: {
            transcript: combined,
            durationSec: prev[prevChannel]?.durationSec ?? 0,
          },
        }));
      }
    }
  };

  const startVoiceCapture = (channel: 'defense' | number) => {
    setError(null);
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setError('Tu navegador no soporta captura de voz. Usa Google Chrome o Microsoft Edge.');
      return;
    }

    // Si había otra grabación activa, la cerramos primero limpiamente
    if (activeChannelRef.current !== null) {
      stopAnyRecording();
    }

    // Inicializar buffer con lo que ya tuviera ese canal
    if (channel === 'defense') {
      finalBufferRef.current = hiddenTranscript;
    } else {
      finalBufferRef.current = questionAnswers[channel]?.transcript || '';
    }
    interimBufferRef.current = '';

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'es-VE';

    recognition.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalBufferRef.current = `${finalBufferRef.current} ${piece}`.trim();
        } else {
          interim += piece;
        }
      }
      interimBufferRef.current = interim;
      const fullText = `${finalBufferRef.current} ${interim}`.trim();

      if (channel === 'defense') {
        setHiddenTranscript(fullText);
      } else {
        setQuestionAnswers((prev) => ({
          ...prev,
          [channel]: {
            transcript: fullText,
            durationSec: prev[channel]?.durationSec ?? 0,
          },
        }));
      }
    };

    recognition.onerror = (event: any) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setError('Permiso de micrófono denegado. Habilita el micrófono en tu navegador e intenta de nuevo.');
        stopAnyRecording();
      } else if (event.error === 'audio-capture' || event.error === 'network') {
        setError('No se pudo capturar audio desde el micrófono. Verifica tu dispositivo o intenta en Google Chrome.');
        stopAnyRecording();
      }
    };

    // Auto-reinicio transparente si el navegador corta tras una pausa
    recognition.onend = () => {
      if (activeChannelRef.current === channel) {
        try {
          recognition.start();
        } catch {
          // ignore
        }
      }
    };

    recognitionRef.current = recognition;
    activeChannelRef.current = channel;

    if (channel === 'defense') {
      setIsRecording(true);
    } else {
      setRecordingQuestionId(channel);
    }

    try {
      recognition.start();
    } catch {
      // ignore
    }

    timerRef.current = window.setInterval(() => {
      if (channel === 'defense') {
        setElapsedSeconds((prev) => prev + 1);
      } else {
        setQuestionAnswers((prev) => ({
          ...prev,
          [channel]: {
            transcript: prev[channel]?.transcript || '',
            durationSec: (prev[channel]?.durationSec ?? 0) + 1,
          },
        }));
      }
    }, 1000);

    waveTimerRef.current = window.setInterval(() => {
      setMicLevel(Array.from({ length: 12 }, () => Math.floor(Math.random() * 75) + 18));
    }, 140);
  };

  const resetDefenseRecording = () => {
    stopAnyRecording();
    finalBufferRef.current = '';
    interimBufferRef.current = '';
    setHiddenTranscript('');
    setElapsedSeconds(0);
    setError(null);
  };

  const resetQuestionRecording = (questionId: number) => {
    if (recordingQuestionId === questionId) {
      stopAnyRecording();
    }
    setQuestionAnswers((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
    setError(null);
  };

  const formatTime = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  // Selección de integrantes (Step 1)
  const toggleTeammate = (cedula: string) => {
    if (cedula === currentStudent.cedula) return;
    setError(null);

    if (selectedCedulas.includes(cedula)) {
      setSelectedCedulas((prev) => prev.filter((c) => c !== cedula));
    } else {
      if (selectedCedulas.length >= MAX_MEMBERS) {
        setError(`El máximo permitido es de ${MAX_MEMBERS} integrantes por equipo.`);
        return;
      }
      setSelectedCedulas((prev) => [...prev, cedula]);
    }
  };

  const selectedStudentsList = selectedCedulas
    .map((c) => STUDENTS_V2.find((s) => s.cedula === c))
    .filter(Boolean) as StudentV2[];

  const filteredCandidates = STUDENTS_V2.filter((s) => {
    if (s.cedula === currentStudent.cedula) return false;
    if (s.no >= 99) return false;
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      s.nombres.toLowerCase().includes(q) ||
      s.apellidos.toLowerCase().includes(q) ||
      s.cedula.includes(q)
    );
  });

  const isQuestionAnswered = (qId: number) => {
    const ans = questionAnswers[qId];
    if (!ans) return false;
    return ans.transcript.trim().length >= MIN_QUESTION_ANSWER_CHARS || ans.durationSec >= 5;
  };

  const answeredQuestionsCount = randomQuestions.filter((q) => isQuestionAnswered(q.id)).length;

  // Validaciones por paso
  const handleNext = () => {
    setError(null);

    if (step === 1) {
      if (selectedCedulas.length < MIN_MEMBERS) {
        setError(
          'Esta entrega NO puede ser individual. Debes seleccionar al menos 1 compañero de equipo (mínimo 2, máximo 4).'
        );
        return;
      }
    }

    if (step === 2) {
      if (!pseudoFile || !codeFile || !analysisFile) {
        setError(
          'Debes adjuntar los 3 archivos obligatorios: Pseudocódigo, Código Fuente y Análisis / Reparto Justo.'
        );
        return;
      }
    }

    if (step === 3 && !isAudioBypass) {
      if (isRecording) {
        stopAnyRecording();
      }
      const capturedLength = hiddenTranscript.trim().length;
      if (capturedLength < MIN_TRANSCRIPT_CHARS && elapsedSeconds < 10) {
        setError(
          'Tu explicación oral es muy corta o no se detectó voz. Inicia la grabación y explica cómo resolvieron el proyecto antes de continuar.'
        );
        return;
      }
    }

    if (step === 4 && !isAudioBypass) {
      if (recordingQuestionId !== null) {
        stopAnyRecording();
      }
      if (answeredQuestionsCount < randomQuestions.length) {
        setError(
          `Te faltan ${randomQuestions.length - answeredQuestionsCount} pregunta(s) por responder con tu voz. Recuerda que no hay respuestas "buenas o malas", solo responde según lo que hiciste.`
        );
        return;
      }
    }

    setStep((prev) => Math.min(5, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyQuestionsForWhatsApp = async () => {
    const lines = [
      `Defensa Proyecto ${projectId || 1} — ${currentStudent.nombres} ${currentStudent.apellidos} (${currentStudent.cedula})`,
      '',
      'Puntos de defensa general:',
      '1. Cómo organizaron el inventario de regalos y el índice de sospecha en memoria.',
      '2. Cómo evitaron que un mismo regalo se entregara dos veces.',
      '3. Cuál fue la estrategia de reparto justo que diseñó tu equipo.',
      '',
      'Preguntas de autoría asignadas:',
      ...randomQuestions.map((q, i) => `P${i + 1}: ${q.text}`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedQuestions(true);
      window.setTimeout(() => setCopiedQuestions(false), 2500);
    } catch {
      // Fallback silencioso si el navegador bloquea clipboard
    }
  };

  const handleBack = () => {
    setError(null);
    if (activeChannelRef.current !== null) {
      stopAnyRecording();
    }
    setStep((prev) => Math.max(1, prev - 1));
  };

  // Temporizador para el segundo mensaje de Farnsworth en el Paso 5
  useEffect(() => {
    if (step !== 5) {
      setFarnsworthSecondLine(false);
      return;
    }
    setFarnsworthSecondLine(false);
    const timer = window.setTimeout(() => {
      setFarnsworthSecondLine(true);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [step]);

  const handleSubmitDelivery = async () => {
    if (!pseudoFile || !codeFile || !analysisFile) {
      setError('Faltan archivos por adjuntar antes de enviar.');
      return;
    }

    setSubmitting(true);
    setIsLaunching(true);
    setError(null);

    const authorshipQA = randomQuestions.map((q) => ({
      question_id: q.id,
      question: q.text,
      transcript: isAudioBypass
        ? '[BYPASS AUTORIZADO - Respuesta enviada por WhatsApp]'
        : questionAnswers[q.id]?.transcript || '',
      duration_sec: isAudioBypass ? 0 : questionAnswers[q.id]?.durationSec || 0,
    }));

    // Ejecutamos la subida real a Supabase en paralelo con la animación de despegue (~2.2s)
    const [result] = await Promise.all([
      submitProjectDeliveryV2({
        projectId: Number(projectId) || 1,
        submittedBy: currentStudent,
        teamMembers: selectedStudentsList,
        pseudoFile,
        codeFile,
        analysisFile,
        defenseTranscript: isAudioBypass
          ? '[BYPASS AUTORIZADO - Defensa oral enviada por WhatsApp]'
          : hiddenTranscript,
        defenseDurationSec: isAudioBypass ? 0 : elapsedSeconds,
        authorshipQA,
      }),
      new Promise((resolve) => window.setTimeout(resolve, 2200)),
    ]);

    setDeliveryResult(result);
    setSubmitting(false);
    setIsLaunching(false);
    setSubmitted(true);
  };

  // Pantalla de éxito final
  if (submitted) {
    return (
      <div className="futurama-root futurama-board-bg min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          className="futurama-card max-w-lg w-full overflow-hidden text-center"
        >
          <div className="bg-[#78d9b5] border-b-[3px] border-[#141b2d] px-6 py-4">
            <span className="inline-block px-3 py-1 rounded-full bg-[#ffde00] border-2 border-[#141b2d] text-xs font-black uppercase text-[#141b2d]">
              ¡Paquete Entregado en Planet Express!
            </span>
          </div>
          <div className="p-7 space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#d8fbec] border-[3px] border-[#141b2d] shadow-[4px_4px_0px_#141b2d] flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9 text-[#0f9d58]" />
            </div>
            <h1 className="futurama-display text-2xl text-[#141b2d]">¡Misión Cumplida!</h1>
            <p className="text-sm font-semibold text-slate-700 leading-relaxed">
              La entrega del <strong>Proyecto {projectId || 1}: Operación Entrega Navideña</strong> fue registrada para tu equipo de <strong>{selectedStudentsList.length} integrantes</strong>.
            </p>

            <div className="rounded-2xl bg-[#fff3b0] border-2 border-[#141b2d] p-4 text-left text-xs space-y-1.5">
              <p className="font-black uppercase text-[#141b2d]">Comprobante de Envío:</p>
              <p>
                <strong>Equipo:</strong>{' '}
                {selectedStudentsList
                  .map((s) => `${s.nombres.split(' ')[0]} ${s.apellidos.split(' ')[0]}`)
                  .join(', ')}
              </p>
              <p>
                <strong>Archivos:</strong> {pseudoFile?.name}, {codeFile?.name}, {analysisFile?.name}
              </p>
              <p>
                <strong>Defensa Oral:</strong>{' '}
                {isAudioBypass ? 'Autorizada por WhatsApp (Bypass)' : `Capturada (${formatTime(elapsedSeconds)})`}
              </p>
              <p>
                <strong>Preguntas de Autoría:</strong>{' '}
                {isAudioBypass
                  ? `${randomQuestions.length} asignadas para responder por WhatsApp`
                  : `${answeredQuestionsCount}/${randomQuestions.length} respondidas por voz`}
              </p>
              {deliveryResult?.mode === 'supabase' ? (
                <p className="pt-1 text-[#0d6e4c] font-bold">
                  ✓ Guardado en Supabase ({deliveryResult.folderPath})
                </p>
              ) : (
                <p className="pt-1 text-[#9b1c1c] font-bold">
                  * Modo vista previa ({deliveryResult?.warning || 'ejecuta el SQL de V2 en Supabase para guardar en la nube'}).
                </p>
              )}
            </div>

            {isAudioBypass && (
              <div className="rounded-2xl bg-[#d8fbec] border-2 border-[#141b2d] p-4 text-left text-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-black uppercase text-[#0d6e4c] flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4" />
                    Tus preguntas para WhatsApp
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyQuestionsForWhatsApp}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ffde00] border-2 border-[#141b2d] text-[#141b2d] text-[11px] font-black uppercase cursor-pointer"
                  >
                    {copiedQuestions ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedQuestions ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
                <ol className="list-decimal pl-4 space-y-1 font-semibold text-[#141b2d]">
                  {randomQuestions.map((q) => (
                    <li key={q.id}>{q.text}</li>
                  ))}
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate('/v2/dashboard')}
              className="futurama-btn w-full py-3.5 rounded-xl bg-[#f15a24] hover:bg-[#ff6d38] text-white text-sm font-black uppercase cursor-pointer"
            >
              Volver al Dashboard
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const uploadedFilesCount = [pseudoFile, codeFile, analysisFile].filter(Boolean).length;
  const allFilesUploaded = uploadedFilesCount === 3;

  return (
    <div className="futurama-root futurama-board-bg min-h-screen pb-16 relative overflow-x-hidden">
      {/* Personajes laterales en grande como parte del fondo según el paso */}
      <AnimatePresence mode="wait">
        {/* PASO 1 (IZQUIERDA): Bender solo -> Fry, Leela y Bender al completar 3+ */}
        {step === 1 && selectedCedulas.length < 3 && (
          <motion.div
            key="side-bender"
            initial={{ opacity: 0, x: -90 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -90 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="pointer-events-none fixed bottom-0 left-2 xl:left-6 z-0 hidden lg:flex flex-col items-start select-none"
            aria-hidden="true"
          >
            <div className="mb-2 ml-6 max-w-[230px] px-3.5 py-2 rounded-2xl bg-[#fff3b0] border-[3px] border-[#141b2d] shadow-[3px_3px_0px_#141b2d] text-xs font-black text-[#141b2d] -rotate-2">
              {selectedCedulas.length === 1
                ? '¿Solo tú? ¡Busca a tu equipo!'
                : '¡Ya casi! Puedes sumar otro más...'}
            </div>
            <img
              src="/v2/bender-sospecha.png"
              alt="Bender observando"
              className="w-60 xl:w-72 h-auto object-contain drop-shadow-[6px_6px_0px_rgba(20,27,45,0.28)]"
            />
          </motion.div>
        )}

        {step === 1 && selectedCedulas.length >= 3 && (
          <motion.div
            key="side-crew"
            initial={{ opacity: 0, scale: 0.82, y: 60 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 40 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
            className="pointer-events-none fixed bottom-0 left-2 xl:left-5 z-0 hidden lg:flex flex-col items-start select-none"
            aria-hidden="true"
          >
            <div className="mb-2 ml-8 px-4 py-1.5 rounded-2xl bg-[#78d9b5] border-[3px] border-[#141b2d] shadow-[4px_4px_0px_#141b2d] text-xs font-black uppercase text-[#141b2d] rotate-2">
              ¡Tripulación Completa! 🚀
            </div>
            <img
              src="/v2/equipo-completo.png"
              alt="Fry, Leela y Bender celebrando el equipo completo"
              className="w-72 xl:w-84 h-auto object-contain drop-shadow-[6px_6px_0px_rgba(20,27,45,0.28)]"
            />
          </motion.div>
        )}

        {/* PASO 2 (DERECHA): Hermes en grande, sin animación exagerada, con bocadillo que cambia de forma */}
        {step === 2 && (
          <div
            key="side-hermes"
            className="pointer-events-none fixed bottom-0 right-2 xl:right-6 z-0 hidden lg:flex flex-col items-end select-none"
            aria-hidden="true"
          >
            <div
              className={`mb-1 mr-2 max-w-[220px] p-3 border-[3px] border-[#141b2d] transition-all duration-300 ${
                allFilesUploaded
                  ? 'rounded-none rounded-tl-3xl rounded-br-3xl bg-[#ffe0e0] shadow-[5px_5px_0px_#e5383b]'
                  : 'rounded-3xl bg-[#e6f8f3] shadow-[4px_4px_0px_#141b2d]'
              }`}
            >
              <span
                className={`inline-block mb-1 px-2 py-0.5 rounded border-2 border-[#141b2d] text-[10px] font-black uppercase ${
                  allFilesUploaded ? 'bg-[#e5383b] text-white' : 'bg-[#78d9b5] text-[#141b2d]'
                }`}
              >
                {allFilesUploaded ? 'Hermes • ¡Alerta de Rango!' : `Hermes (${uploadedFilesCount}/3)`}
              </span>
              <p className="text-xs font-bold text-[#141b2d] leading-snug">
                {allFilesUploaded
                  ? '«Asegúrate de que sean los correctos antes de enviarlos, ya que solo tenemos una oportunidad para esto, porque si no me van a bajar de rango.»'
                  : '«Recuerda que debes entregar todos los documentos.»'}
              </p>
            </div>
            <img
              src="/v2/hermes.png"
              alt="Hermes Conrad revisando documentos"
              className="w-40 xl:w-48 h-auto object-contain -mb-4 drop-shadow-[5px_5px_0px_rgba(20,27,45,0.22)]"
            />
          </div>
        )}

        {/* PASO 3 (DERECHA): Zapp Brannigan en grande */}
        {step === 3 && (
          <motion.div
            key="side-zapp"
            initial={{ opacity: 0, x: 90 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 90 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="pointer-events-none fixed bottom-0 right-2 xl:right-6 z-0 hidden lg:flex flex-col items-end select-none"
            aria-hidden="true"
          >
            <div className="mb-2 mr-4 max-w-[270px] p-3.5 rounded-2xl bg-[#fff3b0] border-[3px] border-[#141b2d] shadow-[5px_5px_0px_#141b2d] rotate-1">
              <span className="inline-block mb-1 px-2 py-0.5 rounded bg-[#9b5de5] border-2 border-[#141b2d] text-white text-[10px] font-black uppercase">
                Capitán Zapp Brannigan
              </span>
              <p className="text-xs font-bold text-[#141b2d] leading-snug">
                «Esta vez hablas tú. Si lo haces bien, será gracias a mí, yo me llevaré el crédito. Pero si lo haces mal... será toda tu culpa.»
              </p>
            </div>
            <img
              src="/v2/zapp.png"
              alt="Zapp Brannigan"
              className="w-60 xl:w-72 h-auto object-contain drop-shadow-[6px_6px_0px_rgba(20,27,45,0.28)]"
            />
          </motion.div>
        )}

        {/* PASO 4 (IZQUIERDA -> DERECHA): Zoidberg en pánico -> Zoidberg desarrollador pro al completar */}
        {step === 4 && answeredQuestionsCount < randomQuestions.length && (
          <motion.div
            key="side-zoidberg-panico"
            initial={{ opacity: 0, x: -90 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -90 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="pointer-events-none fixed bottom-0 left-2 xl:left-6 z-0 hidden lg:flex flex-col items-start select-none"
            aria-hidden="true"
          >
            <div className="mb-2 ml-4 max-w-[265px] p-3.5 rounded-2xl bg-[#ffe0e0] border-[3px] border-[#141b2d] shadow-[4px_4px_0px_#e5383b] -rotate-2">
              <span className="inline-block mb-1 px-2 py-0.5 rounded bg-[#e5383b] border-2 border-[#141b2d] text-white text-[10px] font-black uppercase">
                Dr. Zoidberg • ¡Pánico!
              </span>
              <p className="text-xs font-bold text-[#141b2d] leading-snug">
                «¡Vamos a morir!... Hola mundo, ¿qué... es un hola mundo?!»
              </p>
            </div>
            <img
              src="/v2/zoidberg-panico.png"
              alt="Zoidberg preocupado"
              className="w-60 xl:w-72 h-auto object-contain drop-shadow-[6px_6px_0px_rgba(20,27,45,0.25)]"
            />
          </motion.div>
        )}

        {step === 4 && answeredQuestionsCount >= randomQuestions.length && (
          <motion.div
            key="side-zoidberg-pro"
            initial={{ opacity: 0, x: 90, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 90 }}
            transition={{ type: 'spring', stiffness: 210, damping: 18 }}
            className="pointer-events-none fixed bottom-0 right-2 xl:right-6 z-0 hidden lg:flex flex-col items-end select-none"
            aria-hidden="true"
          >
            <div className="mb-2 mr-4 max-w-[270px] p-3.5 rounded-2xl bg-[#d8fbec] border-[3px] border-[#141b2d] shadow-[5px_5px_0px_#141b2d] rotate-2">
              <span className="inline-block mb-1 px-2 py-0.5 rounded bg-[#78d9b5] border-2 border-[#141b2d] text-[#141b2d] text-[10px] font-black uppercase">
                Dr. Zoidberg • Dev Senior
              </span>
              <p className="text-xs font-bold text-[#141b2d] leading-snug">
                «Bueno, como te venía diciendo, soy un gran desarrollador de software.»
              </p>
            </div>
            <img
              src="/v2/zoidberg-pro.png"
              alt="Zoidberg orgulloso desarrollador"
              className="w-60 xl:w-72 h-auto object-contain drop-shadow-[6px_6px_0px_rgba(20,27,45,0.28)]"
            />
          </motion.div>
        )}

        {/* PASO 5 (IZQUIERDA): Profesor Farnsworth en grande con diálogo en dos tiempos */}
        {step === 5 && (
          <motion.div
            key="side-farnsworth"
            initial={{ opacity: 0, x: -90 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -90 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="pointer-events-none fixed bottom-0 left-2 xl:left-6 z-0 hidden lg:flex flex-col items-start select-none"
            aria-hidden="true"
          >
            <AnimatePresence mode="wait">
              {!farnsworthSecondLine ? (
                <motion.div
                  key="farnsworth-line-1"
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="mb-2 ml-4 max-w-[280px] p-3.5 rounded-2xl bg-[#fff3b0] border-[3px] border-[#141b2d] shadow-[5px_5px_0px_#141b2d] -rotate-1"
                >
                  <span className="inline-block mb-1 px-2 py-0.5 rounded bg-[#78d9b5] border-2 border-[#141b2d] text-[#141b2d] text-[10px] font-black uppercase">
                    Prof. Farnsworth • Nostalgia
                  </span>
                  <p className="text-xs font-bold text-[#141b2d] leading-snug">
                    «Ahhh la informática, aún recuerdo cuando escribí mi primer software, las máquinas en ese entonces se usaban sin tanta publicidad...»
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="farnsworth-line-2"
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="mb-2 ml-4 max-w-[290px] p-3.5 rounded-none rounded-tr-3xl rounded-bl-3xl bg-[#ffe0e0] border-[3px] border-[#141b2d] shadow-[5px_5px_0px_#e5383b] rotate-1"
                >
                  <span className="inline-block mb-1 px-2 py-0.5 rounded bg-[#e5383b] border-2 border-[#141b2d] text-white text-[10px] font-black uppercase">
                    Prof. Farnsworth • ¡Advertencia!
                  </span>
                  <p className="text-xs font-bold text-[#141b2d] leading-snug">
                    «Lo que me recuerda que debes asegurarte que todo esté bien, la segunda entrega tiene anuncios de 30 seg y cuando termina se recarga la página y otra vez a ver anuncios.»
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <img
              src="/v2/farnsworth.png"
              alt="Profesor Farnsworth"
              className="w-48 xl:w-56 h-auto object-contain drop-shadow-[6px_6px_0px_rgba(20,27,45,0.28)]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navbar superior */}
      <header className="sticky top-0 z-30 bg-[#e5383b] border-b-[4px] border-[#141b2d] shadow-[0_4px_0px_#141b2d]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/v2/dashboard')}
            className="futurama-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#fffdf5] hover:bg-[#ffde00] text-xs font-black text-[#141b2d] uppercase cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </button>

          <span className="futurama-display text-sm sm:text-base text-[#ffde00] drop-shadow-[2px_2px_0px_#141b2d] text-center">
            ENTREGA PROYECTO {projectId || 1}
          </span>

          <span className="px-2.5 py-1 rounded-full bg-[#141b2d] text-[#78d9b5] text-[11px] futurama-mono font-bold">
            PASO {step}/5
          </span>
        </div>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pt-7 space-y-6">
        {/* Stepper visual de 5 pasos */}
        <div className="futurama-card-sm p-3 sm:p-4 bg-[#fffdf5]">
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {STEPS.map((item) => {
              const Icon = item.icon;
              const isCurrent = step === item.id;
              const isCompleted = step > item.id;

              return (
                <div
                  key={item.id}
                  className={`rounded-xl border-[2.5px] border-[#141b2d] px-1.5 py-2 flex flex-col sm:flex-row items-center justify-center gap-1 text-center transition-all ${
                    isCurrent
                      ? 'bg-[#ffde00] shadow-[3px_3px_0px_#141b2d]'
                      : isCompleted
                      ? 'bg-[#78d9b5]'
                      : 'bg-[#edf2f7] opacity-70'
                  }`}
                >
                  <Icon className="w-4 h-4 text-[#141b2d] shrink-0" />
                  <span className="text-[10px] sm:text-xs font-black uppercase text-[#141b2d] leading-tight">
                    {item.id}. {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Alerta de error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="rounded-2xl bg-[#ffe0e0] border-[3px] border-[#141b2d] shadow-[4px_4px_0px_#141b2d] p-4 flex items-start gap-3 text-xs sm:text-sm font-bold text-[#9b1c1c]"
            >
              <AlertTriangle className="w-5 h-5 text-[#e5383b] shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CONTENIDO DE CADA PASO */}
        <AnimatePresence mode="wait">
          {/* ================= PASO 1: EQUIPO ================= */}
          {step === 1 && (
            <motion.section
              key="step-1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="futurama-card overflow-hidden"
            >
              <div className="bg-[#78d9b5] border-b-[3px] border-[#141b2d] px-6 py-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="futurama-display text-lg sm:text-xl text-[#141b2d]">
                    Paso 1: Arma tu Tripulación
                  </h2>
                  <p className="text-xs font-bold text-[#141b2d]/85">
                    Selecciona a tus compañeros (mínimo 2, máximo 4 — no se permite entrega individual).
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#ffde00] border-2 border-[#141b2d] text-xs font-black text-[#141b2d]">
                  {selectedCedulas.length} / {MAX_MEMBERS} seleccionados
                </span>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <p className="text-xs font-black uppercase text-[#141b2d] mb-2">
                    Integrantes de esta entrega:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedStudentsList.map((member) => {
                      const isMe = member.cedula === currentStudent.cedula;
                      return (
                        <span
                          key={member.cedula}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 border-[#141b2d] text-xs font-extrabold ${
                            isMe ? 'bg-[#ffde00] text-[#141b2d]' : 'bg-[#d8fbec] text-[#141b2d]'
                          }`}
                        >
                          <span>
                            {member.nombres.split(' ')[0]} {member.apellidos.split(' ')[0]} (
                            {member.cedula}){isMe ? ' • Tú' : ''}
                          </span>
                          {!isMe && (
                            <button
                              type="button"
                              onClick={() => toggleTeammate(member.cedula)}
                              className="text-[#e5383b] font-black hover:scale-110 cursor-pointer"
                              title="Quitar"
                            >
                              ✕
                            </button>
                          )}
                        </span>
                      );
                    })}
                  </div>

                  {selectedCedulas.length === 4 && (
                    <p className="mt-2.5 text-xs font-bold text-[#7c4a03] bg-[#fff3b0] border-2 border-[#141b2d] rounded-xl px-3 py-2">
                      Nota: Has seleccionado 4 integrantes (el límite máximo excepcional). Asegúrate de tener aprobación del profesor para grupos de 4.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#141b2d] mb-1.5">
                    Buscar compañero por nombre o cédula:
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#141b2d] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Ej. Diana, 33097648, Millán..."
                      className="w-full bg-white border-[3px] border-[#141b2d] rounded-xl pl-10 pr-4 py-2.5 text-sm font-semibold text-[#141b2d] outline-none focus:bg-[#f0fdf9]"
                    />
                  </div>
                </div>

                <div className="max-h-72 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredCandidates.map((candidate) => {
                    const isSelected = selectedCedulas.includes(candidate.cedula);
                    return (
                      <button
                        key={candidate.cedula}
                        type="button"
                        onClick={() => toggleTeammate(candidate.cedula)}
                        className={`text-left p-3 rounded-xl border-2 border-[#141b2d] flex items-center justify-between gap-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#d8fbec] shadow-[3px_3px_0px_#141b2d]'
                            : 'bg-white hover:bg-[#fff9db]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-[#141b2d] truncate">
                            {candidate.nombres} {candidate.apellidos}
                          </p>
                          <p className="text-[11px] futurama-mono text-slate-600">
                            C.I. {candidate.cedula}
                          </p>
                        </div>
                        <span
                          className={`w-6 h-6 rounded-lg border-2 border-[#141b2d] flex items-center justify-center text-xs font-black shrink-0 ${
                            isSelected ? 'bg-[#0f9d58] text-white' : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {isSelected ? '✓' : '+'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.section>
          )}

          {/* ================= PASO 2: ARCHIVOS ================= */}
          {step === 2 && (
            <motion.section
              key="step-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="futurama-card overflow-hidden"
            >
              <div className="bg-[#ffde00] border-b-[3px] border-[#141b2d] px-6 py-4">
                <h2 className="futurama-display text-lg sm:text-xl text-[#141b2d]">
                  Paso 2: Carga los Archivos de la Misión
                </h2>
                <p className="text-xs font-bold text-[#141b2d]/85">
                  Adjunta el pseudocódigo, el código fuente y el documento de análisis / protocolo de reparto justo.
                </p>
              </div>

              <div className="p-6 space-y-5">
                {/* Resumen breve de estado en móvil (en escritorio Hermes sale en grande en el lateral derecho) */}
                <div
                  className={`lg:hidden p-3.5 border-[3px] border-[#141b2d] transition-all duration-300 ${
                    allFilesUploaded
                      ? 'rounded-none rounded-tr-3xl rounded-bl-3xl bg-[#ffe0e0] shadow-[4px_4px_0px_#e5383b]'
                      : 'rounded-3xl bg-[#e6f8f3] shadow-[3px_3px_0px_#141b2d]'
                  }`}
                >
                  <p className="text-xs font-bold text-[#141b2d]">
                    <strong>Hermes:</strong>{' '}
                    {allFilesUploaded
                      ? '«Asegúrate de que sean los correctos antes de enviarlos, ya que solo tenemos una oportunidad para esto, porque si no me van a bajar de rango.»'
                      : '«Recuerda que debes entregar todos los documentos.»'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Tarjeta 1: Pseudocódigo */}
                  <div className="rounded-2xl border-[3px] border-[#141b2d] bg-[#e6f8f3] p-4 flex flex-col justify-between gap-3">
                    <label className="cursor-pointer flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <FileText className="w-6 h-6 text-[#0d6e4c]" />
                          <span className="px-2 py-0.5 rounded bg-[#141b2d] text-[#ffde00] text-[10px] futurama-mono font-bold">
                            .TXT
                          </span>
                        </div>
                        <h3 className="font-black text-sm text-[#141b2d]">1. Pseudocódigo</h3>
                        <p className="text-xs text-slate-700 mt-1">
                          Algoritmo en pseudocódigo UDONE.
                        </p>
                      </div>
                      <input
                        type="file"
                        accept=".txt"
                        onChange={(e) => setPseudoFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                      <div
                        className={`px-3 py-2 rounded-xl border-2 border-[#141b2d] text-xs font-extrabold text-center truncate hover:opacity-90 ${
                          pseudoFile ? 'bg-[#78d9b5] text-[#141b2d]' : 'bg-white text-slate-600'
                        }`}
                      >
                        {pseudoFile ? `✓ ${pseudoFile.name}` : 'Seleccionar .txt'}
                      </div>
                    </label>

                    {pseudoFile && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewModal({
                            title: '1. Pseudocódigo',
                            fileName: pseudoFile.name,
                            sizeBytes: pseudoFile.size,
                            content: pseudoFullText,
                          })
                        }
                        className="futurama-btn w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#fffdf5] hover:bg-[#ffde00] text-[#141b2d] text-xs font-black uppercase cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Leer archivo completo
                      </button>
                    )}
                  </div>

                  {/* Tarjeta 2: Código Fuente */}
                  <div className="rounded-2xl border-[3px] border-[#141b2d] bg-[#f3ebff] p-4 flex flex-col justify-between gap-3">
                    <label className="cursor-pointer flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <FileCode2 className="w-6 h-6 text-[#7c3aed]" />
                          <span className="px-2 py-0.5 rounded bg-[#141b2d] text-[#ffde00] text-[10px] futurama-mono font-bold">
                            .C / .CPP
                          </span>
                        </div>
                        <h3 className="font-black text-sm text-[#141b2d]">2. Código Fuente</h3>
                        <p className="text-xs text-slate-700 mt-1">
                          Tu programa ejecutable (.c, .cpp, .pas, .ts).
                        </p>
                      </div>
                      <input
                        type="file"
                        accept=".c,.cpp,.pas,.ts,.txt"
                        onChange={(e) => setCodeFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                      <div
                        className={`px-3 py-2 rounded-xl border-2 border-[#141b2d] text-xs font-extrabold text-center truncate hover:opacity-90 ${
                          codeFile ? 'bg-[#c4b5fd] text-[#141b2d]' : 'bg-white text-slate-600'
                        }`}
                      >
                        {codeFile ? `✓ ${codeFile.name}` : 'Seleccionar código'}
                      </div>
                    </label>

                    {codeFile && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewModal({
                            title: '2. Código Fuente',
                            fileName: codeFile.name,
                            sizeBytes: codeFile.size,
                            content: codeFullText,
                          })
                        }
                        className="futurama-btn w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#fffdf5] hover:bg-[#ffde00] text-[#141b2d] text-xs font-black uppercase cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Leer archivo completo
                      </button>
                    )}
                  </div>

                  {/* Tarjeta 3: Análisis */}
                  <div className="rounded-2xl border-[3px] border-[#141b2d] bg-[#fff0ea] p-4 flex flex-col justify-between gap-3">
                    <label className="cursor-pointer flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <BookOpenCheck className="w-6 h-6 text-[#e5383b]" />
                          <span className="px-2 py-0.5 rounded bg-[#141b2d] text-[#ffde00] text-[10px] futurama-mono font-bold">
                            .PDF / .TXT
                          </span>
                        </div>
                        <h3 className="font-black text-sm text-[#141b2d]">3. Análisis</h3>
                        <p className="text-xs text-slate-700 mt-1">
                          Explicación escrita y estrategia de reparto justo.
                        </p>
                      </div>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.txt,.md"
                        onChange={(e) => setAnalysisFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                      <div
                        className={`px-3 py-2 rounded-xl border-2 border-[#141b2d] text-xs font-extrabold text-center truncate hover:opacity-90 ${
                          analysisFile ? 'bg-[#ffde00] text-[#141b2d]' : 'bg-white text-slate-600'
                        }`}
                      >
                        {analysisFile ? `✓ ${analysisFile.name}` : 'Seleccionar análisis'}
                      </div>
                    </label>

                    {analysisFile && (analysisFullText || analysisPdfUrl) && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewModal({
                            title: '3. Documento de Análisis',
                            fileName: analysisFile.name,
                            sizeBytes: analysisFile.size,
                            content: analysisFullText || undefined,
                            pdfUrl: analysisPdfUrl,
                          })
                        }
                        className="futurama-btn w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#fffdf5] hover:bg-[#ffde00] text-[#141b2d] text-xs font-black uppercase cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Ver documento
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* ================= PASO 3: CABINA DE DEFENSA ORAL ================= */}
          {step === 3 && (
            <motion.section
              key="step-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="futurama-card overflow-hidden"
            >
              <div className="bg-[#9b5de5] border-b-[3px] border-[#141b2d] px-6 py-4 text-white flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="futurama-display text-lg sm:text-xl">
                    Paso 3: Cabina de Defensa Oral
                  </h2>
                  <p className="text-xs font-semibold text-white/90">
                    Graba tu explicación oral del proyecto para validar la autoría de tu equipo.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141b2d] text-[#ffde00] text-xs futurama-mono font-bold">
                  <Radio
                    className={`w-3.5 h-3.5 ${
                      isRecording ? 'text-[#ff4d2e] animate-pulse' : 'text-slate-400'
                    }`}
                  />
                  {isRecording ? 'GRABANDO EN VIVO' : 'EN ESPERA'}
                </span>
              </div>

              <div className="p-6 space-y-5">
                <div className="rounded-2xl bg-[#fff3b0] border-[2.5px] border-[#141b2d] p-4 text-xs sm:text-sm font-semibold text-[#141b2d]">
                  <p className="font-black uppercase text-xs mb-1.5">
                    ¿Qué debes explicar en tu grabación?
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-xs">
                    <li>Cómo organizaron el inventario de regalos y el índice de sospecha en memoria.</li>
                    <li>Cómo evitaron que un mismo regalo se entregara dos veces.</li>
                    <li>Cuál fue la <strong>estrategia de reparto justo</strong> que diseñó tu equipo.</li>
                  </ul>
                </div>

                {isAudioBypass ? (
                  <div className="rounded-2xl bg-[#d8fbec] border-[3px] border-[#141b2d] shadow-[5px_5px_0px_#141b2d] p-5 sm:p-6 text-[#141b2d] space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0f9d58] border-2 border-[#141b2d] text-white text-xs font-black uppercase">
                        <MessageCircle className="w-3.5 h-3.5" />
                        Bypass Autorizado • Defensa por WhatsApp
                      </span>
                    </div>
                    <p className="text-sm font-extrabold">
                      No necesitas grabar audio en esta pantalla.
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                      El profesor habilitó tu entrega sin grabación en el navegador para evitar fallos de micrófono. Lee los 3 puntos de arriba, explica tu proyecto por <strong>nota de voz en WhatsApp</strong> y presiona <strong>Siguiente</strong> para ver las 4 preguntas que también debes responderle por WhatsApp.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#141b2d] border-[3px] border-[#141b2d] shadow-[5px_5px_0px_#78d9b5] p-5 sm:p-6 text-white relative overflow-hidden">
                    <div className="flex items-center justify-between text-xs futurama-mono mb-6">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className={`w-3 h-3 rounded-full ${
                            isRecording ? 'bg-[#e5383b] animate-ping' : 'bg-slate-600'
                          }`}
                        />
                        <span className={isRecording ? 'text-[#ff6b6b] font-bold' : 'text-slate-400'}>
                          {isRecording ? 'REC ● CAM-01 // AUDIO + VIDEO' : 'STANDBY // CAM-01'}
                        </span>
                      </span>
                      <span className="px-2.5 py-0.5 rounded bg-white/10 text-[#ffde00] font-bold">
                        {formatTime(elapsedSeconds)}
                      </span>
                    </div>

                    <div className="py-6 flex flex-col items-center justify-center text-center">
                      <div className="flex items-end justify-center gap-1.5 h-16 mb-4">
                        {micLevel.map((height, i) => (
                          <motion.div
                            key={i}
                            animate={{ height: isRecording ? `${height}%` : '18%' }}
                            transition={{ duration: 0.14 }}
                            className={`w-2.5 rounded-full ${
                              isRecording
                                ? i % 3 === 0
                                  ? 'bg-[#ffde00]'
                                  : i % 2 === 0
                                  ? 'bg-[#78d9b5]'
                                  : 'bg-[#f15a24]'
                                : 'bg-slate-600'
                            }`}
                          />
                        ))}
                      </div>

                      <p className="text-sm font-bold text-white">
                        {isRecording
                          ? 'Te estamos escuchando... Habla con claridad y sin prisa.'
                          : elapsedSeconds > 0
                          ? 'Grabación detenida y sellada correctamente.'
                          : 'Presiona «Iniciar Grabación» y explica tu proyecto en voz alta.'}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1 futurama-mono">
                        {hiddenTranscript.trim().length >= MIN_TRANSCRIPT_CHARS
                          ? '✓ Señal de voz capturada y verificada por la computadora de Planet Express'
                          : 'Habla al menos 15–30 segundos explicando tu solución'}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                      {!isRecording ? (
                        <button
                          type="button"
                          onClick={() => startVoiceCapture('defense')}
                          disabled={!speechSupported}
                          className="futurama-btn inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#e5383b] hover:bg-[#ff4d4f] text-white text-xs sm:text-sm font-black uppercase cursor-pointer disabled:opacity-50"
                        >
                          <Mic className="w-4 h-4" />
                          {elapsedSeconds > 0 ? 'Continuar Grabación' : 'Iniciar Grabación'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={stopAnyRecording}
                          className="futurama-btn inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#ffde00] hover:bg-[#ffe84d] text-[#141b2d] text-xs sm:text-sm font-black uppercase cursor-pointer"
                        >
                          <Square className="w-4 h-4 fill-[#141b2d]" />
                          Detener Grabación
                        </button>
                      )}

                      {elapsedSeconds > 0 && !isRecording && (
                        <button
                          type="button"
                          onClick={resetDefenseRecording}
                          className="futurama-btn inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-[#fffdf5] text-[#141b2d] text-xs font-black uppercase cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          Grabar de nuevo
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.section>
          )}

          {/* ================= PASO 4: PREGUNTAS ALEATORIAS DE AUTORÍA ================= */}
          {step === 4 && (
            <motion.section
              key="step-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="futurama-card overflow-hidden"
            >
              <div className="bg-[#2db8c4] border-b-[3px] border-[#141b2d] px-6 py-4 text-white flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="futurama-display text-lg sm:text-xl text-[#ffde00] drop-shadow-[2px_2px_0px_#141b2d]">
                    Paso 4: Verificación Rápida de Autoría
                  </h2>
                  <p className="text-xs font-bold text-white">
                    {isAudioBypass
                      ? `Lee estas ${randomQuestions.length} preguntas aleatorias y respóndelas al profesor por WhatsApp.`
                      : `Responde con tu voz estas ${randomQuestions.length} preguntas aleatorias sobre tu proyecto.`}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#141b2d] text-[#ffde00] text-xs futurama-mono font-bold">
                  {isAudioBypass
                    ? 'MODO WHATSAPP'
                    : `${answeredQuestionsCount} / ${randomQuestions.length} respondidas`}
                </span>
              </div>

              <div className="p-6 space-y-5">
                {isAudioBypass && (
                  <div className="rounded-2xl bg-[#d8fbec] border-[3px] border-[#141b2d] shadow-[4px_4px_0px_#141b2d] p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1 flex-1 min-w-[220px]">
                      <p className="font-black uppercase text-xs text-[#0d6e4c] flex items-center gap-1.5">
                        <MessageCircle className="w-4 h-4" />
                        Bypass Autorizado — Defensa por WhatsApp
                      </p>
                      <p className="text-xs sm:text-sm font-semibold text-[#141b2d] leading-snug">
                        No grabes audio aquí. Copia o lee estas {randomQuestions.length} preguntas para responderlas por WhatsApp al profesor y presiona <strong>Siguiente</strong> para enviar tu entrega.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyQuestionsForWhatsApp}
                      className="futurama-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ffde00] hover:bg-[#ffe84d] text-[#141b2d] text-xs font-black uppercase cursor-pointer shrink-0"
                    >
                      {copiedQuestions ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copiedQuestions ? '¡Preguntas copiadas!' : 'Copiar preguntas'}
                    </button>
                  </div>
                )}

                {/* Acotación tranquilizadora con Bender mirando con sospecha */}
                <div className="flex items-start gap-3.5 sm:gap-4">
                  <motion.div
                    animate={{ rotate: [-1.5, 1.5, -1.5] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-20 h-24 sm:w-24 sm:h-28 rounded-2xl border-[3px] border-[#141b2d] shadow-[4px_4px_0px_#141b2d] bg-[#a9bacb] overflow-hidden shrink-0 flex items-end justify-center pt-1"
                  >
                    <img
                      src="/v2/bender-sospecha.png"
                      alt="Bender verificando autoría"
                      className="w-full h-full object-contain object-bottom select-none"
                    />
                  </motion.div>

                  <div className="relative flex-1 rounded-2xl bg-[#fff3b0] border-[3px] border-[#141b2d] shadow-[4px_4px_0px_#141b2d] p-4">
                    <div
                      className="hidden sm:block absolute -left-[11px] top-6 w-4 h-4 bg-[#fff3b0] border-l-[3px] border-b-[3px] border-[#141b2d] rotate-45"
                      aria-hidden="true"
                    />
                    <div className="text-xs sm:text-sm font-semibold text-[#141b2d] leading-relaxed">
                      <p className="font-black uppercase text-xs text-[#e5383b] mb-1 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#e5383b]" />
                        Bender dice — ¡Lee esto antes de responder!
                      </p>
                      <p>
                        <strong>No existe una respuesta «correcta» ni «incorrecta»</strong>, y esto <strong>no te quita nota del parcial ni evalúa si tu algoritmo está perfecto</strong>. Son preguntas al azar únicamente para comprobar que tú y tu equipo realmente hicieron el proyecto. Solo responde con naturalidad según lo que programaste.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Lista de las 4 preguntas aleatorias con su grabador individual */}
                <div className="space-y-4">
                  {randomQuestions.map((question, idx) => {
                    const isThisRecording = recordingQuestionId === question.id;
                    const answered = isQuestionAnswered(question.id);
                    const duration = questionAnswers[question.id]?.durationSec ?? 0;

                    return (
                      <div
                        key={question.id}
                        className={`rounded-2xl border-[3px] border-[#141b2d] p-4 sm:p-5 transition-colors ${
                          isAudioBypass
                            ? 'bg-white text-[#141b2d]'
                            : isThisRecording
                            ? 'bg-[#141b2d] text-white shadow-[5px_5px_0px_#ffde00]'
                            : answered
                            ? 'bg-[#d8fbec] text-[#141b2d]'
                            : 'bg-white text-[#141b2d]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="flex items-start gap-2.5">
                            <span className="px-2.5 py-0.5 rounded-lg bg-[#ffde00] border-2 border-[#141b2d] text-[#141b2d] text-xs futurama-mono font-black shrink-0 mt-0.5">
                              P{idx + 1}
                            </span>
                            <p className="text-sm sm:text-base font-extrabold leading-snug">
                              {question.text}
                            </p>
                          </div>

                          {isAudioBypass ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0f9d58] border-2 border-[#141b2d] text-white text-[10px] font-black uppercase shrink-0">
                              <MessageCircle className="w-3 h-3" />
                              WhatsApp
                            </span>
                          ) : (
                            answered && !isThisRecording && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0f9d58] border-2 border-[#141b2d] text-white text-[10px] font-black uppercase shrink-0">
                                <CheckCircle2 className="w-3 h-3" />
                                Lista
                              </span>
                            )
                          )}
                        </div>

                        {/* Controles de grabación por pregunta (ocultos en modo bypass) */}
                        {!isAudioBypass && (
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t-2 border-dashed border-current/15">
                            <div className="flex items-center gap-2.5">
                              {!isThisRecording ? (
                                <button
                                  type="button"
                                  onClick={() => startVoiceCapture(question.id)}
                                  disabled={!speechSupported}
                                  className="futurama-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#e5383b] hover:bg-[#ff4d4f] text-white text-xs font-black uppercase cursor-pointer disabled:opacity-50"
                                >
                                  <Mic className="w-3.5 h-3.5" />
                                  {answered ? 'Añadir / Continuar' : 'Responder con voz'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={stopAnyRecording}
                                  className="futurama-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ffde00] hover:bg-[#ffe84d] text-[#141b2d] text-xs font-black uppercase cursor-pointer"
                                >
                                  <Square className="w-3.5 h-3.5 fill-[#141b2d]" />
                                  Detener ({formatTime(duration)})
                                </button>
                              )}

                              {answered && !isThisRecording && (
                                <button
                                  type="button"
                                  onClick={() => resetQuestionRecording(question.id)}
                                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border-2 border-[#141b2d] text-[#141b2d] text-xs font-bold hover:bg-[#fff3b0] cursor-pointer"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  Repetir
                                </button>
                              )}
                            </div>

                            <div className="flex items-center gap-2 text-xs futurama-mono font-bold">
                              {isThisRecording ? (
                                <span className="inline-flex items-center gap-1.5 text-[#78d9b5]">
                                  <span className="w-2.5 h-2.5 rounded-full bg-[#e5383b] animate-ping" />
                                  Escuchando respuesta...
                                </span>
                              ) : answered ? (
                                <span className="text-[#0d6e4c]">
                                  ✓ Respuesta capturada ({formatTime(duration)})
                                </span>
                              ) : (
                                <span className="text-slate-400">Pendiente de respuesta</span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.section>
          )}

          {/* ================= PASO 5: CONFIRMACIÓN FINAL ================= */}
          {step === 5 && (
            <motion.section
              key="step-5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="futurama-card overflow-hidden"
            >
              <div className="bg-[#f15a24] border-b-[3px] border-[#141b2d] px-6 py-4 text-white">
                <h2 className="futurama-display text-lg sm:text-xl">
                  Paso 5: Verificación Final de Despegue
                </h2>
                <p className="text-xs font-semibold text-white/90">
                  Revisa que todo esté completo antes de despachar tu entrega.
                </p>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-2xl bg-[#e6f8f3] border-2 border-[#141b2d] p-4">
                    <p className="font-black uppercase text-[#0d6e4c] mb-2">
                      1. Equipo ({selectedStudentsList.length})
                    </p>
                    <ul className="space-y-1 font-bold text-[#141b2d]">
                      {selectedStudentsList.map((m) => (
                        <li key={m.cedula}>
                          • {m.nombres.split(' ')[0]} {m.apellidos.split(' ')[0]} ({m.cedula})
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-[#fff3b0] border-2 border-[#141b2d] p-4">
                    <p className="font-black uppercase text-[#7c4a03] mb-2">2. Archivos (3)</p>
                    <ul className="space-y-1 font-bold text-[#141b2d]">
                      <li className="truncate">• Pseudo: {pseudoFile?.name}</li>
                      <li className="truncate">• Código: {codeFile?.name}</li>
                      <li className="truncate">• Análisis: {analysisFile?.name}</li>
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-[#f3ebff] border-2 border-[#141b2d] p-4">
                    <p className="font-black uppercase text-[#6d28d9] mb-2">3. Defensa Oral</p>
                    <p className="font-bold text-[#141b2d]">
                      {isAudioBypass ? 'Modo Bypass (WhatsApp)' : `Duración: ${formatTime(elapsedSeconds)}`}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-[#0d6e4c] font-extrabold">
                      <ShieldCheck className="w-4 h-4" />
                      {isAudioBypass ? 'Se enviará por WhatsApp' : 'Explicación general capturada'}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#e6fafc] border-2 border-[#141b2d] p-4">
                    <p className="font-black uppercase text-[#1b6b7a] mb-2">
                      4. Preguntas de Autoría
                    </p>
                    <p className="font-bold text-[#141b2d]">
                      {isAudioBypass
                        ? `${randomQuestions.length} preguntas asignadas`
                        : `${answeredQuestionsCount} de ${randomQuestions.length} preguntas respondidas`}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-[#0d6e4c] font-extrabold">
                      <ShieldCheck className="w-4 h-4" />
                      {isAudioBypass ? 'Se responderán por WhatsApp' : 'Respuestas de voz selladas'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSubmitDelivery}
                  disabled={submitting}
                  className="futurama-btn w-full py-4 rounded-2xl bg-[#78d9b5] hover:bg-[#93e6c7] text-[#141b2d] text-sm sm:text-base font-black uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Rocket className="w-5 h-5" />
                  {submitting ? 'Despachando nave de entrega...' : '¡Confirmar y Enviar Proyecto!'}
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Barra de navegación inferior del Wizard */}
        <div className="flex items-center justify-between gap-3 pt-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="futurama-btn inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-[#fffdf5] hover:bg-[#e8f0f2] text-xs sm:text-sm font-black text-[#141b2d] uppercase cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Anterior
            </button>
          ) : (
            <div />
          )}

          {step < 5 && (
            <button
              type="button"
              onClick={handleNext}
              className="futurama-btn inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-[#ffde00] hover:bg-[#ffe84d] text-xs sm:text-sm font-black text-[#141b2d] uppercase cursor-pointer"
            >
              Siguiente Paso
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </main>

      {/* Modal de lectura completa de archivo (Código / Pseudocódigo / PDF) */}
      <AnimatePresence>
        {previewModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewModal(null)}
            className="fixed inset-0 z-50 bg-[#141b2d]/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="futurama-card w-full max-w-4xl max-h-[86vh] flex flex-col overflow-hidden bg-[#fffdf5]"
            >
              {/* Header del Modal */}
              <div className="bg-[#ffde00] border-b-[3px] border-[#141b2d] px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-wider text-[#141b2d]/75">
                    {previewModal.title}
                  </p>
                  <h3 className="font-black text-sm sm:text-base text-[#141b2d] truncate">
                    {previewModal.fileName}
                    <span className="ml-2 text-xs futurama-mono font-bold text-slate-700">
                      ({(previewModal.sizeBytes / 1024).toFixed(1)} KB
                      {previewModal.content
                        ? ` • ${previewModal.content.split('\n').length} líneas`
                        : ''}
                      )
                    </span>
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewModal(null)}
                  className="futurama-btn p-2 rounded-xl bg-[#e5383b] text-white cursor-pointer shrink-0"
                  aria-label="Cerrar vista previa"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Contenido completo del archivo */}
              <div className="flex-1 overflow-auto bg-[#141b2d]">
                {previewModal.pdfUrl ? (
                  <iframe
                    src={previewModal.pdfUrl}
                    title={previewModal.fileName}
                    className="w-full h-[70vh] bg-white"
                  />
                ) : (
                  <div className="p-4 sm:p-5 futurama-mono text-xs sm:text-[13px] leading-relaxed text-[#e6f8f3]">
                    {(previewModal.content || '').split('\n').map((line, index) => (
                      <div key={index} className="flex gap-4 hover:bg-white/5 px-2 rounded">
                        <span className="select-none text-slate-500 text-right w-9 shrink-0">
                          {index + 1}
                        </span>
                        <span className="whitespace-pre-wrap break-words flex-1">
                          {line || ' '}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer del Modal */}
              <div className="bg-[#fffdf5] border-t-[3px] border-[#141b2d] px-5 py-3 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setPreviewModal(null)}
                  className="futurama-btn px-5 py-2 rounded-xl bg-[#78d9b5] hover:bg-[#93e6c7] text-xs font-black uppercase text-[#141b2d] cursor-pointer"
                >
                  Cerrar lectura
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Animación cinematográfica de la nave despegando al confirmar el envío final */}
      <AnimatePresence>
        {isLaunching && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-hidden futurama-sky-bg flex items-center justify-center"
          >
            {/* Estrellas / líneas de velocidad diagonales */}
            <div className="pointer-events-none absolute inset-0">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <motion.div
                  key={`streak-${i}`}
                  className="absolute h-1.5 rounded-full bg-white/80"
                  style={{
                    width: 90 + i * 25,
                    top: `${12 + i * 13}%`,
                    left: `${10 + i * 12}%`,
                    rotate: '-28deg',
                  }}
                  initial={{ opacity: 0, x: 120, y: -60 }}
                  animate={{ opacity: [0, 1, 0], x: -240, y: 120 }}
                  transition={{
                    duration: 0.7,
                    delay: 0.45 + i * 0.12,
                    repeat: 1,
                    ease: 'easeIn',
                  }}
                />
              ))}
            </div>

            {/* Banner central de despegue */}
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: [0, 1, 1, 0], scale: [0.85, 1, 1, 1.08] }}
              transition={{ duration: 2.1, times: [0, 0.15, 0.75, 1] }}
              className="relative z-10 text-center px-4"
            >
              <span className="inline-block px-4 py-1 rounded-full bg-[#ffde00] border-[3px] border-[#141b2d] shadow-[4px_4px_0px_#141b2d] text-xs font-black uppercase text-[#141b2d] mb-3">
                Planet Express • Despacho Confirmado
              </span>
              <h2 className="futurama-logo-text text-3xl sm:text-5xl">
                ¡DESPEGANDO ENTREGA!
              </h2>
            </motion.div>

            {/* Nubes de humo y fuego de ignición en la base */}
            <div className="pointer-events-none absolute bottom-10 left-[22%]">
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.div
                  key={`cloud-${i}`}
                  className="absolute rounded-full border-[3px] border-[#141b2d]"
                  style={{
                    width: 48 + i * 18,
                    height: 48 + i * 18,
                    backgroundColor: i % 2 === 0 ? '#ffffff' : '#ffde00',
                  }}
                  initial={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
                  animate={{
                    x: -60 - i * 36,
                    y: 20 + (i % 3) * 18,
                    scale: [0.2, 1.4, 1.8],
                    opacity: [0, 0.95, 0],
                  }}
                  transition={{
                    duration: 1.35,
                    delay: 0.2 + i * 0.08,
                    ease: 'easeOut',
                  }}
                />
              ))}
            </div>

            {/* La Nave UDONE encendiendo motores y saliendo disparada hacia arriba a la derecha */}
            <motion.div
              className="pointer-events-none fixed left-0 top-0 z-20"
              initial={{ x: '18vw', y: '70vh', rotate: -18, scale: 0.95 }}
              animate={{
                x: ['18vw', '17.2vw', '18.6vw', '17.8vw', '46vw', '118vw'],
                y: ['70vh', '70.8vh', '69.4vh', '70.2vh', '46vh', '-24vh'],
                rotate: [-18, -22, -16, -24, -30, -34],
                scale: [0.95, 1.02, 0.98, 1.06, 1.25, 0.7],
              }}
              transition={{
                duration: 2.05,
                times: [0, 0.09, 0.17, 0.26, 0.56, 1],
                ease: ['easeInOut', 'easeInOut', 'easeInOut', 'easeIn', 'easeIn'],
              }}
            >
              <div className="relative">
                {/* Llama turbo gigante detrás de la nave */}
                <motion.div
                  className="absolute right-[78%] top-[58%] -translate-y-1/2 w-44 h-12 rounded-full blur-md"
                  style={{
                    background:
                      'linear-gradient(to left, #ffffff, #ffde00 35%, #f15a24 70%, transparent)',
                  }}
                  animate={{ scaleX: [0.8, 1.5, 1.1, 1.8], opacity: [0.85, 1, 0.9, 1] }}
                  transition={{ duration: 0.35, repeat: Infinity }}
                />
                <img
                  src="/v2/nave-udone.png"
                  alt="Nave Planet Express despegando"
                  className="w-56 sm:w-72 h-auto object-contain drop-shadow-[8px_10px_0px_rgba(20,27,45,0.35)]"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
