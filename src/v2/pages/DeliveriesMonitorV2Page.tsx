import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  RefreshCw,
  Search,
  CheckCircle2,
  Clock,
  FileCode2,
  FileText,
  BookOpenCheck,
  Users,
  MessageCircle,
  Mic,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { STUDENTS_V2 } from '../data/studentsV2';
import type { AuthorshipQAItem } from '../services/deliveryV2Service';
import '../styles/futurama.css';

interface DeliveryRow {
  id: number;
  project_id: number;
  group_id: number;
  submitted_by_cedula: string;
  folder_path: string;
  pseudo_url: string | null;
  code_url: string | null;
  analysis_url: string | null;
  defense_transcript: string | null;
  defense_duration_sec: number | null;
  authorship_qa: AuthorshipQAItem[] | null;
  status: string;
  created_at: string;
}

interface GroupMemberRow {
  group_id: number;
  student_cedula: string;
}

interface EnrichedDelivery extends DeliveryRow {
  memberCedulas: string[];
  isBypass: boolean;
}

const studentByCedula = new Map(STUDENTS_V2.map((s) => [s.cedula, s]));

function formatStudentLabel(cedula: string): string {
  const s = studentByCedula.get(cedula);
  if (!s) return cedula;
  return `${s.nombres} ${s.apellidos} (${s.cedula})`;
}

