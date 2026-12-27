'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface ApplicationItem {
  id: string;
  status: string;
  updatedAt: string;
  job: {
    title: string;
    company: string;
    sourcePlatform: string | null;
  };
  adaptedResume: {
    matchScore: number;
  } | null;
}

export default function HistoricoPage() {
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      try {
        const response = await fetch('/api/applications');
        const data = await response.json();
        if (response.ok && Array.isArray(data.applications)) {
          setApplications(data.applications);
        }
      } catch (err) {
        console.error('Erro ao buscar histórico:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadHistory();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SAVED':
        return { label: 'Concluída', style: 'border-emerald-200 bg-emerald-50 text-emerald-700' };
      case 'REVIEW':
        return { label: 'Em revisão', style: 'border-amber-200 bg-amber-50 text-amber-700' };
      default:
        return { label: 'Pendente', style: 'border-slate-200 bg-slate-50 text-slate-600' };
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-8 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Histórico de análises
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Consulte candidaturas anteriores e retome seus documentos adaptados.
          </p>
        </div>

        <Link
          href="/"
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
        >
          + Nova análise
        </Link>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="px-6 py-4">Cargo</th>
                <th className="px-6 py-4">Empresa</th>
                <th className="px-6 py-4">Data da análise</th>
                <th className="px-6 py-4">Match Score</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-400">
                    Carregando análises...
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-500">
                    Nenhuma análise encontrada ainda. Clique em{' '}
                    <Link href="/" className="font-semibold text-blue-600 hover:underline">
                      Nova análise
                    </Link>{' '}
                    para começar.
                  </td>
                </tr>
              ) : (
                applications.map((item) => {
                  const score = item.adaptedResume?.matchScore ?? 0;
                  const badge = getStatusBadge(item.status);
                  return (
                    <tr key={item.id} className="transition hover:bg-slate-50/60">
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        <Link
                            href={`/historico/${item.id}`}
                            className="transition hover:text-blue-600 hover:underline"
                        >
                            {item.job.title}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{item.job.company}</td>
                      <td className="px-6 py-4 text-slate-500">{formatDate(item.updatedAt)}</td>
                      <td className="px-6 py-4 font-bold text-blue-600">{score}%</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block rounded-full border px-3 py-0.5 text-xs font-medium ${badge.style}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}