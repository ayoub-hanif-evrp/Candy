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
    <div className="bg-canvas pb-16">
      <Container className="space-y-8 py-8 md:py-10">
        <header className="max-w-2xl space-y-3">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="heading-page text-espresso text-balance">{title}</h1>
        </header>
        <div className="max-w-2xl space-y-5 text-[0.98rem] leading-relaxed text-ink-soft">
          {children}
        </div>
      </Container>
    </div>
  );
}
