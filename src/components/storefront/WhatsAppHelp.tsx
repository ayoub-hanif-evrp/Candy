import Image from "next/image";
import { whatsappHref } from "@/config/site";

export function WhatsAppHelp({
  label,
  prefill,
}: {
  label: string;
  prefill: string;
}) {
  return (
    <a
      href={whatsappHref(prefill)}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-4 inline-flex min-h-12 items-center gap-3 text-sm text-muted no-underline hover:text-brand md:min-h-11"
    >
      <span className="relative inline-flex size-12 overflow-hidden rounded-full ring-2 ring-brand/80 md:hidden">
        <Image
          src="/brand/whatsapp-icon.png"
          alt=""
          width={96}
          height={96}
          className="size-full object-cover object-top"
        />
      </span>
      <span>{label}</span>
    </a>
  );
}
