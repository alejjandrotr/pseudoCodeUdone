import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw } from 'lucide-react';

interface ShipCrashIntroProps {
  /** Ruta de la imagen de la nave cuando la agregues (ej. "/images/nave.png") */
  shipImageSrc?: string;
  /** Callback que se dispara en el instante exacto del impacto para sacudir la pantalla */
  onImpact?: () => void;
  /** Cambia este valor para reiniciar la animación */
  replayKey: number;
  onReplay: () => void;
}

interface Shard {
  id: number;
  points: string;
  dx: number;
  dy: number;
  rotate: number;
  delay: number;
  scale: number;
}

const GLASS_SHARDS: Shard[] = [
  { id: 1, points: '0,0 24,6 10,22', dx: -140, dy: 260, rotate: -220, delay: 0, scale: 1.1 },
  { id: 2, points: '0,4 18,0 22,18 4,14', dx: 110, dy: 300, rotate: 190, delay: 0.02, scale: 1.0 },
  { id: 3, points: '2,0 28,12 6,24', dx: -75, dy: 340, rotate: -310, delay: 0.04, scale: 0.9 },
  { id: 4, points: '0,8 20,0 16,20', dx: 155, dy: 240, rotate: 260, delay: 0.01, scale: 1.15 },
  { id: 5, points: '0,0 16,4 12,18 2,12', dx: -190, dy: 210, rotate: -160, delay: 0.03, scale: 0.85 },
  { id: 6, points: '4,0 22,8 14,22 0,14', dx: 55, dy: 370, rotate: 340, delay: 0.05, scale: 0.95 },
  { id: 7, points: '0,0 14,10 2,16', dx: -30, dy: 290, rotate: -240, delay: 0.02, scale: 0.8 },
  { id: 8, points: '0,6 18,0 24,14', dx: 190, dy: 180, rotate: 150, delay: 0.04, scale: 0.9 },
  { id: 9, points: '0,2 20,6 8,20', dx: -115, dy: 360, rotate: -290, delay: 0.06, scale: 1.05 },
  { id: 10, points: '2,0 16,12 0,18', dx: 95, dy: 320, rotate: 215, delay: 0.03, scale: 0.75 },
];

const SPARKS = [
  { id: 1, angle: -155, dist: 120, color: '#ffd166' },
  { id: 2, angle: -120, dist: 145, color: '#ff4d2e' },
  { id: 3, angle: -85, dist: 110, color: '#5eead4' },
  { id: 4, angle: -40, dist: 135, color: '#ffd166' },
  { id: 5, angle: 15, dist: 125, color: '#ff4d2e' },
  { id: 6, angle: 65, dist: 140, color: '#5eead4' },
  { id: 7, angle: 115, dist: 130, color: '#ffd166' },
  { id: 8, angle: 155, dist: 150, color: '#ff4d2e' },
  { id: 9, angle: 195, dist: 115, color: '#ffffff' },
  { id: 10, angle: -15, dist: 105, color: '#ffffff' },
];

// Punto exacto del choque en la pantalla (esquina derecha, sin tapar el formulario)
const IMPACT_X = '80vw';
const IMPACT_Y = '34vh';

// Tiempo exacto (en segundos) en que la nave golpea la pantalla
const IMPACT_TIME_SEC = 1.65;

