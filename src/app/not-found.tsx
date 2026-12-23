import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página não encontrada · Giovane Almeida (duYn)",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="wrap nf-main">
      <p className="mono nf-code">Erro 404</p>
      <h1 className="nf-title">Página não encontrada.</h1>
      <p className="nf-text">Este endereço não existe. O portfólio inteiro está numa página só.</p>
      <Link href="/" className="nf-back">
        Voltar ao início
      </Link>
    </main>
  );
}
