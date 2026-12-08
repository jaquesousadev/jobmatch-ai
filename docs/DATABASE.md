# 🗄️ Modelagem de Dados — JobMatch AI

Este documento descreve a estrutura relacional do banco de dados **PostgreSQL** utilizado pelo JobMatch AI (hospedado localmente via Docker em desenvolvimento e no Supabase em produção).

---

## 📊 Diagrama Entidade-Relacionamento (ERD)

```mermaid
erDiagram
    USERS ||--o{ BASE_RESUMES : possui
    USERS ||--o{ JOBS : cadastra
    USERS ||--o{ APPLICATIONS : gerencia
    BASE_RESUMES ||--o{ ADAPTED_RESUMES : origina
    JOBS ||--o{ ADAPTED_RESUMES : referencia
    ADAPTED_RESUMES ||--o| APPLICATIONS : compoe

    USERS {
        uuid id PK
        string email UK
        string full_name
        string target_role
        timestamp created_at
        timestamp updated_at
    }

    BASE_RESUMES {
        uuid id PK
        uuid user_id FK
        string title
        text raw_content
        jsonb parsed_skills
        boolean is_default
        timestamp created_at
    }

    JOBS {
        uuid id PK
        uuid user_id FK
        string title
        string company
        string source_platform
        string job_url
        text description
        jsonb extracted_keywords
        timestamp created_at
    }

    ADAPTED_RESUMES {
        uuid id PK
        uuid base_resume_id FK
        uuid job_id FK
        text adapted_content
        text cover_letter
        int match_score
        jsonb matched_keywords
        jsonb missing_keywords
        timestamp created_at
    }

    APPLICATIONS {
        uuid id PK
        uuid user_id FK
        uuid job_id FK
        uuid adapted_resume_id FK
        string status
        text notes
        timestamp applied_at
        timestamp updated_at
    }