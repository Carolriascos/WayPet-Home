
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AlertMessage } from "@/components/ui/ui";
import { apiFetch, getCurrentUser } from "@/lib/waypet-api";
import type { Report } from "@/types/report";
import styles from "./page.module.css";

const NOTICES: Record<string, string> = {
  prohibido: "No tienes permiso para editar este reporte.",
  invalido: "Los datos no son válidos. Revisa los campos.",
  error: "No se pudo guardar el cambio. Intenta de nuevo.",
};

async function updateReport(formData: FormData) {
  "use server";

  const id = Number(formData.get("id"));

  if (!Number.isSafeInteger(id) || id < 1) {
    redirect("/admin");
  }

  const response = await apiFetch(`/reports/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      eventDate: formData.get("eventDate"),
      location: formData.get("location"),
      description: formData.get("description"),
      status: formData.get("status"),
    }),
  });

  if (response?.status === 401) redirect("/login");

  if (response?.status === 403) {
    redirect(`/admin/reportes/${id}?notice=prohibido`);
  }

  if (response?.status === 400) {
    redirect(`/admin/reportes/${id}?notice=invalido`);
  }

  if (!response?.ok) {
    redirect(`/admin/reportes/${id}?notice=error`);
  }

  redirect("/admin?notice=guardado");
}

type EditReportPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
};

export default async function EditReportPage({
  params,
  searchParams,
}: EditReportPageProps) {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "administrador") redirect("/");

  const { id } = await params;
  const { notice } = await searchParams;

  const reportId = Number(id);

  if (!Number.isSafeInteger(reportId) || reportId < 1) {
    notFound();
  }

  const response = await apiFetch(`/reports/${reportId}`);

  if (response?.status === 404) notFound();

  const report: Report | null = response?.ok
    ? await response.json().catch(() => null)
    : null;

  if (!report) {
    return (
      <main className={styles.page}>
        <h1>Editar reporte</h1>
        <AlertMessage message="No se pudo consultar el reporte." />
        <Link href="/admin">Volver al panel</Link>
      </main>
    );
  }

  const petName = report.pet.name ?? report.pet.breed;

  return (
    <main className={styles.page}>
      <Link href="/admin" className={styles.backLink}>
        ← Volver al panel de administración
      </Link>

      <header className={styles.hero}>
        <span className={styles.eyebrow}>
          GESTIÓN DE REPORTES
        </span>

        <h1>Editar reporte #{report.id}</h1>

        <p>
          Actualiza la información de este reporte
          para mantener los datos de la plataforma al día.
        </p>
      </header>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h2>Información del reporte</h2>
            <p>
              Modifica los campos necesarios y guarda
              los cambios al finalizar.
            </p>
          </div>

          <span className={styles.petBadge}>
            🐾 {petName}
          </span>
        </div>

        <div className={styles.reportSummary}>
          <span className={styles.summaryLabel}>
            Tipo de reporte
          </span>

          <strong>
            {report.type === "perdida"
              ? "Mascota perdida"
              : "Mascota encontrada"}
          </strong>
        </div>

        {notice && NOTICES[notice] && (
          <AlertMessage message={NOTICES[notice]} />
        )}

        <form action={updateReport} className={styles.form}>
          <input
            type="hidden"
            name="id"
            value={report.id}
          />

          <div className={styles.formGrid}>
            <label className={styles.field}>
              <span>Fecha del reporte</span>
              <input
                name="eventDate"
                type="date"
                defaultValue={report.eventDate.slice(0, 10)}
                required
              />
            </label>

            <label className={styles.field}>
              <span>Estado del reporte</span>
              <select
                name="status"
                defaultValue={report.status}
                required
              >
                <option value="activo">Activo</option>
                <option value="resuelto">Resuelto</option>
              </select>
            </label>

            <label className={`${styles.field} ${styles.fullWidth}`}>
              <span>Ubicación</span>
              <input
                name="location"
                type="text"
                maxLength={200}
                defaultValue={report.location}
                placeholder="Ingresa la ubicación"
                required
              />
            </label>

            <label className={`${styles.field} ${styles.fullWidth}`}>
              <span>Descripción</span>
              <textarea
                name="description"
                rows={5}
                defaultValue={report.description}
                placeholder="Describe los detalles del reporte"
                required
              />
            </label>
          </div>

          <div className={styles.formActions}>
            <Link href="/admin" className={styles.cancelButton}>
              Cancelar
            </Link>

            <button
              type="submit"
              className={styles.saveButton}
            >
              Guardar cambios
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
