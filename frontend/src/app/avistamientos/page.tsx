import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { AlertMessage, EmptyState } from "@/components/ui/ui";
import { apiFetch } from "@/lib/waypet-api";
import { resolveWaypetPhoto } from "@/lib/waypet-photo";
import type { Clue } from "@/types/clue";
import ClueFilters from "./clue-filters";
import styles from "./page.module.css";

type PageProps = {
  searchParams: Promise<{ type?: string; period?: string }>;
};

function dateText(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Bogota",
  }).format(date);
}

export default async function AvistamientosPage({ searchParams }: PageProps) {
  const { type = "all", period = "all" } = await searchParams;
  const response = await apiFetch("/clues");
  const data = response.ok ? await response.json().catch(() => null) : null;
  const clues: Clue[] | null = Array.isArray(data) ? data : null;
  const days = [7, 15, 30].includes(Number(period)) ? Number(period) : null;
  const cutoff = days ? Date.now() - days * 86_400_000 : null;
  const filtered = clues?.filter((clue) => {
    if ((type === "perdida" || type === "encontrada") && clue.report.type !== type) return false;
    if (cutoff !== null && new Date(clue.sightedAt).getTime() < cutoff) return false;
    return true;
  });

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroText}>
            <h1>Mis avistamientos</h1>
            <p>Consulta y administra las pistas que has registrado.</p>
          </div>
          <Image className={styles.heroPet} src="/images/avistamientos/hamster-hero.png" alt="" width={172} height={197} priority />
          <span className={styles.paws} aria-hidden="true">🐾　🐾</span>
          <Image className={styles.burst} src="/images/auth/burst.png" alt="" width={130} height={130} />
        </div>
      </header>

      <div className={styles.container}>
        <div className={styles.toolbar}>
          <Suspense fallback={null}><ClueFilters /></Suspense>
          <Link href="/avistamientos/crear" className={styles.createButton}>+ Crear avistamiento</Link>
        </div>

        {clues === null && <AlertMessage message="No se pudieron consultar los avistamientos. Intenta nuevamente." />}
        {clues && filtered?.length === 0 && (
          <EmptyState message={clues.length === 0 ? "Todavía no hay avistamientos registrados." : "No hay avistamientos con estos filtros. Prueba con todas las fechas."} />
        )}

        {filtered && filtered.length > 0 && (
          <section className={styles.grid} aria-label="Avistamientos registrados">
            {filtered.map((clue) => {
              const pet = clue.report.pet;
              const photo = resolveWaypetPhoto(clue.photoUrl || pet.photoUrl);
              return (
                <article key={clue.id} className={styles.card}>
                  <div className={styles.photoContainer}>
                    {photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo} alt={pet.name || pet.breed} className={styles.photo} />
                    ) : (
                      <div className={styles.noPhoto}>🐾</div>
                    )}
                    <span className={styles.typeTag}>{clue.report.type === "perdida" ? "Perdido" : "Encontrado"}</span>
                  </div>
                  <div className={styles.cardContent}>
                    <h2>{pet.name || `${pet.breed} ${pet.size}`}</h2>
                    <p className={styles.location}>{clue.location}</p>
                    <p className={styles.date}>▢ {dateText(clue.sightedAt)}</p>
                    <p className={styles.description}>{clue.description}</p>
                    <Link href={`/avistamientos/${clue.id}`} className={styles.detailButton}>Ver detalles</Link>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}