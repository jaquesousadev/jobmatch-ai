'use client';

import { useState, type SubmitEvent } from 'react';
import type { ATSAnalysisResult } from '@/types/resume';

export default function Home() {
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [sourcePlatform, setSourcePlatform] = useState('Gupy');
  const [jobUrl, setJobUrl] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [baseResumeText, setBaseResumeText] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ATSAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<'resume' | 'coverLetter' | 'suggestions'>('resume');
  const [copied, setCopied] = useState(false);

  async function handleAnalyze(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle,
          company,
          sourcePlatform,
          jobUrl,
          jobDescription,
          baseResumeText,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao analisar o currículo.');
      }

      setResult(data.analysis);
      setActiveTab('resume');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro inesperado.');
    } finally {
      setIsLoading(false);
    }
  }

  function handleCopy(text: string) {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
    if (score >= 60) return 'text-amber-400 border-amber-500/40 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/40 bg-rose-500/10';
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white shadow-lg shadow-indigo-500/20">
              JM
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">JobMatch AI</h1>
              <p className="text-xs text-slate-400">Otimizador de Currículos ATS com Gemini</p>
            </div>
          </div>
          <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            MVP v0.1 • Prisma 7 + PostgreSQL
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-8">
        {/* Formulário */}
        <form onSubmit={handleAnalyze} className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Coluna 1: Dados da Vaga */}
            <section className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
              <h2 className="mb-4 text-base font-semibold text-white">1. Dados da Vaga</h2>

              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Cargo / Título *
                    </label>
                    <input
                      type="text"
                      required
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="Ex: Dev Full-Stack Jr"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Empresa *
                    </label>
                    <input
                      type="text"
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Ex: Tech Innovate"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Plataforma
                    </label>
                    <select
                      value={sourcePlatform}
                      onChange={(e) => setSourcePlatform(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="Gupy">Gupy</option>
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="Inhire">Inhire</option>
                      <option value="Abler">Abler</option>
                      <option value="Outro">Outro</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Link da Vaga (opcional)
                    </label>
                    <input
                      type="url"
                      value={jobUrl}
                      onChange={(e) => setJobUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Descrição Completa da Vaga *
                  </label>
                  <textarea
                    required
                    rows={8}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Cole aqui os requisitos, responsabilidades e diferenciais da vaga..."
                    className="w-full resize-y rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </section>

            {/* Coluna 2: Currículo Base */}
            <section className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/50 p-6">
              <h2 className="mb-4 text-base font-semibold text-white">2. Seu Currículo Base</h2>
              <div className="flex flex-1 flex-col">
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Texto do Currículo *
                </label>
                <textarea
                  required
                  value={baseResumeText}
                  onChange={(e) => setBaseResumeText(e.target.value)}
                  placeholder="Cole aqui o texto do seu currículo atual (resumo, formação, experiências, projetos e tecnologias)..."
                  className="min-h-72.5 w-full flex-1 resize-y rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </section>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Analisando com Gemini...
                </>
              ) : (
                'Analisar e Adaptar Currículo'
              )}
            </button>
          </div>
        </form>

        {/* Resultados da Análise */}
        {result && (
          <section className="mt-10 space-y-6 border-t border-slate-800 pt-8">
            <div className="grid gap-6 md:grid-cols-3">
              {/* Match Score */}
              <div
                className={`flex flex-col items-center justify-center rounded-xl border p-6 text-center ${getScoreColor(
                  result.matchScore
                )}`}
              >
                <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
                  Compatibilidade ATS
                </span>
                <span className="mt-2 text-5xl font-bold">{result.matchScore}%</span>
              </div>

              {/* Palavras-chave */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 md:col-span-2">
                <div className="space-y-4">
                  <div>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                      Palavras-chave Encontradas ({result.matchedKeywords.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.matchedKeywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
                      Lacunas / Faltando ({result.missingKeywords.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.missingKeywords.length > 0 ? (
                        result.missingKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-300"
                          >
                            {kw}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">Nenhuma lacuna crítica detectada!</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Abas: Currículo / Carta / Sugestões */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/50">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 px-4 py-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('resume')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      activeTab === 'resume'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    Currículo Adaptado
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('coverLetter')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      activeTab === 'coverLetter'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    Carta de Apresentação
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('suggestions')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      activeTab === 'suggestions'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    Sugestões ({result.suggestions.length})
                  </button>
                </div>

                {activeTab !== 'suggestions' && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(activeTab === 'resume' ? result.adaptedContent : result.coverLetter)
                    }
                    className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
                  >
                    {copied ? 'Copiado!' : 'Copiar texto'}
                  </button>
                )}
              </div>

              <div className="p-6">
                {activeTab === 'resume' && (
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-200">
                    {result.adaptedContent}
                  </pre>
                )}

                {activeTab === 'coverLetter' && (
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-200">
                    {result.coverLetter}
                  </pre>
                )}

                {activeTab === 'suggestions' && (
                  <ul className="space-y-3 text-sm text-slate-200">
                    {result.suggestions.map((suggestion, index) => (
                      <li key={index} className="flex gap-3">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-300">
                          {index + 1}
                        </span>
                        <span>{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}