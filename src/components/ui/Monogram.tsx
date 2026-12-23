/** Monograma "dY": balão de identificação de peça (círculo com linha de chamada), como numa prancha técnica. */
export function Monogram({ size = 36, title }: { size?: number; title?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <circle cx="30" cy="30" r="26" fill="var(--ultramar)" />
      <circle cx="22.5" cy="34" r="6.5" fill="none" stroke="var(--porcelana)" strokeWidth="4" />
      <path d="M29 17.5v23" stroke="var(--porcelana)" strokeWidth="4" strokeLinecap="round" />
      <path d="M34.5 21l5.5 8.5 5.5-8.5M40 29.5v11" fill="none" stroke="var(--porcelana)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M48.5 48.5L60 60" stroke="var(--sinal)" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
