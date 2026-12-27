'use client';

import ReactMarkdown from 'react-markdown';
import { useEffect, useState } from 'react';
import type { ATSAnalysisResult } from '@/types/resume';

export default function Home() {
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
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

  const [savedResumes, setSavedResumes] = useState<
    { id: string; title: string; rawContent: string }[]
  >([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');

  useEffect(() => {
    async function loadSavedResumes() {
      try {
        const response = await fetch('/api/resumes');
        const data = await response.json();
        if (response.ok && Array.isArray(data.resumes)) {
          setSavedResumes(data.resumes);
        }
      } catch (err) {
        console.error('Erro ao carregar currículos salvos:', err);
      }
    }

    loadSavedResumes();
  }, []);
  

  function handleSelectResume(id: string) {
    setSelectedResumeId(id);
    const found = savedResumes.find((r) => r.id === id);
    if (found) {
      setBaseResumeText(found.rawContent); // se o seu state tiver outro nome, ajuste aqui
    }
  }

  async function handlePdfUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPdf(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/parse-pdf', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao ler o PDF.');
      }

      setSelectedResumeId('');
      setBaseResumeText(data.text);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao processar PDF.');
    } finally {
      setIsUploadingPdf(false);
      e.target.value = '';
    }
  }
  

  async function handleAnalyze(e: React.FormEvent) {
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

  function handleExportTxt(content: string, filename: string) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Tela 3: Resultado da Análise
  if (result) {
    const totalSkills = result.matchedKeywords.length + result.missingKeywords.length;
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (result.matchScore / 100) * circumference;

    return (
      <main className="mx-auto max-w-5xl px-8 py-8">
        {/* Topo */}
        <button
          type="button"
          onClick={() => setResult(null)}
          className="mb-3 flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
        >
          ← Voltar para Nova análise
        </button>

        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{jobTitle}</h1>
            <p className="mt-1 text-sm text-slate-500">
              {company} • Origem: {sourcePlatform} • Analisado agora
            </p>
          </div>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            Ajustar entrada
          </button>
        </div>

        {/* Card de Match Score Circular */}
        <section className="mb-6 flex flex-col items-center gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row">
          <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
            <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="10"
              />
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
              Utilize a versão adaptada abaixo para destacar seus projetos e tecnologias alinhados à descrição de {company}.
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
                {result.suggestions.map((suggestion, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                      {index + 1}
                    </span>
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    );
  }

  // Tela 1: Nova Análise
  return (
    <main className="mx-auto max-w-5xl px-8 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Vamos encontrar seu próximo match.
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Compare seu currículo com uma oportunidade e descubra como aumentar sua compatibilidade.
        </p>
      </header>

      <form onSubmit={handleAnalyze} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Card 1: Dados da vaga */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Dados da vaga</h2>
                <p className="text-xs text-slate-500">Informações da oportunidade desejada</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Cargo desejado *
                </label>
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Ex: Desenvolvedor Full-Stack Jr"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Nome da empresa *
                  </label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Ex: Mercado Livre"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Plataforma de origem
                  </label>
                  <select
                    value={sourcePlatform}
                    onChange={(e) => setSourcePlatform(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="Gupy">Gupy</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Inhire">Inhire</option>
                    <option value="Abler">Abler</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Link da oportunidade
                </label>
                <input
                  type="url"
                  value={jobUrl}
                  onChange={(e) => setJobUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Descrição completa da vaga *
                </label>
                <textarea
                  required
                  rows={7}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Cole aqui os requisitos, responsabilidades e diferenciais da vaga..."
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          </section>

          {/* Card 2: Seu currículo */}
          <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Seu currículo</h2>
                <p className="text-xs text-slate-500">Base para análise e adaptação com IA</p>
              </div>
             <label className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50">
                {isUploadingPdf ? 'Lendo PDF...' : '↑ Upload PDF'}
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handlePdfUpload}
                  disabled={isUploadingPdf}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex flex-1 flex-col">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Texto do currículo *
              </label>
              {savedResumes.length > 0 && (
                <div className="mb-3">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Carregar currículo salvo
                  </label>
                  <select
                    value={selectedResumeId}
                    onChange={(e) => handleSelectResume(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="">— Selecione um currículo base ou cole abaixo —</option>
                    {savedResumes.map((resume) => (
                      <option key={resume.id} value={resume.id}>
                        {resume.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <textarea
                required
                value={baseResumeText}
                onChange={(e) => setBaseResumeText(e.target.value)}
                placeholder="Cole aqui o texto do seu currículo atual (resumo, formação, experiências, projetos e tecnologias)..."
                className="min-h-75 w-full flex-1 resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className={baseResumeText.length >= 50 ? 'text-emerald-600 font-medium' : 'text-slate-400'}>
                  {baseResumeText.length >= 50 ? '● Conteúdo inserido' : '○ Mínimo de 50 caracteres'}
                </span>
                <span className="text-slate-400">{baseResumeText.length} caracteres</span>
              </div>
            </div>
          </section>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            A análise leva cerca de 3 segundos e gera currículo adaptado, carta e sugestões.
          </p>
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Analisando com Gemini...
              </>
            ) : (
              '✦ Analisar e adaptar currículo'
            )}
          </button>
        </div>
      </form>
    </main>
  );
}