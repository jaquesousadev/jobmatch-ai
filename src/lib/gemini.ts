import { GoogleGenAI, Type, Schema } from '@google/genai';
import type { AnalyzeJobRequest, ATSAnalysisResult } from '@/types/resume';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    matchScore: {
      type: Type.INTEGER,
      description: 'Pontuação de 0 a 100 indicando a aderência do currículo à vaga.',
    },
    matchedKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Palavras-chave técnicas e competências exigidas na vaga que já constam no currículo.',
    },
    missingKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Palavras-chave ou requisitos importantes da vaga que estão ausentes ou pouco claros no currículo.',
    },
    adaptedContent: {
      type: Type.STRING,
      description: 'Currículo completo reescrito em Markdown, otimizado para filtros ATS e aplicando o método STAR sem inventar experiências.',
    },
    coverLetter: {
      type: Type.STRING,
      description: 'Mensagem de apresentação curta (3 parágrafos) para enviar ao recrutador no LinkedIn ou Gupy.',
    },
    suggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Lista de 3 a 5 recomendações práticas de melhoria para o candidato.',
    },
  },
  required: [
    'matchScore',
    'matchedKeywords',
    'missingKeywords',
    'adaptedContent',
    'coverLetter',
    'suggestions',
  ],
};

export async function analyzeAndAdaptResume(
  data: AnalyzeJobRequest
): Promise<ATSAnalysisResult> {
  const prompt = `
Você é um Especialista Sênior em Recrutamento Técnico (Tech Recruiter) e otimização de currículos para sistemas ATS (como Gupy, Greenhouse e LinkedIn).

Sua tarefa é analisar o currículo base do candidato em relação à vaga informada e gerar uma versão estrategicamente adaptada.

REGRAS ESTRITAS:
1. NUNCA invente experiências, empresas, cargos ou tecnologias que o candidato não possui no currículo base.
2. Reescreva as descrições de projetos, formação acadêmica e experiências aplicando o método STAR (Situação, Tarefa, Ação, Resultado) e destacando as palavras-chave da vaga que o candidato realmente domina.
3. Se o candidato for estudante de graduação (ex: Engenharia da Computação) buscando estágio ou vaga júnior, valorize projetos práticos, stack técnica, repositórios e entregas reais.
4. Responda inteiramente em Português do Brasil (PT-BR).

DADOS DA VAGA:
- Cargo: ${data.jobTitle}
- Empresa: ${data.company}
- Descrição Completa:
${data.jobDescription}

CURRÍCULO BASE DO CANDIDATO:
${data.baseResumeText}
`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: analysisSchema,
      temperature: 0.3,
    },
  });

  if (!response.text) {
    throw new Error('Falha ao obter resposta estruturada da API do Gemini.');
  }

  return JSON.parse(response.text) as ATSAnalysisResult;
}