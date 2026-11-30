import { PageBanner } from "@/components/page-banner/page-banner";
import { Skeleton } from "@/components/ui/skeleton";
import styles from "@/components/ui/skeleton.module.css";

export default function Loading() {
  return (
    <main className="feed-page screen-page" aria-busy="true">
      <PageBanner
        className="screen-banner"
        title="Coincidencias"
        subtitle="Cargando tus coincidencias…"
        image={{ src: "/images/coincidencias/banner.png", width: 719, height: 293 }}
      />
      <div className="feed-container screen">
        <p role="status" style={{ position: "absolute", left: "-9999px" }}>
          Cargando coincidencias…
        </p>
        <div className={styles.list}>
          <Skeleton height={190} />
          <Skeleton height={170} />
          <Skeleton height={170} />
        </div>
      </div>
    </main>
  );
}