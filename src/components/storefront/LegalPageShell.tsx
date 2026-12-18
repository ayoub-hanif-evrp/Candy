import { Container } from "@/components/ui/Container";

export function LegalPageShell({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="ambient-canvas film-grain pb-20">
      <Container className="relative space-y-10 py-14 md:py-20">
        <header className="max-w-2xl space-y-4 reveal">
          <p className="eyebrow">{eyebrow}</p>
          <div className="editorial-rule" />
          <h1 className="font-display display-fluid text-espresso text-balance">
            {title}
          </h1>
        </header>
        <div className="prose-candy max-w-2xl space-y-5 text-[0.95rem] leading-relaxed text-ink-soft reveal reveal-delay-1">
          {children}
        </div>
      </Container>
    </div>
  );
}
