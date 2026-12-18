import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

type FaqItem = {
  question: string;
  answer: string;
};

type HomeFaqProps = {
  title: string;
  subtitle: string;
  items: FaqItem[];
};

export function HomeFaq({ title, subtitle, items }: HomeFaqProps) {
  return (
    <section id="faq" className="scroll-mt-28 py-12 md:py-16">
      <Container className="space-y-8">
        <SectionHeading title={title} description={subtitle} />
        <div className="mx-auto max-w-3xl space-y-3">
          {items.map((item) => (
            <details
              key={item.question}
              className="group rounded-[var(--radius-md)] bg-surface px-5 py-4 hairline"
            >
              <summary className="cursor-pointer list-none font-medium text-espresso marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-4">
                  {item.question}
                  <span
                    aria-hidden
                    className="text-brand transition group-open:rotate-45"
                  >
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-sm text-muted text-pretty">{item.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
