import { PageBanner } from "@/components/page-banner/page-banner";
import { Skeleton } from "@/components/ui/skeleton";
import styles from "@/components/ui/skeleton.module.css";

export default function Loading() {
  return (
    <main className="feed-page screen-page" aria-busy="true">
      <PageBanner
        className="screen-banner"
        title="Detalles de la coincidencia"
        subtitle="Cargando los datos de la coincidencia…"
        image={{ src: "/images/coincidencias/banner.png", width: 520, height: 330 }}
      />
      <div className="feed-container screen">
        <p role="status" style={{ position: "absolute", left: "-9999px" }}>
          Cargando la coincidencia…
        </p>
        <div className={styles.list}>
          <Skeleton height={120} />
          <Skeleton height={380} />
        </div>
      </div>
    </main>
  );
}