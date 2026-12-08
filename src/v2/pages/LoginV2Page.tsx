import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  KeyRound,
  UserCheck,
  Rocket,
  ShieldAlert,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowLeft,
  IdCard,
  Zap,
} from 'lucide-react';
import { findStudentV2ByCedula } from '../data/studentsV2';
import { loginStudentV2, registerStudentV2 } from '../services/authV2Service';
import { ShipCrashIntro } from '../components/ShipCrashIntro';
import '../styles/futurama.css';

type AuthMode = 'login' | 'register';

/** Silueta caricaturesca del horizonte de Nueva Nueva York + tubo neumático */
const NewNewYorkSkyline: React.FC = () => (
  <svg
    viewBox="0 0 1440 220"
    preserveAspectRatio="none"
    className="pointer-events-none fixed bottom-0 left-0 right-0 w-full h-36 sm:h-48 z-0"
    aria-hidden="true"
  >
    {/* Nubes retro */}
    <g fill="#ffffff" opacity="0.55">
      <ellipse cx="180" cy="48" rx="70" ry="18" />
      <ellipse cx="220" cy="38" rx="45" ry="18" />
      <ellipse cx="1180" cy="54" rx="85" ry="20" />
      <ellipse cx="1230" cy="42" rx="50" ry="18" />
    </g>

    {/* Edificios retro-futuristas de fondo */}
    <g fill="#1b6b7a" stroke="#141b2d" strokeWidth="3">
      {/* Torre izquierda */}
      <rect x="40" y="95" width="75" height="125" rx="8" />
      <ellipse cx="77" cy="95" rx="38" ry="22" fill="#2c8c99" />
      <line x1="77" y1="73" x2="77" y2="42" strokeWidth="4" />
      <circle cx="77" cy="38" r="7" fill="#ffde00" />

      {/* Edificio Planet Express style */}
      <path d="M 160 220 L 160 118 Q 225 65 290 118 L 290 220 Z" fill="#e5383b" />
      <rect x="195" y="145" width="60" height="75" fill="#78d9b5" />
      <circle cx="225" cy="116" r="14" fill="#ffde00" />

      {/* Rascacielos curvos derecha */}
      <rect x="1110" y="88" width="68" height="132" rx="14" fill="#8a3ffc" />
      <circle cx="1144" cy="88" r="24" fill="#a9bacb" />
      <rect x="1205" y="65" width="84" height="155" rx="10" fill="#247a89" />
      <rect x="1225" y="90" width="16" height="18" fill="#ffde00" />
      <rect x="1253" y="90" width="16" height="18" fill="#ffde00" />
      <rect x="1225" y="122" width="16" height="18" fill="#78d9b5" />
      <rect x="1253" y="122" width="16" height="18" fill="#ffde00" />

      {/* Torre extrema derecha */}
      <rect x="1320" y="110" width="90" height="110" rx="12" fill="#f15a24" />
      <ellipse cx="1365" cy="110" rx="45" ry="18" fill="#ffde00" />
    </g>

    {/* Tubo neumático transparente cruzando la ciudad */}
    <path
      d="M -20 170 Q 360 115 720 165 T 1460 140"
      fill="none"
      stroke="#141b2d"
      strokeWidth="22"
    />
    <path
      d="M -20 170 Q 360 115 720 165 T 1460 140"
      fill="none"
      stroke="#a8f3eb"
      strokeWidth="15"
      opacity="0.88"
    />
    <path
      d="M -20 166 Q 360 111 720 161 T 1460 136"
      fill="none"
      stroke="#ffffff"
      strokeWidth="3.5"
      opacity="0.85"
    />
  </svg>
);

