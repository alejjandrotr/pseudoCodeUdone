import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Gift,
  ShieldAlert,
  Sparkles,
  Scale,
  ListChecks,
} from 'lucide-react';

interface InventoryItem {
  index: number;
  name: string;
  suspicion: number;
}

interface WishCheckResult {
  gift: string;
  status: 'pending' | 'delivered' | 'already_taken' | 'not_found';
  suspicion: number;
  takenBy?: string;
}

interface PersonSim {
  name: string;
  color: string;
  bgLight: string;
  wishes: string[];
}

const MINI_INVENTORY: InventoryItem[] = [
  { index: 0, name: 'Rayo Congelador', suspicion: 95 },
  { index: 1, name: 'Patinete Espacial', suspicion: 15 },
  { index: 2, name: 'Peluche de Nibbler', suspicion: 5 },
  { index: 3, name: 'Lata de Slurm', suspicion: 20 },
  { index: 4, name: 'Bomba de Materia Oscura', suspicion: 100 },
  { index: 5, name: 'Casco Planet Express', suspicion: 10 },
  { index: 6, name: 'Robot Doblador Mini', suspicion: 60 },
  { index: 7, name: 'Mapa Estelar 3000', suspicion: 12 },
];

const PEOPLE: PersonSim[] = [
  {
    name: 'Juan',
    color: '#f15a24',
    bgLight: '#fff0ea',
    wishes: ['Patinete Espacial', 'Lata de Slurm', 'Rayo Congelador', 'Peluche de Nibbler'],
  },
  {
    name: 'Ana',
    color: '#9b5de5',
    bgLight: '#f3ebff',
    wishes: ['Patinete Espacial', 'Lata de Slurm', 'Casco Planet Express', 'Unicornio Laser'],
  },
  {
    name: 'Pedro',
    color: '#2db8c4',
    bgLight: '#e6fafc',
    wishes: ['Lata de Slurm', 'Bomba de Materia Oscura', 'Patinete Espacial', 'Mapa Estelar 3000'],
  },
];

type SimMode = 'sequential' | 'round_robin';

