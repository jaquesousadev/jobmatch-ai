import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        job: true,
        adaptedResume: true,
      },
    });

    if (!application) {
      return NextResponse.json(
        { error: 'Análise não encontrada.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ application });
  } catch (error) {
    console.error('[API /api/applications/[id]] Erro ao buscar detalhe:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar os detalhes da análise.' },
      { status: 500 }
    );
  }
}