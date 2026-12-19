import Image from "next/image";
import { Container } from "@/components/ui/Container";
import type { CatalogueMedia } from "@/fixtures/catalogue";

type BrandStoryProps = {
  title: string;
  body: string;
  note: string;
  imageAlt: string;
  media: CatalogueMedia;
};

export function BrandStory({
  title,
  body,
  note,
  imageAlt,
  media,
}: BrandStoryProps) {
  return (
    <section id="story" className="scroll-mt-28 py-12 md:py-16">
      <Container>
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div className="relative aspect-[4/3] overflow-hidden bg-ivory">
            <Image
              src={media.src}
              alt={imageAlt}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover object-center"
            />
          </div>
          <div className="max-w-xl space-y-4">
            <h2 className="heading-section text-espresso text-balance">{title}</h2>
            <p className="text-base leading-relaxed text-ink-soft text-pretty">
              {body}
            </p>
            <p className="text-sm text-muted text-pretty">{note}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
