import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'Nenhum arquivo enviado.' },
        { status: 400 }
      );
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'Envie apenas arquivos no formato PDF.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Carrega o módulo em runtime para evitar conflito com o Turbopack
    const pdfModule = require('pdf-parse');
    let text = '';

    if (typeof pdfModule === 'function') {
      // pdf-parse v1 (função direta)
      const data = await pdfModule(buffer);
      text = (data.text || '').trim();
    } else if (typeof pdfModule.default === 'function') {
      // pdf-parse v1 via export default
      const data = await pdfModule.default(buffer);
      text = (data.text || '').trim();
    } else if (pdfModule.PDFParse) {
      // pdf-parse v2 (nova API com classe PDFParse)
      const parser = new pdfModule.PDFParse({ data: buffer });
      const data = await parser.getText();
      text = (data.text || '').trim();
      await parser.destroy();
    } else {
      throw new Error(`Formato inesperado do pdf-parse: ${Object.keys(pdfModule).join(', ')}`);
    }

    if (!text) {
      return NextResponse.json(
        { error: 'Não foi possível extrair texto deste PDF (pode ser uma imagem escaneada).' },
        { status: 400 }
      );
    }

    return NextResponse.json({ text });
  } catch (error) {
    console.error('[API /api/parse-pdf] Erro ao ler PDF:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `Erro ao processar o PDF: ${error.message}`
            : 'Erro ao processar o arquivo PDF.',
      },
      { status: 500 }
    );
  }
}