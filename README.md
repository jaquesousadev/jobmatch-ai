# 🎯 JobMatch AI — Otimizador de Currículos e Gestão de Candidaturas para TI

> **Status:** Em Desenvolvimento 🚀 | **Foco:** Portfólio de Engenharia de Computação & Dev Júnior / Estágio

O **JobMatch AI** é um MicroSaaS inteligente desenvolvido para ajudar profissionais e estudantes de tecnologia a adaptarem seus currículos com precisão cirúrgica para vagas específicas (LinkedIn, Gupy, etc.), aumentando a taxa de conversão em sistemas ATS (Applicant Tracking Systems).

---

## 🛠️ Stack Tecnológica & Infraestrutura (100% Free Tier)

| Tecnologia | Função / Camada | Provedor / Hospedagem | Nível de Serviço |
| :--- | :--- | :--- | :--- |
| **Next.js 14+ (App Router)** | Frontend & Backend (API Routes) | **Vercel** | Free Tier (Hobby) |
| **TypeScript** | Tipagem Estática e Robustez | — | — |
| **Tailwind CSS + shadcn/ui** | Interface & Design System | — | — |
| **PostgreSQL (Supabase)** | Banco de Dados Relacional | **Supabase** | Free Tier (500MB + Auth) |
| **Gemini Pro API (Google)** | Motor de IA & Análise ATS | **Google AI Studio** | Free Tier (API Key) |
| **Prisma ORM** / **Drizzle** | Modelagem & Acesso ao Banco | — | — |
| **Docker / Docker Compose** | Ambiente de Dev Local | Local | — |

---

## 🏗️ Funcionalidades Principais

1. **Upload & Extração de Currículo:** Envio de CV base em formato PDF/DOCX ou texto livre com extração via backend.
2. **Scraping / Input de Vaga:** Captura de descrição, requisitos e palavras-chave de vagas de TI.
3. **Análise ATS & Match Score:** IA avalia aderência do currículo atual em relação à vaga (0% a 100%).
4. **Adaptação Baseada no Método STAR:** Reescreve conquistas e experiências enfatizando palavras-chave críticas sem inventar dados.
5. **Painel de Candidaturas (Kanban / List):** Acompanhamento do status de cada candidatura (Pendente, Aplicado, Entrevista, Teste Técnico, Feedback).
6. **Exportação Otimizada:** Download em PDF formatado ou cópia rápida para plataformas de vaga.

---

## 📁 Arquitetura de Pastas

```text
├── .github/workflows/   # CI/CD (Verificação automática de código)
├── docs/                # Detalhamento de arquitetura e decisões de design
├── src/
│   ├── app/             # Rotas, Páginas e API Routes (Next.js App Router)
│   ├── components/      # Componentes UI modulares (shadcn)
│   ├── hooks/           # Hooks personalizados
│   ├── lib/             # Clientes e utilitários (gemini, supabase, prisma)
│   └── types/           # Tipagens globais TypeScript
├── .env.example         # Exemplo de variáveis de ambiente
└── README.md            # Documentação principal do projeto