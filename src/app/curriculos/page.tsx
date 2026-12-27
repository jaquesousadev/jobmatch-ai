'use client';

import { useEffect, useState } from 'react';

interface BaseResumeItem {
  id: string;
  title: string;
  rawContent: string;
  createdAt: string;
}

export default function CurriculosPage() {
  const [resumes, setResumes] = useState<BaseResumeItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [rawContent, setRawContent] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function loadResumes() {
    try {
      const response = await fetch('/api/resumes');
      const data = await response.json();
      if (response.ok && Array.isArray(data.resumes)) {
        setResumes(data.resumes);
      }
    } catch (err) {
      console.error('Erro ao buscar currículos:', err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadResumes();
  }, []);

  function openNewForm() {
    setEditingId(null);
    setTitle('');
    setRawContent('');
    setError(null);
    setShowForm(true);
  }

  function openEditForm(resume: BaseResumeItem) {
    setEditingId(resume.id);
    setTitle(resume.title);
    setRawContent(resume.rawContent);
    setError(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setTitle('');
    setRawContent('');
    setError(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const url = editingId ? `/api/resumes/${editingId}` : '/api/resumes';
      const method = editingId ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, rawContent }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao salvar currículo.');
      }

      closeForm();
      await loadResumes();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro inesperado.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(resume: BaseResumeItem) {
    const confirmed = window.confirm(
      `Tem certeza que deseja excluir o currículo "${resume.title}"?`
    );
    if (!confirmed) return;

    setDeletingId(resume.id);
    try {
      const response = await fetch(`/api/resumes/${resume.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Erro ao excluir currículo.');
      }

      if (editingId === resume.id) {
        closeForm();
      }
      await loadResumes();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao excluir currículo.');
    } finally {
      setDeletingId(null);
    }
  }

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

  return (
    <main className="mx-auto max-w-5xl px-8 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Meus currículos
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Gerencie suas versões base para agilizar novas análises de vagas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (showForm ? closeForm() : openNewForm())}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
        >
          {showForm ? 'Cancelar' : '+ Novo currículo base'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="mb-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-base font-semibold text-slate-900">
            {editingId ? 'Editar currículo base' : 'Cadastrar currículo base'}
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Título da versão *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Currículo Full-Stack Jr (Next.js / TypeScript)"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Texto do currículo *
            </label>
            <textarea
              required
              rows={8}
              value={rawContent}
              onChange={(e) => setRawContent(e.target.value)}
              placeholder="Cole aqui o texto completo do seu currículo base..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {isSaving
                ? 'Salvando...'
                : editingId
                ? 'Salvar alterações'
                : 'Salvar currículo'}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="text-sm text-slate-500">Carregando currículos...</p>
      ) : resumes.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-sm text-slate-500">
            Você ainda não cadastrou nenhum currículo base. Clique em{' '}
            <button
              type="button"
              onClick={openNewForm}
              className="font-semibold text-blue-600 hover:underline"
            >
              + Novo currículo base
            </button>{' '}
            para adicionar o primeiro.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {resumes.map((resume) => (
            <article
              key={resume.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-900">
                    {resume.title}
                  </h3>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                    {formatDate(resume.createdAt)}
                  </span>
                </div>
                <p className="mt-3 line-clamp-4 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                  {resume.rawContent}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-400">
                  {resume.rawContent.length} caracteres
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditForm(resume)}
                    className="rounded-lg border border-slate-200 px-3 py-1 font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === resume.id}
                    onClick={() => handleDelete(resume)}
                    className="rounded-lg border border-rose-200 px-3 py-1 font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                  >
                    {deletingId === resume.id ? 'Excluindo...' : 'Excluir'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}