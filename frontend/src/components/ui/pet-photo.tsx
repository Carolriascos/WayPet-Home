export function PetPhoto({ src, alt }: { src: string | null; alt: string }) {
  return src ? (
    <img src={src} alt={alt} />
  ) : (
    <span aria-hidden="true">🐾</span>
  );
}