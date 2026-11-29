
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertMessage,
  EmptyState,
  ReportTypeTag,
  StatusTag,
} from "@/components/ui/ui";
import { apiFetch, getCurrentUser } from "@/lib/waypet-api";
import type { Report } from "@/types/report";
import styles from "./page.module.css";

const NOTICES: Record<string, string> = {
  guardado: "Reporte actualizado correctamente.",
};

async function getList(path: string): Promise<unknown[] | null> {
  const response = await apiFetch(path);
  const data = response?.ok
    ? await response.json().catch(() => null)
    : null;

  return Array.isArray(data) ? data : null;
}

type AdminPageProps = {
  searchParams: Promise<{
    estado?: string;
    notice?: string;
  }>;
};

export default async function AdminPage({
  searchParams,
}: AdminPageProps) {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "administrador") redirect("/");

  const { estado, notice } = await searchParams;

  const selected =
    estado === "activo" || estado === "resuelto"
      ? estado
      : undefined;

  const [reportsData, cluesData, matchesData] =
    await Promise.all([
      getList("/reports"),
      getList("/clues"),
      getList("/matches"),
    ]);

  const reports = reportsData as Report[] | null;

  const visible = reports?.filter(
    (report) => !selected || report.status === selected
  );

  const filters = [
    { label: "Todos", href: "/admin", value: undefined },
    {
      label: "Activos",
      href: "/admin?estado=activo",
      value: "activo",
    },
    {
      label: "Resueltos",
      href: "/admin?estado=resuelto",
      value: "resuelto",
    },
  ];

  const statistics = [
    {
      label: "Total de reportes",
      value: reports?.length ?? "—",
    },
    {
      label: "Total de avistamientos",
      value: cluesData?.length ?? "—",
    },
    {
      label: "Coincidencias encontradas",
      value: matchesData?.length ?? "—",
    },
    {
      label: "Usuarios activos",
      value: "—",
    },
  ];

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1>Panel de Administración</h1>
          <p>
            Gestiona reportes, usuarios y el estado
            general de la plataforma.
          </p>
        </div>

        <Image
          src="/images/feed/examples/perrito-rubio.png"
          alt="Mascota de WayPet Home"
          width={230}
          height={200}
          className={styles.heroPet}
        />
      </section>

      <section
        className={styles.statistics}
        aria-label="Estadísticas generales"
      >
        {statistics.map((statistic) => (
          <div className={styles.statCard} key={statistic.label}>
            <strong>{statistic.value}</strong>
            <span>{statistic.label}</span>
          </div>
        ))}
      </section>

      <section className={styles.reportsCard}>
        <div className={styles.sectionHeading}>
          <h2>Gestión de reportes</h2>
          <p>
            Revisa, edita y actualiza la información
            de los reportes registrados en la plataforma.
          </p>
        </div>

        {notice && NOTICES[notice] && (
          <AlertMessage
            message={NOTICES[notice]}
            tone="info"
          />
        )}

        <nav
          className={styles.filters}
          aria-label="Filtrar reportes"
        >
          {filters.map((filter) => (
            <Link
              key={filter.label}
              href={filter.href}
              aria-current={
                selected === filter.value ? "page" : undefined
              }
              className={`${styles.filter} ${
                selected === filter.value
                  ? styles.activeFilter
                  : ""
              }`}
            >
              {filter.label}
            </Link>
          ))}
        </nav>

        {reports === null && (
          <AlertMessage message="No se pudieron consultar los reportes." />
        )}

        {visible?.length === 0 && (
          <EmptyState message="No hay reportes para mostrar." />
        )}

        {visible && visible.length > 0 && (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Mascota</th>
                  <th>Tipo</th>
                  <th>Estado</th>
                  <th>Fecha de registro</th>
                  <th>Ubicación</th>
                  <th>Editar</th>
                </tr>
              </thead>

              <tbody>
                {visible.map((report) => (
                  <tr key={report.id}>
                    <td data-label="Mascota">
                      <div className={styles.petCell}>
                        {report.pet.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={report.pet.photoUrl}
                            alt={
                              report.pet.name ??
                              report.pet.breed
                            }
                            className={styles.petImage}
                          />
                        ) : (
                          <span className={styles.petFallback}>
                            🐾
                          </span>
                        )}

                        <span>
                          {report.pet.name ??
                            report.pet.breed}
                        </span>
                      </div>
                    </td>

                    <td data-label="Tipo">
                      <ReportTypeTag type={report.type} />
                    </td>

                    <td data-label="Estado">
                      <StatusTag
                        label={
                          report.status === "activo"
                            ? "Activo"
                            : "Resuelto"
                        }
                        tone={
                          report.status === "activo"
                            ? "warning"
                            : "success"
                        }
                      />
                    </td>

                    <td data-label="Fecha">
                      {new Date(
                        report.createdAt
                      ).toLocaleDateString("es-CO")}
                    </td>

                    <td data-label="Ubicación">
                      {report.location}
                    </td>

                    <td data-label="Editar">
                      <Link
                        href={`/admin/reportes/${report.id}`}
                        className={styles.editButton}
                        aria-label={`Editar reporte ${report.id}`}
                        title="Editar reporte"
                      >
                        <span aria-hidden="true">✎</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
