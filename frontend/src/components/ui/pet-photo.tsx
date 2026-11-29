export function PetPhoto({ src, alt }: { src: string | null; alt: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ) : (
    <span aria-hidden="true">🐾</span>
  );
}