'use client';

import ReactMarkdown from 'react-markdown';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface ApplicationDetail {
  id: string;
  status: string;
  updatedAt: string;
  job: {
    title: string;
    company: string;
    sourcePlatform: string | null;
    url: string | null;
  };
  adaptedResume: {
    matchScore: number;
    matchedKeywords: string[];
    missingKeywords: string[];
    adaptedContent: string;
    coverLetter: string;
    suggestions: string[];
  } | null;
}

export default function HistoricoDetalhePage() {
  const params = useParams<{ id: string }>();
  const [application, setApplication] = useState<ApplicationDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'resume' | 'coverLetter' | 'suggestions'>('resume');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadDetail() {
      try {
        const response = await fetch(`/api/applications/${params.id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Erro ao carregar análise.');
        }

        setApplication(data.application);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro inesperado.');
      } finally {
        setIsLoading(false);
      }
    }

    if (params?.id) {
      loadDetail();
    }
  }, [params?.id]);

  function handleCopy(text: string) {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleExportTxt(content: string, filename: string) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (isLoading) {
    return (
      <main className="mx-auto max-w-5xl px-8 py-10">
        <p className="text-sm text-slate-500">Carregando detalhes da análise...</p>
      </main>
    );
  }

  if (error || !application || !application.adaptedResume) {
    return (
      <main className="mx-auto max-w-5xl px-8 py-10">
        <Link
          href="/historico"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          ← Voltar para Histórico
        </Link>
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error || 'Análise não encontrada.'}
        </div>
      </main>
    );
  }

  const { job, adaptedResume: result } = application;
  const totalSkills = result.matchedKeywords.length + result.missingKeywords.length;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (result.matchScore / 100) * circumference;
  const formattedDate = new Date(application.updatedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <main className="mx-auto max-w-5xl px-8 py-8">
      <Link
        href="/historico"
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
      >
        ← Voltar para Histórico
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{job.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {job.company} • Origem: {job.sourcePlatform || 'Não informada'} • Analisado em {formattedDate}
          </p>
        </div>

        <Link
          href="/"
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          + Nova análise
        </Link>
      </div>

      {/* Card de Match Score Circular */}
      <section className="mb-6 flex flex-col items-center gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row">
        <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
          <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="10" />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="#2563EB"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-2xl font-bold text-slate-900">{result.matchScore}%</span>
            <span className="text-[10px] font-medium text-slate-500">Match Score</span>
          </div>
        </div>

        <div>
          <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
            {result.matchScore >= 80
              ? 'Alta compatibilidade ATS'
              : result.matchScore >= 60
              ? 'Compatibilidade intermediária'
              : 'Requer ajustes estratégicos'}
          </span>
          <h2 className="mt-2 text-lg font-bold text-slate-900">
            Seu perfil atende {result.matchedKeywords.length} das {totalSkills} competências principais da vaga
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            Utilize a versão adaptada abaixo para destacar seus projetos e tecnologias alinhados à descrição de {job.company}.
          </p>
        </div>
      </section>

      {/* Grid de Competências */}
      <div className="mb-6 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Competências identificadas</h3>
            <span className="text-xs font-semibold text-emerald-600">
              {result.matchedKeywords.length} itens
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {result.matchedKeywords.map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
              >
                ✓ {kw}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Competências que precisam ser desenvolvidas
            </h3>
            <span className="text-xs font-semibold text-amber-600">
              {result.missingKeywords.length} itens
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {result.missingKeywords.length > 0 ? (
              result.missingKeywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700"
                >
                  ▲ {kw}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500">Nenhuma lacuna crítica detectada!</span>
            )}
          </div>
        </div>
      </div>

      {/* Abas de Conteúdo */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('resume')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === 'resume'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Currículo adaptado
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('coverLetter')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === 'coverLetter'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Carta de apresentação
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('suggestions')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === 'suggestions'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sugestões de melhoria
            </button>
          </div>

          {activeTab !== 'suggestions' && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(activeTab === 'resume' ? result.adaptedContent : result.coverLetter)
                }
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                {copied ? 'Copiado!' : 'Copiar'}
              </button>
              <button
                type="button"
                onClick={() =>
                  handleExportTxt(
                    activeTab === 'resume' ? result.adaptedContent : result.coverLetter,
                    activeTab === 'resume' ? 'curriculo-adaptado.txt' : 'carta-apresentacao.txt'
                  )
                }
                className="rounded-xl bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
              >
                Exportar
              </button>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-6">
         {activeTab === 'resume' && (
            <div className="space-y-3 text-sm leading-relaxed text-slate-800 [&_h1]:text-xl [&_h1]:font-bold [&_h1]:text-slate-900 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-slate-900 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:my-1 [&_strong]:font-semibold">
                <ReactMarkdown>{result.adaptedContent}</ReactMarkdown>
            </div>
         )}

          {activeTab === 'coverLetter' && (
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">
              {result.coverLetter}
            </pre>
          )}

         {activeTab === 'suggestions' && (
            <ul className="space-y-3 text-sm text-slate-700">
                {result.suggestions && result.suggestions.length > 0 ? (
                    result.suggestions.map((suggestion, index) => (
                        <li key={index} className="flex gap-3">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                            {index + 1}
                        </span>
                        <span>{suggestion}</span>
                        </li>
                    ))
                    ) : (
                    <li className="text-slate-500">
                        Nenhuma sugestão de melhoria registrada para esta análise.
                    </li>
                    )}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}