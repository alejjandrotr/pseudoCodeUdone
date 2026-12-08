import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, Rocket, User, Sparkles } from 'lucide-react';
import { getCurrentStudentV2, logoutStudentV2 } from '../services/authV2Service';
import type { StudentV2 } from '../data/studentsV2';

export const DashboardV2Placeholder: React.FC = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState<StudentV2 | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const session = await getCurrentStudentV2();
      if (!session) {
        navigate('/v2');
        return;
      }
      setStudent(session.student);
      setLoading(false);
    };
    load();
  }, [navigate]);

  const handleLogout = async () => {
    await logoutStudentV2();
    navigate('/v2');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05121a] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#2ee6c5]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05121a] text-slate-100 flex flex-col">
      <nav className="bg-[#091c27]/90 border-b border-[#2ee6c5]/25 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#2ee6c5]/15 border border-[#2ee6c5]/30">
              <User className="w-5 h-5 text-[#5eead4]" />
            </div>
            <div>
              <p className="font-bold text-white text-sm sm:text-base">
                {student?.nombres} {student?.apellidos}
              </p>
              <p className="text-xs font-mono text-[#5eead4]/80">
                C.I: {student?.cedula} • SECCIÓN {student?.seccion}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#ff4d2e]/15 hover:bg-[#ff4d2e]/25 border border-[#ff4d2e]/35 text-[#ff8973] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Salir
          </button>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg w-full rounded-3xl bg-[#091c27] border border-[#2ee6c5]/30 p-8 text-center shadow-2xl"
        >
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#2ee6c5]/15 border border-[#2ee6c5]/35 flex items-center justify-center">
            <Rocket className="w-7 h-7 text-[#2ee6c5]" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffd166]/10 border border-[#ffd166]/30 text-[#ffd166] text-xs font-mono mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            SESIÓN ACTIVA EN PLANET EXPRESS V2
          </div>
          <h1 className="text-2xl font-black text-white mb-2">
            ¡Bienvenido a bordo, {student?.nombres.split(' ')[0]}!
          </h1>
          <p className="text-sm text-slate-400">
            Tu acceso en <span className="text-[#5eead4] font-mono">/v2</span> funciona correctamente. En la siguiente historia construiremos aquí el panel de proyectos y el módulo de entregas.
          </p>
        </motion.div>
      </main>
    </div>
  );
};
