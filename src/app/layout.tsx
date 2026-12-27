import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Suspense } from 'react';
import './globals.css';
import { Sidebar } from '@/components/Sidebar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'JobMatch.ai — Otimizador de Currículos ATS',
  description: 'Compare seu currículo com uma oportunidade e descubra como aumentar sua compatibilidade.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.className} bg-slate-50 text-slate-900 antialiased`}>
        <div className="flex min-h-screen">
          <Suspense fallback={<aside className="h-screen w-64 shrink-0 border-r border-slate-200 bg-white" />}>
            <Sidebar />
          </Suspense>
          <div className="flex-1 overflow-y-auto">{children}</div>
        </div>
      </body>
    </html>
  );
}