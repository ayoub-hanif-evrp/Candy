import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

type RitualStep = {
  index: string;
  title: string;
  description: string;
};

type RitualPathProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  steps: RitualStep[];
};

export function RitualPath({ eyebrow, title, subtitle, steps }: RitualPathProps) {
  return (
    <section id="parcours" className="scroll-mt-28 border-y border-border bg-surface/50 py-12 md:py-16">
      <Container className="space-y-10">
        <SectionHeading eyebrow={eyebrow} title={title} description={subtitle} />
        <ol className="grid gap-8 md:grid-cols-3 md:gap-10">
          {steps.map((step) => (
            <li key={step.index} className="relative space-y-3">
              <p className="font-display text-4xl text-brand/35 md:text-5xl">
                {step.index}
              </p>
              <h3 className="font-display text-2xl text-espresso">{step.title}</h3>
              <p className="text-sm text-muted text-pretty md:text-base">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
