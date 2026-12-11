import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { analyzeAndAdaptResume } from '@/lib/gemini';

const analyzePayloadSchema = z.object({
  baseResumeText: z.string().min(50, 'O texto do currículo deve ter pelo menos 50 caracteres.'),
  resumeTitle: z.string().optional().default('Currículo Base'),
  jobTitle: z.string().min(2, 'O título da vaga é obrigatório.'),
  company: z.string().min(2, 'O nome da empresa é obrigatório.'),
  sourcePlatform: z.string().optional().default('LinkedIn'),
  jobUrl: z.string().optional(),
  jobDescription: z.string().min(50, 'A descrição da vaga deve ter pelo menos 50 caracteres.'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = analyzePayloadSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Dados inválidos.', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const {
      baseResumeText,
      resumeTitle,
      jobTitle,
      company,
      sourcePlatform,
      jobUrl,
      jobDescription,
    } = validation.data;

    // 1. Garante um utilizador padrão no ambiente local enquanto não implementamos o Auth
    const user = await prisma.user.upsert({
      where: { email: 'jaqueline.dev@jobmatch.local' },
      update: {},
      create: {
        email: 'jaqueline.dev@jobmatch.local',
        fullName: 'Jaqueline de Sousa Ferreira',
        targetRole: 'Desenvolvedora Full-Stack / Engenharia de Computação',
      },
    });

    // 2. Executa a análise e adaptação via Google Gemini API
    const aiResult = await analyzeAndAdaptResume({
      baseResumeText,
      jobTitle,
      company,
      jobDescription,
    });

    // 3. Guarda o Currículo Base, a Vaga, a Adaptação e cria a Candidatura numa transação
    const savedRecord = await prisma.$transaction(async (tx) => {
      const baseResume = await tx.baseResume.create({
        data: {
          userId: user.id,
          title: resumeTitle,
          rawContent: baseResumeText,
          parsedSkills: aiResult.matchedKeywords,
          isDefault: true,
        },
      });

      const job = await tx.job.create({
        data: {
          userId: user.id,
          title: jobTitle,
          company,
          sourcePlatform,
          jobUrl,
          description: jobDescription,
          extractedKeywords: [...aiResult.matchedKeywords, ...aiResult.missingKeywords],
        },
      });

      const adaptedResume = await tx.adaptedResume.create({
        data: {
          baseResumeId: baseResume.id,
          jobId: job.id,
          adaptedContent: aiResult.adaptedContent,
          coverLetter: aiResult.coverLetter,
          matchScore: aiResult.matchScore,
          matchedKeywords: aiResult.matchedKeywords,
          missingKeywords: aiResult.missingKeywords,
        },
      });

      const application = await tx.application.create({
        data: {
          userId: user.id,
          jobId: job.id,
          adaptedResumeId: adaptedResume.id,
          status: 'SAVED',
        },
      });

      return { baseResume, job, adaptedResume, application };
    });

    return NextResponse.json(
      {
        message: 'Currículo analisado e adaptado com sucesso!',
        analysis: aiResult,
        recordIds: {
          jobId: savedRecord.job.id,
          adaptedResumeId: savedRecord.adaptedResume.id,
          applicationId: savedRecord.application.id,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[API /api/analyze] Erro ao processar análise:', error);
    return NextResponse.json(
      { error: 'Erro interno ao processar a análise com IA. Verifica a tua GEMINI_API_KEY e a ligação ao banco.' },
      { status: 500 }
    );
  }
}