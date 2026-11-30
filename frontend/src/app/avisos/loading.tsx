import { PageBanner } from "@/components/page-banner/page-banner";
import { Skeleton } from "@/components/ui/skeleton";
import styles from "@/components/ui/skeleton.module.css";

export default function Loading() {
  return (
    <main className="feed-page screen-page" aria-busy="true">
      <PageBanner
        className="screen-banner"
        title="Avisos"
        subtitle="Cargando tus avisos…"
        image={{ src: "/images/avisos/banner.png", width: 620, height: 330 }}
      />
      <div className="feed-container screen">
        <p role="status" style={{ position: "absolute", left: "-9999px" }}>
          Cargando avisos…
        </p>
        <div className={styles.list}>
          <Skeleton height={96} />
          <Skeleton height={96} />
          <Skeleton height={96} />
        </div>
      </div>
    </main>
  );
}