export const LoginV2Page: React.FC = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>('login');
  const [cedula, setCedula] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [alreadyRegisteredHint, setAlreadyRegisteredHint] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [isShaking, setIsShaking] = useState(false);

  const handleImpact = useCallback(() => {
    setIsShaking(true);
    window.setTimeout(() => setIsShaking(false), 500);
  }, []);

  const handleReplay = useCallback(() => {
    setIsShaking(false);
    setReplayKey((prev) => prev + 1);
  }, []);

  const cleanCedula = cedula.replace(/\D/g, '');

  const matchedStudent = useMemo(() => {
    if (cleanCedula.length < 7) return null;
    return findStudentV2ByCedula(cleanCedula) || null;
  }, [cleanCedula]);

  const cedulaCheckedAndNotFound = cleanCedula.length >= 7 && !matchedStudent;

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setError(null);
    setAlreadyRegisteredHint(false);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAlreadyRegisteredHint(false);

    if (!cleanCedula) {
      setError('Por favor ingresa tu número de cédula (solo dígitos).');
      return;
    }

    if (mode === 'register') {
      if (password.length < 6) {
        setError('Tu contraseña debe tener al menos 6 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Las contraseñas no coinciden. Verifica ambos campos.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await loginStudentV2(cleanCedula, password);
      } else {
        await registerStudentV2(cleanCedula, password);
      }
      navigate('/v2/dashboard');
    } catch (err: any) {
      if (err?.message === 'ALREADY_REGISTERED') {
        setAlreadyRegisteredHint(true);
        setError('Esta cédula ya tiene cuenta registrada. Inicia sesión con tu contraseña.');
      } else {
        setError(err?.message || 'Ocurrió un error inesperado en la terminal.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      animate={
        isShaking
          ? {
              x: [0, -14, 12, -9, 7, -4, 2, 0],
              y: [0, 10, -8, 6, -5, 3, -1, 0],
              rotate: [0, -0.8, 0.7, -0.5, 0.3, 0],
            }
          : { x: 0, y: 0, rotate: 0 }
      }
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="futurama-root futurama-sky-bg min-h-screen relative overflow-hidden flex flex-col items-center justify-center p-4 pb-16"
    >
      {/* Horizonte caricaturesco de Nueva Nueva York */}
      <NewNewYorkSkyline />

      {/* Animación de la nave chocando contra la pantalla */}
      <ShipCrashIntro
        shipImageSrc="/v2/nave-udone.png"
        onImpact={handleImpact}
        replayKey={replayKey}
        onReplay={handleReplay}
      />

      {/* Encabezado estilo título de la serie */}
      <div className="relative z-10 text-center mb-5">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#ffde00] border-[3px] border-[#141b2d] shadow-[3px_3px_0px_#141b2d] text-[#141b2d] text-xs font-extrabold tracking-wide uppercase -rotate-2 mb-3">
          <Zap className="w-3.5 h-3.5 fill-[#e5383b] text-[#141b2d]" />
          ¡Buenas noticias, todos! • Sección 501
        </div>
        <h1 className="futurama-logo-text text-4xl sm:text-5xl leading-none tracking-wider">
          UDONE 3000
        </h1>
        <p className="mt-2 inline-block px-3 py-0.5 rounded-lg bg-[#141b2d] text-[#78d9b5] text-xs futurama-mono font-bold uppercase tracking-widest">
          Planet Express • Portal de Entregas V2
        </p>
      </div>

      {/* Tarjeta principal estilo cartoon cel-shaded */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="relative z-10 w-full max-w-md futurama-card overflow-hidden"
      >
        {/* Franja superior roja y verde menta estilo nave Planet Express */}
        <div className="bg-[#e5383b] border-b-[3px] border-[#141b2d] px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#ffde00] border-2 border-[#141b2d]" />
            <span className="w-3 h-3 rounded-full bg-[#78d9b5] border-2 border-[#141b2d]" />
            <span className="w-3 h-3 rounded-full bg-[#ffffff] border-2 border-[#141b2d]" />
          </div>
          <span className="futurama-mono text-[11px] font-bold text-white tracking-widest uppercase">
            CREDENCIAL DE TRIPULANTE
          </span>
        </div>

        <div className="p-6 sm:p-7">
          {/* Pestañas divertidas Iniciar Sesión / Registrarse */}
          <div className="grid grid-cols-2 gap-2.5 mb-6">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`futurama-btn py-2.5 rounded-xl text-sm font-extrabold uppercase tracking-wide cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#78d9b5] text-[#141b2d]'
                  : 'bg-[#e8f0f2] text-slate-600 hover:bg-[#dce8eb]'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`futurama-btn py-2.5 rounded-xl text-sm font-extrabold uppercase tracking-wide cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#ffde00] text-[#141b2d]'
                  : 'bg-[#e8f0f2] text-slate-600 hover:bg-[#dce8eb]'
              }`}
            >
              Registrarse
            </button>
          </div>

          {/* Errores */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="error-box"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mb-5 p-3.5 rounded-xl bg-[#ffe0e0] border-[3px] border-[#141b2d] shadow-[3px_3px_0px_#141b2d] text-[#9b1c1c] text-xs sm:text-sm font-semibold flex flex-col gap-2"
              >
                <div className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#e5383b] shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                {alreadyRegisteredHint && (
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="self-start ml-6 text-xs font-extrabold text-[#141b2d] underline cursor-pointer"
                  >
                    Ir a Iniciar Sesión →
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Cédula */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#141b2d] mb-1.5">
                Cédula de Identidad
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <IdCard className="h-5 w-5 text-[#141b2d]" />
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={cedula}
                  onChange={(e) => {
                    setCedula(e.target.value.replace(/[^\d.-]/g, ''));
                    if (error) setError(null);
                  }}
                  placeholder="Ej. 33492803"
                  className="w-full bg-white border-[3px] border-[#141b2d] focus:bg-[#f0fdf9] text-[#141b2d] futurama-mono font-bold rounded-xl pl-11 pr-4 py-3 text-sm outline-none transition-colors placeholder:text-slate-400"
                  required
                />
              </div>

              {/* Verificación instantánea de tripulante */}
              <AnimatePresence>
                {matchedStudent && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2.5 p-2.5 rounded-xl bg-[#d8fbec] border-[2.5px] border-[#141b2d] flex items-center gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-[#0f9d58] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] futurama-mono font-bold uppercase text-[#0d6e4c]">
                          Tripulante autorizado • Secc. {matchedStudent.seccion}
                        </p>
                        <p className="text-xs font-extrabold text-[#141b2d] truncate">
                          {matchedStudent.nombres} {matchedStudent.apellidos}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {cedulaCheckedAndNotFound && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2.5 p-2.5 rounded-xl bg-[#fff3c4] border-[2.5px] border-[#141b2d] flex items-center gap-2 text-[#7c4a03]">
                      <ShieldAlert className="w-4 h-4 shrink-0 text-[#e5383b]" />
                      <p className="text-xs font-bold">
                        Cédula no encontrada en la lista de la Sección 501.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Contraseña */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#141b2d] mb-1.5">
                {mode === 'register' ? 'Crea tu Contraseña' : 'Contraseña'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <KeyRound className="h-5 w-5 text-[#141b2d]" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Mínimo 6 caracteres' : 'Ingresa tu contraseña'}
                  minLength={6}
                  className="w-full bg-white border-[3px] border-[#141b2d] focus:bg-[#f0fdf9] text-[#141b2d] font-semibold rounded-xl pl-11 pr-11 py-3 text-sm outline-none transition-colors placeholder:text-slate-400"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-600 hover:text-[#141b2d] cursor-pointer"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirmar contraseña en modo Registro */}
            <AnimatePresence>
              {mode === 'register' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-1">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#141b2d] mb-1.5">
                      Confirmar Contraseña
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <UserCheck className="h-5 w-5 text-[#141b2d]" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repite tu contraseña"
                        minLength={6}
                        className="w-full bg-white border-[3px] border-[#141b2d] focus:bg-[#f0fdf9] text-[#141b2d] font-semibold rounded-xl pl-11 pr-4 py-3 text-sm outline-none transition-colors placeholder:text-slate-400"
                        required
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Botón principal */}
            <button
              type="submit"
              disabled={loading || cedulaCheckedAndNotFound}
              className={`futurama-btn w-full mt-2 py-3.5 px-4 rounded-xl font-black text-sm tracking-wide uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                mode === 'register'
                  ? 'bg-[#ffde00] hover:bg-[#ffe84d] text-[#141b2d]'
                  : 'bg-[#f15a24] hover:bg-[#ff6d38] text-white'
              }`}
            >
              <Rocket className="w-4 h-4" />
              {loading
                ? 'Conectando con la nave...'
                : mode === 'register'
                ? 'Activar Cuenta y Abordar'
                : '¡Despegar al Portal!'}
            </button>
          </form>

          {/* Acceso temporal sin login */}
          <div className="mt-5 pt-4 border-t-2 border-dashed border-[#141b2d]/20">
            <button
              type="button"
              onClick={() => navigate('/v2/dashboard')}
              className="futurama-btn w-full py-2.5 px-4 rounded-xl bg-[#9b5de5] hover:bg-[#ab72ee] text-white text-xs font-extrabold tracking-wide uppercase cursor-pointer"
            >
              Entrar al Dashboard sin login (Vista previa) →
            </button>
          </div>
        </div>
      </motion.div>

      {/* Volver a V1 */}
      <div className="relative z-10 mt-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fffdf5]/90 border-2 border-[#141b2d] text-xs font-bold text-[#141b2d] hover:bg-[#ffde00] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver a V1
        </Link>
      </div>
    </motion.div>
  );
};
