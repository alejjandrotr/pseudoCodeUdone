import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Gift,
  ShieldAlert,
  Zap,
  Scale,
  CheckSquare,
  Square,
  UploadCloud,
  Sparkles,
  FileText,
  Users,
  Gauge,
  Info,
} from 'lucide-react';
import { SantaDeliverySimulator } from '../components/SantaDeliverySimulator';
import { Project1Countdown } from '../components/Project1Countdown';
import '../styles/futurama.css';

const MANDATORY_QUERIES = [
  {
    id: 1,
    title: '¿Quién recibió más regalos?',
    detail: 'Determina cuál de los tres habitantes terminó con la mayor cantidad de regalos entregados.',
  },
  {
    id: 2,
    title: '¿Qué regalos recibió cada uno?',
    detail: 'Detalla la lista final de regalos obtenida por Juan, Ana y Pedro tras el reparto.',
  },
  {
    id: 3,
    title: '¿Cuántos y cuáles regalos existían iguales en las tres listas?',
    detail: 'Coincidencias exactas presentes simultáneamente en las cartas de deseos de Juan, Ana y Pedro.',
  },
  {
    id: 4,
    title: '¿Quién tenía más regalos que coincidían con el inventario de Santa?',
    detail: 'Cuenta cuántas coincidencias tenía cada carta con la lista oficial, independientemente de si logró recibirlos o no.',
  },
  {
    id: 5,
    title: '¿Quién tenía el listado más sospechoso?',
    detail: 'Calcula el nivel de sospecha acumulado de cada carta para saber quién debería ir buscando un búnker antes de medianoche.',
  },
  {
    id: 6,
    title: '¿Quién tenía el listado menos sospechoso?',
    detail: 'Identifica al habitante cuya carta generó el menor nivel de alerta para Santa Robot.',
  },
];

const SNOWFLAKES = [
  { id: 1, left: '6%', delay: 0, duration: 7, size: 10 },
  { id: 2, left: '18%', delay: 1.5, duration: 9, size: 7 },
  { id: 3, left: '34%', delay: 0.7, duration: 8, size: 9 },
  { id: 4, left: '52%', delay: 2.2, duration: 7.5, size: 8 },
  { id: 5, left: '71%', delay: 0.4, duration: 8.5, size: 11 },
  { id: 6, left: '86%', delay: 1.8, duration: 6.8, size: 8 },
  { id: 7, left: '94%', delay: 2.9, duration: 9.2, size: 7 },
];

