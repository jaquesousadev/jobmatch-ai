import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const resumes = await prisma.baseResume.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ resumes });
  } catch (error) {
    console.error('[API /api/resumes] Erro ao listar currículos:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar os currículos.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, rawContent } = body;

    if (!title || !rawContent || rawContent.trim().length < 50) {
      return NextResponse.json(
        { error: 'Informe um título e um texto com pelo menos 50 caracteres.' },
        { status: 400 }
      );
    }

    // Garante um usuário padrão enquanto não há autenticação
    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          fullName: 'Jaqueline Ferreira',
          email: 'jaqueline@jobmatch.ai',
        },
      });
    }

    const resume = await prisma.baseResume.create({
      data: {
        title: title.trim(),
        rawContent: rawContent.trim(),
        userId: user.id,
      },
    });

    return NextResponse.json({ resume }, { status: 201 });
  } catch (error) {
    console.error('[API /api/resumes] Erro ao salvar currículo:', error);
    return NextResponse.json(
      { error: 'Erro ao salvar o currículo.' },
      { status: 500 }
    );
  }
}