/** Retrato caricaturesco cel-shaded del Profesor estilo Futurama */
const ProfessorAvatar: React.FC<{ imageSrc?: string }> = ({ imageSrc }) => {
  if (imageSrc) {
    return (
      <motion.div
        animate={{ rotate: [-1.5, 1.5, -1.5], y: [0, -2, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        className="w-20 h-24 sm:w-24 sm:h-28 rounded-2xl border-[3px] border-[#141b2d] shadow-[4px_4px_0px_#141b2d] bg-white overflow-hidden shrink-0 flex items-center justify-center p-1"
      >
        <img
          src={imageSrc}
          alt="Profesor Farnsworth"
          className="w-full h-full object-contain object-top select-none"
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      animate={{ rotate: [-2, 2, -2], y: [0, -2, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-[3px] border-[#141b2d] shadow-[3px_3px_0px_#141b2d] bg-[#78d9b5] overflow-hidden shrink-0 flex items-end justify-center"
      aria-label="Profesor Farnsworth"
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Bata blanca de laboratorio */}
        <path
          d="M 16 102 Q 24 72 50 72 Q 76 72 84 102 Z"
          fill="#ffffff"
          stroke="#141b2d"
          strokeWidth="3.5"
        />
        <path d="M 43 74 L 50 92 L 57 74" fill="#d8fbec" stroke="#141b2d" strokeWidth="2.5" />
        {/* Cuello */}
        <rect x="42" y="60" width="16" height="16" rx="6" fill="#ffd9b3" stroke="#141b2d" strokeWidth="3" />
        {/* Mechones de pelo blanco a los lados */}
        <path d="M 22 44 Q 10 38 15 30 Q 19 35 24 34 Z" fill="#f8fafc" stroke="#141b2d" strokeWidth="2.8" />
        <path d="M 78 44 Q 90 38 85 30 Q 81 35 76 34 Z" fill="#f8fafc" stroke="#141b2d" strokeWidth="2.8" />
        {/* Cabeza calva redondeada */}
        <ellipse cx="50" cy="40" rx="25" ry="26" fill="#ffd9b3" stroke="#141b2d" strokeWidth="3.5" />
        {/* Brillo en la calva */}
        <ellipse cx="42" cy="23" rx="6" ry="3" fill="#ffffff" opacity="0.65" transform="rotate(-15 42 23)" />
        {/* Lentes súper gruesos icónicos */}
        <circle cx="38" cy="42" r="12" fill="#e0f7fa" stroke="#141b2d" strokeWidth="3.5" />
        <circle cx="62" cy="42" r="12" fill="#e0f7fa" stroke="#141b2d" strokeWidth="3.5" />
        <line x1="50" y1="42" x2="50" y2="42" stroke="#141b2d" strokeWidth="4" />
        {/* Reflejos y pupilas */}
        <circle cx="39" cy="42" r="2.8" fill="#141b2d" />
        <circle cx="63" cy="42" r="2.8" fill="#141b2d" />
        <path d="M 32 36 Q 35 33 39 34" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
        <path d="M 56 36 Q 59 33 63 34" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
        {/* Nariz y boca expresiva hablando */}
        <path d="M 48 48 Q 52 54 47 55" fill="none" stroke="#141b2d" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="51" cy="60" rx="5.5" ry="3.5" fill="#e5383b" stroke="#141b2d" strokeWidth="2.5" />
      </svg>
    </motion.div>
  );
};

interface SimStep {
  personIndex: number;
  wishIndex: number;
  gift: string;
}

function buildSteps(mode: SimMode): SimStep[] {
  const steps: SimStep[] = [];
  if (mode === 'sequential') {
    PEOPLE.forEach((p, pIdx) => {
      p.wishes.forEach((gift, wIdx) => {
        steps.push({ personIndex: pIdx, wishIndex: wIdx, gift });
      });
    });
  } else {
    // Ejemplo visual de reparto por turnos (rondas)
    const maxWishes = Math.max(...PEOPLE.map((p) => p.wishes.length));
    for (let wIdx = 0; wIdx < maxWishes; wIdx++) {
      PEOPLE.forEach((p, pIdx) => {
        if (wIdx < p.wishes.length) {
          steps.push({ personIndex: pIdx, wishIndex: wIdx, gift: p.wishes[wIdx] });
        }
      });
    }
  }
  return steps;
}

export const SantaDeliverySimulator: React.FC = () => {
  const [mode, setMode] = useState<SimMode>('sequential');
  const [stepCursor, setStepCursor] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hoveredInvIndex, setHoveredInvIndex] = useState<number | null>(null);

  const steps = useMemo(() => buildSteps(mode), [mode]);

  // Calcular el estado exacto en función de cuántos pasos llevamos ejecutados
  const simState = useMemo(() => {
    const claimedBy: Record<string, string> = {};
    const results: WishCheckResult[][] = PEOPLE.map((p) =>
      p.wishes.map((gift) => ({
        gift,
        status: 'pending',
        suspicion: 0,
      }))
    );

    let activeInventoryIndex: number | null = null;
    let lastEventText = 'Presiona "Simular Reparto" para ver cómo Santa Robot procesa las cartas.';

    const executedCount = Math.min(stepCursor, steps.length);
    for (let s = 0; s < executedCount; s++) {
      const { personIndex, wishIndex, gift } = steps[s];
      const personName = PEOPLE[personIndex].name;
      const found = MINI_INVENTORY.find((item) => item.name === gift);

      if (!found) {
        results[personIndex][wishIndex] = {
          gift,
          status: 'not_found',
          suspicion: 0,
        };
        if (s === executedCount - 1) {
          activeInventoryIndex = null;
          lastEventText = `${personName} pidió "${gift}", pero NO existe en el inventario de Santa.`;
        }
      } else if (claimedBy[gift]) {
        results[personIndex][wishIndex] = {
          gift,
          status: 'already_taken',
          suspicion: found.suspicion,
          takenBy: claimedBy[gift],
        };
        if (s === executedCount - 1) {
          activeInventoryIndex = found.index;
          lastEventText = `${personName} pidió "${gift}", pero ya se lo llevó ${claimedBy[gift]} (¡no se repite!).`;
        }
      } else {
        claimedBy[gift] = personName;
        results[personIndex][wishIndex] = {
          gift,
          status: 'delivered',
          suspicion: found.suspicion,
        };
        if (s === executedCount - 1) {
          activeInventoryIndex = found.index;
          lastEventText = `¡Entregado! ${personName} recibió "${gift}" (Índice de sospecha: +${found.suspicion}).`;
        }
      }
    }

    // Calcular métricas para el reporte de 6 preguntas
    const stats = PEOPLE.map((p, idx) => {
      const res = results[idx];
      const delivered = res.filter((r) => r.status === 'delivered').map((r) => r.gift);
      const matchesInInventory = p.wishes.filter((w) =>
        MINI_INVENTORY.some((inv) => inv.name === w)
      ).length;
      const totalSuspicion = p.wishes.reduce((sum, w) => {
        const inv = MINI_INVENTORY.find((i) => i.name === w);
        return sum + (inv ? inv.suspicion : 0);
      }, 0);

      return {
        name: p.name,
        delivered,
        deliveredCount: delivered.length,
        matchesInInventory,
        totalSuspicion,
      };
    });

    // Regalos iguales en las 3 listas
    const commonInAllThree = PEOPLE[0].wishes.filter(
      (gift) => PEOPLE[1].wishes.includes(gift) && PEOPLE[2].wishes.includes(gift)
    );

    return {
      claimedBy,
      results,
      activeInventoryIndex,
      lastEventText,
      stats,
      commonInAllThree,
      isFinished: executedCount >= steps.length,
      currentStep: executedCount > 0 ? steps[executedCount - 1] : null,
    };
  }, [stepCursor, steps]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepCursor >= steps.length) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setStepCursor((prev) => prev + 1);
    }, 750);

    return () => window.clearTimeout(timer);
  }, [isPlaying, stepCursor, steps.length]);

  const handleReset = (newMode?: SimMode) => {
    setIsPlaying(false);
    setStepCursor(0);
    if (newMode) setMode(newMode);
  };

  const handleTogglePlay = () => {
    if (stepCursor >= steps.length) {
      setStepCursor(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const maxDelivered = Math.max(...simState.stats.map((s) => s.deliveredCount));
  const winners = simState.stats.filter((s) => s.deliveredCount === maxDelivered && maxDelivered > 0);
  const mostSuspicious = [...simState.stats].sort((a, b) => b.totalSuspicion - a.totalSuspicion)[0];
  const leastSuspicious = [...simState.stats].sort((a, b) => a.totalSuspicion - b.totalSuspicion)[0];

  return (
    <div className="futurama-card overflow-hidden bg-[#fffdf5]">
      {/* Barra superior del simulador */}
      <div className="bg-[#9b5de5] border-b-[3px] border-[#141b2d] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-white">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-[#ffde00]" />
          <div>
            <h3 className="font-black text-sm sm:text-base uppercase tracking-wide">
              Simulador Interactivo en Miniatura
            </h3>
            <p className="text-[11px] text-white/85">
              Observa cómo se relacionan el inventario, la sospecha y las 3 cartas paso a paso.
            </p>
          </div>
        </div>

        {/* Selector de modo: Secuencial vs Ejemplo Justo */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleReset('sequential')}
            className={`px-3 py-1.5 rounded-xl border-2 border-[#141b2d] text-xs font-extrabold cursor-pointer transition-all ${
              mode === 'sequential'
                ? 'bg-[#ffde00] text-[#141b2d] shadow-[2px_2px_0px_#141b2d]'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            1. Reparto Secuencial
          </button>
          <button
            type="button"
            onClick={() => handleReset('round_robin')}
            className={`px-3 py-1.5 rounded-xl border-2 border-[#141b2d] text-xs font-extrabold cursor-pointer transition-all ${
              mode === 'round_robin'
                ? 'bg-[#78d9b5] text-[#141b2d] shadow-[2px_2px_0px_#141b2d]'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            2. Demo Reparto por Turnos
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        {/* Bocadillo de texto estilo cómic del Profesor Farnsworth */}
        <div className="flex items-start gap-3.5 sm:gap-4">
          <ProfessorAvatar imageSrc="/v2/farnsworth.jpg" />
          <div className="relative flex-1 rounded-2xl bg-[#fff3b0] border-[3px] border-[#141b2d] shadow-[4px_4px_0px_#141b2d] px-4 py-3">
            {/* Pico del bocadillo apuntando al Profesor */}
            <div
              className="hidden sm:block absolute -left-[11px] top-6 w-4 h-4 bg-[#fff3b0] border-l-[3px] border-b-[3px] border-[#141b2d] rotate-45"
              aria-hidden="true"
            />
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-md bg-[#e5383b] border-2 border-[#141b2d] text-white text-[10px] font-black uppercase tracking-wider">
                Prof. Farnsworth dice:
              </span>
              <span className="text-[10px] futurama-mono font-bold text-[#7c4a03]">
                LAB-3000 // AVISO CIENTÍFICO
              </span>
            </div>
            <p className="text-xs sm:text-sm font-bold text-[#141b2d] leading-relaxed">
              «¡Buenas noticias, terrícola! Recuerda que esto es <strong>solo una simulación</strong>. Tú decides y debes imaginar tu propia manera de repartir las cartas de forma justa... ¡o Santa Robot nos lanzará sus misiles de carbón!»
            </p>
          </div>
        </div>

        {/* Controles + Consola de eventos en vivo */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="futurama-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#f15a24] hover:bg-[#ff6d38] text-white text-xs font-black uppercase cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              {isPlaying
                ? 'Pausar'
                : stepCursor >= steps.length
                ? 'Repetir Simulación'
                : 'Simular Reparto'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepCursor((prev) => Math.min(steps.length, prev + 1));
              }}
              disabled={stepCursor >= steps.length}
              className="futurama-btn px-3.5 py-2.5 rounded-xl bg-[#ffde00] hover:bg-[#ffe84d] text-[#141b2d] text-xs font-black uppercase cursor-pointer disabled:opacity-45"
            >
              Paso +1 ({stepCursor}/{steps.length})
            </button>
            <button
              type="button"
              onClick={() => handleReset()}
              className="futurama-btn p-2.5 rounded-xl bg-[#e8f0f2] hover:bg-[#d7e5e8] text-[#141b2d] cursor-pointer"
              title="Reiniciar"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 rounded-xl bg-[#141b2d] text-[#78d9b5] px-4 py-2.5 border-2 border-[#141b2d] futurama-mono text-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#ffde00] animate-pulse shrink-0" />
            <span>{simState.lastEventText}</span>
          </div>
        </div>

        {/* VISUAL 1: INVENTARIO PARALELO DE SANTA ROBOT */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#141b2d] flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-[#e5383b]" />
              Inventario de Santa Robot + Índice de Sospecha Paralelo (Posición a Posición)
            </h4>
            <span className="text-[11px] font-bold text-slate-600 hidden sm:inline">
              Pasa el mouse para ver la correspondencia exacta por índice
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {MINI_INVENTORY.map((item) => {
              const owner = simState.claimedBy[item.name];
              const isHighlighted =
                simState.activeInventoryIndex === item.index || hoveredInvIndex === item.index;
              const isDangerous = item.suspicion >= 60;

              return (
                <motion.div
                  key={item.index}
                  onMouseEnter={() => setHoveredInvIndex(item.index)}
                  onMouseLeave={() => setHoveredInvIndex(null)}
                  animate={
                    isHighlighted
                      ? { scale: 1.04, y: -3 }
                      : { scale: 1, y: 0 }
                  }
                  transition={{ duration: 0.18 }}
                  className={`rounded-xl border-[2.5px] border-[#141b2d] p-2.5 relative transition-colors ${
                    owner
                      ? 'bg-[#dfe7ee]'
                      : isHighlighted
                      ? 'bg-[#fff3b0] shadow-[3px_3px_0px_#141b2d]'
                      : 'bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] futurama-mono font-bold mb-1">
                    <span className="px-1.5 py-0.5 rounded bg-[#141b2d] text-[#ffde00]">
                      [{item.index}]
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded border border-[#141b2d] ${
                        isDangerous
                          ? 'bg-[#ffe0e0] text-[#b91c1c]'
                          : 'bg-[#d8fbec] text-[#0d6e4c]'
                      }`}
                    >
                      Sospecha: {item.suspicion}
                    </span>
                  </div>

                  <p
                    className={`text-xs font-extrabold leading-tight ${
                      owner ? 'line-through text-slate-500' : 'text-[#141b2d]'
                    }`}
                  >
                    {item.name}
                  </p>

                  {owner && (
                    <span className="mt-1.5 inline-block px-2 py-0.5 rounded-full bg-[#e5383b] text-white text-[10px] font-black uppercase">
                      Entregado a {owner}
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* VISUAL 2: LAS 3 CARTAS (JUAN, ANA Y PEDRO) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PEOPLE.map((person, pIdx) => {
            const personResults = simState.results[pIdx];
            const personStat = simState.stats[pIdx];
            const isActivePerson = simState.currentStep?.personIndex === pIdx;

            return (
              <div
                key={person.name}
                className={`rounded-2xl border-[3px] border-[#141b2d] overflow-hidden transition-shadow ${
                  isActivePerson ? 'shadow-[5px_5px_0px_#141b2d]' : 'shadow-[3px_3px_0px_#141b2d]'
                }`}
                style={{ backgroundColor: person.bgLight }}
              >
                <div
                  className="px-4 py-2.5 border-b-[3px] border-[#141b2d] flex items-center justify-between text-white"
                  style={{ backgroundColor: person.color }}
                >
                  <span className="font-black text-sm uppercase tracking-wide">
                    Carta de {person.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#141b2d] text-[#ffde00] text-[11px] futurama-mono font-bold">
                    {personStat.deliveredCount} recibidos
                  </span>
                </div>

                <div className="p-3 space-y-2">
                  {personResults.map((item, wIdx) => {
                    const isCurrentWish =
                      simState.currentStep?.personIndex === pIdx &&
                      simState.currentStep?.wishIndex === wIdx;

                    return (
                      <motion.div
                        key={`${person.name}-${wIdx}`}
                        animate={isCurrentWish ? { scale: [1, 1.04, 1] } : {}}
                        className={`rounded-xl border-2 border-[#141b2d] px-3 py-2 text-xs flex items-center justify-between gap-2 ${
                          item.status === 'delivered'
                            ? 'bg-[#d8fbec]'
                            : item.status === 'already_taken'
                            ? 'bg-[#fff3c4]'
                            : item.status === 'not_found'
                            ? 'bg-[#ffe0e0]'
                            : 'bg-white'
                        }`}
                      >
                        <span className="font-bold text-[#141b2d] truncate">{item.gift}</span>
                        {item.status === 'delivered' && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-[#0d6e4c] shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            ¡Suyo!
                          </span>
                        )}
                        {item.status === 'already_taken' && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-[#9a5b00] shrink-0">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            De {item.takenBy}
                          </span>
                        )}
                        {item.status === 'not_found' && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-[#b91c1c] shrink-0">
                            <XCircle className="w-3.5 h-3.5" />
                            No existe
                          </span>
                        )}
                        {item.status === 'pending' && (
                          <span className="text-[10px] futurama-mono text-slate-400 shrink-0">
                            en espera
                          </span>
                        )}
                      </motion.div>
                    );
                  })}

                  {/* Medidor de sospecha individual */}
                  <div className="pt-2 mt-1 border-t-2 border-dashed border-[#141b2d]/20 flex items-center justify-between text-[11px] font-extrabold text-[#141b2d]">
                    <span className="inline-flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5 text-[#e5383b]" />
                      Sospecha de carta:
                    </span>
                    <span className="futurama-mono px-2 py-0.5 rounded bg-white border-2 border-[#141b2d]">
                      {personStat.totalSuspicion} pts
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* VISUAL 3: RESULTADO EN VIVO DEL REPORTE (LAS 6 CONSULTAS) */}
        <AnimatePresence>
          {stepCursor > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-[#e6f8f3] border-[3px] border-[#141b2d] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#141b2d] flex items-center gap-1.5">
                  <ListChecks className="w-4 h-4 text-[#9b5de5]" />
                  Vista previa del Reporte de Entrega (en este ejemplo mini)
                </h4>
                {mode === 'sequential' && simState.isFinished && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ffde00] border-2 border-[#141b2d] text-[10px] font-black text-[#141b2d]">
                    <Scale className="w-3 h-3" />
                    Nota cómo Juan acaparó por ir primero — prueba "Demo Reparto por Turnos"
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                <div className="bg-white rounded-xl border-2 border-[#141b2d] p-2.5">
                  <p className="text-[10px] font-extrabold uppercase text-slate-500">1. Más regalos recibidos</p>
                  <p className="font-black text-[#141b2d] mt-0.5">
                    {winners.length > 0
                      ? `${winners.map((w) => w.name).join(' y ')} (${maxDelivered})`
                      : 'En proceso...'}
                  </p>
                </div>
                <div className="bg-white rounded-xl border-2 border-[#141b2d] p-2.5">
                  <p className="text-[10px] font-extrabold uppercase text-slate-500">3. Iguales en las 3 cartas</p>
                  <p className="font-black text-[#141b2d] mt-0.5">
                    {simState.commonInAllThree.length}: {simState.commonInAllThree.join(', ')}
                  </p>
                </div>
                <div className="bg-white rounded-xl border-2 border-[#141b2d] p-2.5">
                  <p className="text-[10px] font-extrabold uppercase text-slate-500">4. Más coincidencias con Santa</p>
                  <p className="font-black text-[#141b2d] mt-0.5">
                    Juan (4) y Pedro (4) — Ana (3)
                  </p>
                </div>
                <div className="bg-[#ffe0e0] rounded-xl border-2 border-[#141b2d] p-2.5">
                  <p className="text-[10px] font-extrabold uppercase text-[#9b1c1c]">5. Listado más sospechoso 🚨</p>
                  <p className="font-black text-[#141b2d] mt-0.5">
                    {mostSuspicious.name} ({mostSuspicious.totalSuspicion} pts)
                  </p>
                </div>
                <div className="bg-[#d8fbec] rounded-xl border-2 border-[#141b2d] p-2.5">
                  <p className="text-[10px] font-extrabold uppercase text-[#0d6e4c]">6. Listado menos sospechoso</p>
                  <p className="font-black text-[#141b2d] mt-0.5">
                    {leastSuspicious.name} ({leastSuspicious.totalSuspicion} pts)
                  </p>
                </div>
                <div className="bg-[#fff3b0] rounded-xl border-2 border-[#141b2d] p-2.5">
                  <p className="text-[10px] font-extrabold uppercase text-[#7c4a03]">2. Regalos recibidos c/u</p>
                  <p className="font-bold text-[#141b2d] mt-0.5">
                    {simState.stats.map((s) => `${s.name}: ${s.deliveredCount}`).join(' • ')}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
