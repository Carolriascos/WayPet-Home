import Image from "next/image";

export function PetPhoto({
  src,
  alt,
}: {
  src: string | null;
  alt: string;
}) {
  return src ? (
    <Image
      src={src}
      alt={alt}
      width={640}
      height={640}
      sizes="(max-width: 768px) 100vw, 50vw"
    />
  ) : (
    <span aria-hidden="true">🐾</span>
  );
}
