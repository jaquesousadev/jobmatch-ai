import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { title, rawContent } = body;

    if (!title || !rawContent || rawContent.trim().length < 50) {
      return NextResponse.json(
        { error: 'Informe um título e um texto com pelo menos 50 caracteres.' },
        { status: 400 }
      );
    }

    const updated = await prisma.baseResume.update({
      where: { id },
      data: {
        title: title.trim(),
        rawContent: rawContent.trim(),
      },
    });

    return NextResponse.json({ resume: updated });
  } catch (error) {
    console.error('[API /api/resumes/[id]] Erro ao atualizar currículo:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar o currículo.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    await prisma.baseResume.delete({
      where: { id },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[API /api/resumes/[id]] Erro ao excluir currículo:', error);
    return NextResponse.json(
      { error: 'Erro ao excluir o currículo.' },
      { status: 500 }
    );
  }
}