type SceneFallbackProps = {
  title: string;
  description: string;
};

export function SceneFallback({ title, description }: SceneFallbackProps) {
  return (
    <figure className="flex h-full w-full flex-col justify-end bg-[#F8F3E9]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/models/candy-box-poster.svg"
        alt={title}
        className="h-full w-full object-cover"
      />
      <figcaption className="sr-only">{description}</figcaption>
    </figure>
  );
}
