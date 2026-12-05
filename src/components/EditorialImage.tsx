import Image from "next/image";

interface EditorialImageProps {
  src: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  preload?: boolean;
  sizes?: string;
  className?: string;
}

export function EditorialImage({
  src,
  alt,
  caption = "Illustrative artwork — authentic RSII photographs pending approval",
  aspectClass = "aspect-[4/3]",
  preload = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  className = "",
}: EditorialImageProps) {
  return (
    <figure className={`group ${className}`}>
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-gold/45 bg-ivory-soft shadow-md ${aspectClass}`}
      >
        <Image
          src={src}
          alt={alt}
          fill
          preload={preload}
          sizes={sizes}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </div>
      {caption && (
        <figcaption className="mt-2 text-[11px] italic text-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

