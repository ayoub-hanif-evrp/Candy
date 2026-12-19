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
    <section id="parcours" className="scroll-mt-28 border-y border-border bg-surface/50 py-8 md:py-12">
      <Container className="space-y-6 md:space-y-8">
        <SectionHeading eyebrow={eyebrow} title={title} description={subtitle} />
        <ol className="grid gap-6 md:grid-cols-3 md:gap-8">
          {steps.map((step) => (
            <li key={step.index} className="relative space-y-2">
              <p className="font-display text-3xl text-brand/40 md:text-4xl">
                {step.index}
              </p>
              <h3 className="font-display text-xl text-espresso md:text-2xl">
                {step.title}
              </h3>
              <p className="text-sm text-muted text-pretty">{step.description}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
