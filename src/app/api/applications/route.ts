import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const applications = await prisma.application.findMany({
      include: {
        job: true,
        adaptedResume: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return NextResponse.json({ applications });
  } catch (error) {
    console.error('[API /api/applications] Erro ao listar histórico:', error);
    return NextResponse.json(
      { error: 'Erro ao carregar o histórico de análises.' },
      { status: 500 }
    );
  }
}