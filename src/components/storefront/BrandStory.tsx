import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BrandEmblem } from "@/components/brand/BrandEmblem";

type BrandStoryProps = {
  eyebrow: string;
  title: string;
  body: string;
  note: string;
};

export function BrandStory({ eyebrow, title, body, note }: BrandStoryProps) {
  return (
    <section id="story" className="scroll-mt-28 border-y border-border bg-surface/60 py-12 md:py-16">
      <Container>
        <div className="grid items-center gap-10 md:grid-cols-[auto_1fr] md:gap-14">
          <BrandEmblem className="mx-auto size-[7.5rem] text-brand md:mx-0" />
          <div className="max-w-2xl space-y-4">
            <SectionHeading eyebrow={eyebrow} title={title} description={body} />
            <p className="text-sm text-muted text-pretty">{note}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