export const Project1V2Page: React.FC = () => {
  const navigate = useNavigate();
  const [checkedQueries, setCheckedQueries] = useState<number[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const toggleQuery = (id: number) => {
    setCheckedQueries((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeliveryClick = () => {
    navigate('/v2/entregar/1');
  };

  return (
    <div className="futurama-root futurama-board-bg min-h-screen pb-16">
      {/* Navbar superior */}
      <header className="sticky top-0 z-30 bg-[#e5383b] border-b-[4px] border-[#141b2d] shadow-[0_4px_0px_#141b2d]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/v2/dashboard')}
            className="futurama-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#fffdf5] hover:bg-[#ffde00] text-xs font-black text-[#141b2d] uppercase cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al Dashboard
          </button>

          <div className="hidden sm:flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#141b2d] text-[#ffde00] text-xs futurama-mono font-bold">
              PROYECTO 1 • 20% PLAN DE PROYECTOS
            </span>
          </div>

          <button
            type="button"
            onClick={handleDeliveryClick}
            className="futurama-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ffde00] hover:bg-[#ffe84d] text-xs font-black text-[#141b2d] uppercase cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            Subir Entrega
          </button>
        </div>
      </header>

      {/* Toast flotante */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            className="fixed top-20 right-4 z-40 max-w-sm rounded-2xl bg-[#ffde00] border-[3px] border-[#141b2d] shadow-[5px_5px_0px_#141b2d] px-4 py-3 flex items-start gap-2.5"
          >
            <Info className="w-5 h-5 text-[#141b2d] shrink-0 mt-0.5" />
            <p className="text-xs font-bold text-[#141b2d]">{notice}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HERO BANNER ANIMADO: OPERACIÓN ENTREGA NAVIDEÑA */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2db8c4] via-[#5cd6c8] to-[#b7f0d8] border-b-[4px] border-[#141b2d]">
        {/* Copos de nieve caricaturescos cayendo */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {SNOWFLAKES.map((flake) => (
            <motion.div
              key={flake.id}
              className="absolute -top-4 rounded-full bg-white border border-[#141b2d]/30"
              style={{ left: flake.left, width: flake.size, height: flake.size }}
              animate={{
                y: ['0vh', '42vh'],
                x: [0, 14, -10, 8],
                opacity: [0, 0.9, 0.9, 0],
              }}
              transition={{
                duration: flake.duration,
                delay: flake.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#ffde00] border-[3px] border-[#141b2d] shadow-[3px_3px_0px_#141b2d] text-xs font-black uppercase text-[#141b2d] -rotate-1 mb-4">
              <Zap className="w-3.5 h-3.5 fill-[#e5383b] text-[#141b2d]" />
              ¡Buenas noticias a todos! • Contrato de Navidad
            </div>

            <h1 className="futurama-logo-text text-3xl sm:text-5xl leading-tight">
              OPERACIÓN ENTREGA NAVIDEÑA
            </h1>
            <p className="mt-2 inline-block px-3 py-1 rounded-lg bg-[#141b2d] text-[#78d9b5] text-xs sm:text-sm futurama-mono font-bold uppercase tracking-wider">
              En Planet Express • Proyecto 1 — Estructura de Datos 1
            </p>

            <p className="mt-4 text-sm sm:text-base font-semibold text-[#141b2d] bg-[#fffdf5]/90 border-[3px] border-[#141b2d] shadow-[4px_4px_0px_#141b2d] rounded-2xl p-4 leading-relaxed">
              El Profesor Farnsworth ha aceptado el contrato más peligroso de la galaxia: encargarse de la logística para la gran entrega navideña de <strong>Santa Robot</strong>. Como todos en Nueva Nueva York saben, cometer un error con su inventario significa pasar automáticamente a la lista de <em>traviesos</em> (y nadie quiere lidiar con sus misiles de carbón).
            </p>

            <div className="mt-4 max-w-md">
              <Project1Countdown />
            </div>
          </div>

          {/* Nave flotando animada */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center">
            <motion.img
              src="/v2/nave-udone.png"
              alt="Nave Planet Express"
              className="w-56 sm:w-64 h-auto object-contain drop-shadow-[6px_8px_0px_rgba(20,27,45,0.45)]"
              animate={{
                y: [0, -12, 0],
                rotate: [-3, 3, -3],
              }}
              transition={{
                duration: 3.4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            <span className="mt-2 px-3 py-1 rounded-full bg-[#e5383b] border-2 border-[#141b2d] text-white text-[11px] font-black uppercase tracking-wider shadow-[2px_2px_0px_#141b2d]">
              Alerta: Santa Robot vigilando
            </span>
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-9 space-y-10">
        {/* SECCIÓN 1: CÓMO FUNCIONA EL SISTEMA (3 TARJETAS VISUALES DEL ENUNCIADO) */}
        <section>
          <div className="mb-5">
            <span className="inline-block px-3 py-0.5 rounded-full bg-[#ffde00] border-2 border-[#141b2d] text-[11px] font-black uppercase text-[#141b2d] mb-1.5">
              Especificaciones de la Misión
            </span>
            <h2 className="futurama-display text-2xl sm:text-3xl text-[#141b2d]">
              ¿Qué debe hacer tu sistema?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Tarjeta 1: Inventario en memoria */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="futurama-card overflow-hidden flex flex-col"
            >
              <div className="bg-[#78d9b5] border-b-[3px] border-[#141b2d] px-5 py-3 flex items-center justify-between">
                <span className="font-black text-xs uppercase tracking-wider text-[#141b2d]">
                  1. Inventario de Regalos
                </span>
                <FileText className="w-5 h-5 text-[#141b2d]" />
              </div>
              <div className="p-5 text-xs sm:text-sm text-[#141b2d] space-y-2.5 leading-relaxed">
                <p>
                  Santa Robot ha registrado <strong>1.000 regalos</strong> disponibles en el taller, aunque la lista podría crecer y volverse mucho más grande.
                </p>
                <p>
                  El inventario está guardado en un archivo de texto (<strong>.txt</strong>), pero por órdenes estrictas de la computadora central de la nave, el programa debe <strong>cargar obligatoriamente toda la lista en la memoria</strong> antes de comenzar el reparto.
                </p>
              </div>
            </motion.div>

            {/* Tarjeta 2: Sospecha paralela */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08 }}
              className="futurama-card overflow-hidden flex flex-col"
            >
              <div className="bg-[#e5383b] border-b-[3px] border-[#141b2d] px-5 py-3 flex items-center justify-between text-white">
                <span className="font-black text-xs uppercase tracking-wider">
                  2. Índice de Sospecha
                </span>
                <ShieldAlert className="w-5 h-5 text-[#ffde00]" />
              </div>
              <div className="p-5 text-xs sm:text-sm text-[#141b2d] space-y-2.5 leading-relaxed">
                <p>
                  Santa Robot es paranoico y mantiene un <strong>segundo archivo .txt paralelo</strong> con un valor numérico que indica <strong>qué tan sospechoso</strong> es pedir ese regalo.
                </p>
                <p>
                  Cada número corresponde exactamente al regalo en la <strong>misma posición</strong> del primer archivo. Si alguien acumula demasiada sospecha, recibirá una <em>visita personal</em> de Santa Robot.
                </p>
              </div>
            </motion.div>

            {/* Tarjeta 3: Cartas y reglas */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.14 }}
              className="futurama-card overflow-hidden flex flex-col"
            >
              <div className="bg-[#ffde00] border-b-[3px] border-[#141b2d] px-5 py-3 flex items-center justify-between text-[#141b2d]">
                <span className="font-black text-xs uppercase tracking-wider">
                  3. Cartas y Reglas de Santa
                </span>
                <Users className="w-5 h-5 text-[#141b2d]" />
              </div>
              <div className="p-5 text-xs sm:text-sm text-[#141b2d] space-y-2 leading-relaxed">
                <p>
                  <strong>Juan, Ana y Pedro</strong> enviaron sus cartas con <strong>10 regalos cada uno</strong>. Reglas al pie de la letra:
                </p>
                <ul className="space-y-1.5 text-xs font-semibold">
                  <li className="flex items-start gap-1.5">
                    <Gift className="w-3.5 h-3.5 text-[#e5383b] shrink-0 mt-0.5" />
                    Solo se entregan regalos que existan en el inventario oficial.
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#9b5de5] shrink-0 mt-0.5" />
                    El primero que reclame un regalo se lo queda; <strong>jamás se entrega dos veces</strong>.
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-[#2db8c4] shrink-0 mt-0.5" />
                    Santa no tiene paciencia: todo debe mantenerse ordenado y buscarse de la forma más rápida posible.
                  </li>
                </ul>
              </div>
            </motion.div>
          </div>
        </section>

        {/* SECCIÓN 2: SIMULADOR INTERACTIVO ANIMADO */}
        <section>
          <div className="mb-4">
            <span className="inline-block px-3 py-0.5 rounded-full bg-[#9b5de5] border-2 border-[#141b2d] text-[11px] font-black uppercase text-white mb-1.5">
              Demostración Visual Animada
            </span>
            <h2 className="futurama-display text-2xl sm:text-3xl text-[#141b2d]">
              Mira cómo funciona en acción
            </h2>
          </div>

          <SantaDeliverySimulator />
        </section>

        {/* SECCIÓN 3: REPORTE DE ENTREGA (6 CONSULTAS OBLIGATORIAS) */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <span className="inline-block px-3 py-0.5 rounded-full bg-[#78d9b5] border-2 border-[#141b2d] text-[11px] font-black uppercase text-[#141b2d] mb-1.5">
                Salidas por Pantalla
              </span>
              <h2 className="futurama-display text-2xl sm:text-3xl text-[#141b2d]">
                Reporte de Entrega (6 Consultas)
              </h2>
            </div>
            <span className="px-3 py-1 rounded-xl bg-[#fffdf5] border-[2.5px] border-[#141b2d] text-xs font-extrabold text-[#141b2d] w-fit">
              Checklist personal: {checkedQueries.length} / 6 listas
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MANDATORY_QUERIES.map((q) => {
              const isDone = checkedQueries.includes(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => toggleQuery(q.id)}
                  className={`futurama-card-sm text-left p-4 flex items-start gap-3.5 transition-all cursor-pointer ${
                    isDone ? 'bg-[#d8fbec]' : 'bg-[#fffdf5] hover:bg-[#fff9db]'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isDone ? (
                      <CheckSquare className="w-6 h-6 text-[#0f9d58]" />
                    ) : (
                      <Square className="w-6 h-6 text-[#141b2d]" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#141b2d] text-[#ffde00] text-[11px] futurama-mono font-bold">
                        #{q.id}
                      </span>
                      <h3 className="font-extrabold text-sm sm:text-base text-[#141b2d]">
                        {q.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 mt-1.5 leading-relaxed">
                      {q.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* SECCIÓN 4: RETO FINAL — PROTOCOLO DE REPARTO JUSTO */}
        <section>
          <div className="futurama-card overflow-hidden bg-[#fff3b0]">
            <div className="bg-[#f15a24] border-b-[3px] border-[#141b2d] px-6 py-3.5 flex items-center justify-between text-white">
              <div className="flex items-center gap-2.5">
                <Scale className="w-6 h-6 text-[#ffde00]" />
                <h2 className="futurama-display text-lg sm:text-xl tracking-wide">
                  Reto Final: El Protocolo de Reparto Justo
                </h2>
              </div>
              <span className="hidden sm:inline-block px-3 py-0.5 rounded-full bg-[#141b2d] text-[#ffde00] text-[11px] font-black uppercase">
                Indispensable
              </span>
            </div>

            <div className="p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-2.5 text-sm sm:text-base font-semibold text-[#141b2d] max-w-3xl leading-relaxed">
                <p>
                  El Profesor Farnsworth notó un problema evidente en el sistema original: <strong>el orden en que se procesan las cartas favorece injustamente al primero de la fila</strong>, dejando a los demás sin los regalos que coincidían.
                </p>
                <p>
                  Como parte indispensable de la entrega, deberás <strong>diseñar, ejecutar en tu programa y explicar una estrategia propia</strong> que permita realizar una <strong>asignación de regalos justa</strong> entre Juan, Ana y Pedro, respetando siempre la regla de que cada regalo del inventario de Santa solo puede entregarse una vez.
                </p>
              </div>

              <button
                type="button"
                onClick={handleDeliveryClick}
                className="futurama-btn shrink-0 inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-[#78d9b5] hover:bg-[#93e6c7] text-sm font-black text-[#141b2d] uppercase cursor-pointer"
              >
                <UploadCloud className="w-5 h-5" />
                Ir a Entregar Proyecto
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