export const ShipCrashIntro: React.FC<ShipCrashIntroProps> = ({
  shipImageSrc,
  onImpact,
  replayKey,
  onReplay,
}) => {
  const [crashed, setCrashed] = useState(false);
  const [showFlash, setShowFlash] = useState(false);

  useEffect(() => {
    setCrashed(false);
    setShowFlash(false);

    const impactTimer = window.setTimeout(() => {
      setCrashed(true);
      setShowFlash(true);
      onImpact?.();
    }, IMPACT_TIME_SEC * 1000);

    const flashOffTimer = window.setTimeout(() => {
      setShowFlash(false);
    }, IMPACT_TIME_SEC * 1000 + 260);

    return () => {
      window.clearTimeout(impactTimer);
      window.clearTimeout(flashOffTimer);
    };
  }, [replayKey, onImpact]);

  return (
    <>
      {/* Capa de animación sobre la pantalla (sin bloquear clics en el login) */}
      <div
        key={replayKey}
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
        aria-hidden="true"
      >
        {/* Destello de impacto */}
        <AnimatePresence>
          {showFlash && (
            <motion.div
              initial={{ opacity: 0.85 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 80% 34%, rgba(255,255,255,0.92) 0%, rgba(94,234,212,0.45) 22%, rgba(255,77,46,0.22) 48%, transparent 72%)',
              }}
            />
          )}
        </AnimatePresence>

        {/* Grieta de cristal quebrado centrada exactamente en el punto de impacto */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{
            left: IMPACT_X,
            top: IMPACT_Y,
            width: '440px',
            height: '440px',
          }}
        >
          <AnimatePresence>
            {crashed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.55 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.14, ease: 'easeOut' }}
                className="relative w-full h-full"
              >
              {/* SVG de pantalla quebrada estilo telaraña comic */}
              <svg
                viewBox="-220 -220 440 440"
                className="w-full h-full drop-shadow-[2px_3px_0px_rgba(20,27,45,0.55)]"
              >
                {/* Halo de tensión del vidrio */}
                <circle
                  cx="0"
                  cy="0"
                  r="48"
                  fill="rgba(255, 255, 255, 0.25)"
                  stroke="#141b2d"
                  strokeWidth="2.4"
                />
                <circle
                  cx="0"
                  cy="0"
                  r="18"
                  fill="#141b2d"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                />

                {/* Grietas radiales principales (contorno comic oscuro + brillo blanco) */}
                <g stroke="#141b2d" strokeLinecap="round" fill="none">
                  <path d="M 0 0 L -38 -25 L -92 -42 L -165 -88 L -210 -102" strokeWidth="3.2" />
                  <path d="M 0 0 L -16 -46 L -48 -110 L -62 -190" strokeWidth="2.6" />
                  <path d="M 0 0 L 24 -36 L 78 -72 L 145 -130 L 195 -165" strokeWidth="3.2" />
                  <path d="M 0 0 L 45 -12 L 118 -24 L 205 -12" strokeWidth="2.6" />
                  <path d="M 0 0 L 40 28 L 96 58 L 160 118 L 210 142" strokeWidth="3" />
                  <path d="M 0 0 L 12 44 L 38 118 L 26 198" strokeWidth="2.5" />
                  <path d="M 0 0 L -28 38 L -78 96 L -145 152 L -190 198" strokeWidth="3.2" />
                  <path d="M 0 0 L -50 12 L -126 32 L -208 18" strokeWidth="2.6" />
                  <path d="M 0 0 L -68 -6 L -135 -18" strokeWidth="2" opacity="0.85" />
                  <path d="M 0 0 L 16 -64 L 32 -148" strokeWidth="2" opacity="0.85" />
                </g>

                {/* Anillos concéntricos fracturados (efecto parabrisas roto) */}
                <g stroke="#ffffff" strokeWidth="2" fill="none">
                  <path d="M -38 -25 L -16 -46 L 24 -36 L 45 -12 L 40 28 L 12 44 L -28 38 L -50 12 Z" />
                  <path d="M -92 -42 L -48 -110 L 16 -64 L 78 -72 L 118 -24 L 96 58 L 38 118 L -78 96 L -126 32 Z" opacity="0.85" />
                  <path d="M -165 -88 L -115 -140 M 78 -72 L 138 -78 M 96 58 L 135 28 M -78 96 L -34 148" opacity="0.7" />
                </g>

                {/* Reflejos brillantes de fragmentos de vidrio */}
                <polygon points="-38,-25 -16,-46 0,0" fill="rgba(255,255,255,0.16)" />
                <polygon points="24,-36 45,-12 0,0" fill="rgba(94,234,212,0.18)" />
                <polygon points="-28,38 -50,12 0,0" fill="rgba(255,255,255,0.12)" />
                <polygon points="40,28 12,44 0,0" fill="rgba(255,77,46,0.12)" />
              </svg>

              {/* Fragmentos de vidrio cayendo con gravedad */}
              {GLASS_SHARDS.map((shard) => (
                <motion.svg
                  key={shard.id}
                  viewBox="0 0 30 30"
                  className="absolute left-1/2 top-1/2 w-6 h-6"
                  initial={{ x: -12, y: -12, opacity: 1, rotate: 0, scale: shard.scale }}
                  animate={{
                    x: shard.dx,
                    y: shard.dy,
                    opacity: [1, 1, 0],
                    rotate: shard.rotate,
                  }}
                  transition={{
                    duration: 1.05,
                    delay: shard.delay,
                    ease: [0.22, 0.61, 0.36, 1],
                  }}
                >
                  <polygon
                    points={shard.points}
                    fill="rgba(207, 250, 254, 0.72)"
                    stroke="rgba(255, 255, 255, 0.95)"
                    strokeWidth="1.2"
                  />
                </motion.svg>
              ))}

              {/* Chispas del choque */}
              {SPARKS.map((spark) => {
                const rad = (spark.angle * Math.PI) / 180;
                const tx = Math.cos(rad) * spark.dist;
                const ty = Math.sin(rad) * spark.dist;
                return (
                  <motion.div
                    key={spark.id}
                    className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full"
                    style={{ backgroundColor: spark.color, boxShadow: `0 0 8px ${spark.color}` }}
                    initial={{ x: 0, y: 0, scale: 1.3, opacity: 1 }}
                    animate={{ x: tx, y: ty, scale: 0, opacity: 0 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                  />
                );
              })}

              {/* Humito caricaturesco saliendo después del choque */}
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={`smoke-${i}`}
                  className="absolute left-1/2 top-1/2 rounded-full bg-slate-300/20 blur-md"
                  style={{ width: 28 + i * 10, height: 28 + i * 10 }}
                  initial={{ x: -16, y: -10, opacity: 0, scale: 0.5 }}
                  animate={{
                    x: -16 + (i - 1) * 18,
                    y: -95 - i * 20,
                    opacity: [0, 0.45, 0],
                    scale: [0.5, 1.5, 2.2],
                  }}
                  transition={{
                    duration: 2.4,
                    delay: 0.25 + i * 0.7,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                />
              ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navecita con vuelo errático cuya punta roja impacta justo en (IMPACT_X, IMPACT_Y) */}
        <motion.div
          className="absolute left-0 top-0 w-0 h-0"
          initial={{
            x: '-12vw',
            y: '88vh',
            scale: 0.35,
            rotate: -28,
            opacity: 0,
          }}
          animate={{
            x: ['-12vw', '22vw', '60vw', '38vw', '62vw', IMPACT_X, '79.2vw', '79.6vw'],
            y: ['88vh', '54vh', '70vh', '26vh', '16vh', IMPACT_Y, '34.8vh', '35.2vh'],
            scale: [0.35, 0.58, 0.75, 0.88, 1.08, 1.32, 1.12, 1.08],
            rotate: [-28, 16, -38, 30, -14, 18, 28, 24],
            opacity: [0, 1, 1, 1, 1, 1, 1, 1],
          }}
          transition={{
            duration: 2.1,
            times: [0, 0.16, 0.34, 0.52, 0.68, 0.785, 0.88, 1],
            ease: ['easeOut', 'easeInOut', 'easeInOut', 'easeInOut', 'easeIn', 'easeOut', 'easeOut'],
          }}
        >
          {/* Anclamos el origen en la punta roja (~86% X, 40% Y) para que rote e impacte exactamente en el centro de la grieta */}
          <div className="relative w-36 sm:w-48 -translate-x-[86%] -translate-y-[40%]">
            {/* Estela de propulsión (solo mientras vuela antes de chocar) */}
            {!crashed && (
              <motion.div
                className="absolute right-[72%] top-1/2 -translate-y-1/2 w-24 h-5 rounded-full blur-md"
                style={{
                  background:
                    'linear-gradient(to left, rgba(255,209,102,0.9), rgba(255,77,46,0.65), rgba(46,230,197,0))',
                }}
                animate={{ scaleX: [0.85, 1.25, 0.9], opacity: [0.7, 1, 0.75] }}
                transition={{ duration: 0.18, repeat: Infinity }}
              />
            )}

            {/* Espacio de la nave: imagen personalizada o círculo placeholder */}
            {shipImageSrc ? (
              <img
                src={shipImageSrc}
                alt="Nave espacial"
                className="w-36 sm:w-48 h-auto object-contain select-none drop-shadow-[0_0_22px_rgba(46,230,197,0.55)]"
              />
            ) : (
              <div
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-dashed flex flex-col items-center justify-center backdrop-blur-sm transition-colors duration-150 ${
                  crashed
                    ? 'bg-[#ff4d2e]/25 border-[#ff4d2e] shadow-[0_0_28px_rgba(255,77,46,0.65)]'
                    : 'bg-[#2ee6c5]/20 border-[#5eead4] shadow-[0_0_24px_rgba(46,230,197,0.55)]'
                }`}
              >
                <span className="text-[10px] font-mono font-black tracking-widest text-white">
                  NAVE
                </span>
                <span className="text-[9px] font-mono text-[#ffd166]">
                  {crashed ? '¡CRASH!' : 'IMG AQUÍ'}
                </span>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Botón divertido estilo comic para repetir el choque */}
      <button
        type="button"
        onClick={onReplay}
        title="Repetir animación de la nave"
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#ffde00] hover:bg-[#ffe84d] border-[3px] border-[#141b2d] shadow-[3px_3px_0px_#141b2d] text-xs font-extrabold text-[#141b2d] transition-transform hover:-translate-y-0.5 cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        ¡Repetir choque!
      </button>
    </>
  );
};