function formatDateVE(iso: string): string {
  try {
    return new Date(iso).toLocaleString('es-VE', {
      timeZone: 'America/Caracas',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  } catch {
    return iso;
  }
}

export const DeliveriesMonitorV2Page: React.FC = () => {
  const [deliveries, setDeliveries] = useState<EnrichedDelivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'bypass' | 'audio'>('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const fetchDeliveries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [delivRes, membersRes] = await Promise.all([
        supabase
          .from('v2_deliveries')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase.from('v2_group_members').select('group_id, student_cedula'),
      ]);

      if (delivRes.error) throw delivRes.error;
      if (membersRes.error) throw membersRes.error;

      const membersByGroup = new Map<number, string[]>();
      for (const row of (membersRes.data || []) as GroupMemberRow[]) {
        const list = membersByGroup.get(row.group_id) || [];
        list.push(row.student_cedula);
        membersByGroup.set(row.group_id, list);
      }

      const enriched: EnrichedDelivery[] = ((delivRes.data || []) as DeliveryRow[]).map((d) => {
        const memberCedulas = membersByGroup.get(d.group_id) || [d.submitted_by_cedula];
        const isBypass = Boolean(d.defense_transcript?.includes('[BYPASS AUTORIZADO'));
        return {
          ...d,
          memberCedulas,
          isBypass,
        };
      });

      setDeliveries(enriched);
      setLastUpdated(new Date());
    } catch (err: any) {
      setError(err?.message || 'No se pudieron consultar las entregas en Supabase.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeliveries();
  }, [fetchDeliveries]);

  const deliveredCedulasSet = useMemo(() => {
    const set = new Set<string>();
    for (const d of deliveries) {
      for (const c of d.memberCedulas) set.add(c);
    }
    return set;
  }, [deliveries]);

  const filteredDeliveries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deliveries.filter((d) => {
      if (filterMode === 'bypass' && !d.isBypass) return false;
      if (filterMode === 'audio' && d.isBypass) return false;
      if (!q) return true;
      const hay = [
        d.submitted_by_cedula,
        d.folder_path,
        ...d.memberCedulas.map((c) => formatStudentLabel(c)),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [deliveries, filterMode, search]);

  const bypassCount = useMemo(
    () => deliveries.filter((d) => d.isBypass).length,
    [deliveries]
  );

  return (
    <div className="futurama-root futurama-board-bg min-h-screen py-8 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="futurama-card overflow-hidden">
          <div className="bg-[#141b2d] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#141b2d]">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#ffde00] text-[#141b2d] text-[10px] font-black uppercase mb-1">
                Panel Privado • V2
              </span>
              <h1 className="futurama-display text-xl sm:text-2xl text-[#78d9b5]">
                Monitor de Entregas — Proyecto 1
              </h1>
              <p className="text-xs text-slate-300 font-semibold">
                {lastUpdated
                  ? `Última actualización: ${lastUpdated.toLocaleTimeString('es-VE')}`
                  : 'Cargando datos de Supabase...'}
              </p>
            </div>

            <button
              type="button"
              onClick={fetchDeliveries}
              disabled={loading}
              className="futurama-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#78d9b5] hover:bg-[#93e6c7] text-[#141b2d] text-xs font-black uppercase cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Actualizando...' : 'Actualizar'}
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-5 bg-[#fffdf5]">
            <div className="rounded-2xl bg-[#d8fbec] border-2 border-[#141b2d] p-4">
              <p className="text-[11px] font-black uppercase text-[#0d6e4c]">Entregas Recibidas</p>
              <p className="futurama-display text-3xl text-[#141b2d] mt-1">{deliveries.length}</p>
            </div>
            <div className="rounded-2xl bg-[#fff3b0] border-2 border-[#141b2d] p-4">
              <p className="text-[11px] font-black uppercase text-[#7c4a03]">Estudiantes Cubiertos</p>
              <p className="futurama-display text-3xl text-[#141b2d] mt-1">
                {deliveredCedulasSet.size}
              </p>
            </div>
            <div className="rounded-2xl bg-[#e6fafc] border-2 border-[#141b2d] p-4">
              <p className="text-[11px] font-black uppercase text-[#1b6b7a]">Con Bypass WhatsApp</p>
              <p className="futurama-display text-3xl text-[#141b2d] mt-1">{bypassCount}</p>
            </div>
          </div>
        </div>

        {/* Filtros y búsqueda */}
        <div className="futurama-card p-4 flex flex-wrap items-center gap-3 bg-white">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, apellido o cédula..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#141b2d] text-sm font-semibold text-[#141b2d] focus:outline-none focus:ring-2 focus:ring-[#78d9b5]"
            />
          </div>

          <div className="flex items-center gap-2">
            {(
              [
                { id: 'all', label: 'Todas' },
                { id: 'bypass', label: 'Bypass WhatsApp' },
                { id: 'audio', label: 'Con Audio' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`px-3 py-2 rounded-xl border-2 border-[#141b2d] text-xs font-black uppercase cursor-pointer transition-colors ${
                  filterMode === tab.id
                    ? 'bg-[#ffde00] text-[#141b2d]'
                    : 'bg-white text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-[#ffe0e0] border-[3px] border-[#141b2d] p-4 flex items-center gap-3 text-sm font-bold text-[#9b1c1c]">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Lista de entregas */}
        {!loading && filteredDeliveries.length === 0 ? (
          <div className="futurama-card p-8 text-center bg-white space-y-2">
            <Clock className="w-10 h-10 text-slate-400 mx-auto" />
            <p className="font-black text-[#141b2d]">No hay entregas que coincidan todavía.</p>
            <p className="text-xs font-semibold text-slate-500">
              Presiona «Actualizar» cuando los estudiantes avisen que enviaron.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDeliveries.map((d) => {
              const isExpanded = expandedId === d.id;
              return (
                <div key={d.id} className="futurama-card overflow-hidden bg-white">
                  <div className="p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-lg bg-[#141b2d] text-[#ffde00] text-xs futurama-mono font-bold">
                            Entrega #{d.id} • Grupo #{d.group_id}
                          </span>
                          {d.isBypass ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0f9d58] border-2 border-[#141b2d] text-white text-[10px] font-black uppercase">
                              <MessageCircle className="w-3 h-3" />
                              Bypass WhatsApp
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#9b5de5] border-2 border-[#141b2d] text-white text-[10px] font-black uppercase">
                              <Mic className="w-3 h-3" />
                              Audio ({d.defense_duration_sec || 0}s)
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#0f9d58]" />
                            {formatDateVE(d.created_at)}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-600">
                          Enviado por: <strong className="text-[#141b2d]">{formatStudentLabel(d.submitted_by_cedula)}</strong>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : d.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#fff3b0] border-2 border-[#141b2d] text-[#141b2d] text-xs font-black uppercase cursor-pointer"
                      >
                        {isExpanded ? 'Ocultar detalle' : 'Ver preguntas / defensa'}
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Integrantes */}
                    <div className="rounded-xl bg-[#f8fafc] border-2 border-[#141b2d]/15 p-3">
                      <p className="text-[11px] font-black uppercase text-slate-500 mb-1.5 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        Integrantes ({d.memberCedulas.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {d.memberCedulas.map((ced) => (
                          <span
                            key={ced}
                            className="px-2.5 py-1 rounded-lg bg-white border border-[#141b2d]/25 text-xs font-bold text-[#141b2d]"
                          >
                            {formatStudentLabel(ced)}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Archivos */}
                    <div className="flex flex-wrap gap-2">
                      {d.pseudo_url && (
                        <a
                          href={d.pseudo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#e6f8f3] border-2 border-[#141b2d] text-xs font-black text-[#141b2d] hover:bg-[#78d9b5]"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Pseudocódigo
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {d.code_url && (
                        <a
                          href={d.code_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fff3b0] border-2 border-[#141b2d] text-xs font-black text-[#141b2d] hover:bg-[#ffde00]"
                        >
                          <FileCode2 className="w-3.5 h-3.5" />
                          Código Fuente
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {d.analysis_url && (
                        <a
                          href={d.analysis_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f3ebff] border-2 border-[#141b2d] text-xs font-black text-[#141b2d] hover:bg-[#e0ccff]"
                        >
                          <BookOpenCheck className="w-3.5 h-3.5" />
                          Análisis
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    {/* Detalle expandible: defensa + 4 preguntas */}
                    {isExpanded && (
                      <div className="pt-3 border-t-2 border-dashed border-[#141b2d]/20 space-y-3 text-xs">
                        <div className="rounded-xl bg-[#f3ebff] border-2 border-[#141b2d] p-3">
                          <p className="font-black uppercase text-[#6d28d9] mb-1">Defensa Oral:</p>
                          <p className="font-semibold text-[#141b2d] whitespace-pre-wrap">
                            {d.defense_transcript || '(Sin transcripción)'}
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#e6fafc] border-2 border-[#141b2d] p-3 space-y-2">
                          <p className="font-black uppercase text-[#1b6b7a]">
                            Preguntas de Autoría ({d.authorship_qa?.length || 0}):
                          </p>
                          {(d.authorship_qa || []).map((qa, i) => (
                            <div
                              key={qa.question_id || i}
                              className="rounded-lg bg-white border border-[#141b2d]/20 p-2.5 space-y-1"
                            >
                              <p className="font-extrabold text-[#141b2d]">
                                P{i + 1}: {qa.question}
                              </p>
                              <p className="font-semibold text-slate-700">
                                {qa.transcript || '(Sin transcripción)'}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
