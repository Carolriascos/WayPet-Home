import Link from "next/link";
import { redirect } from "next/navigation";
import { PageBanner } from "@/components/page-banner/page-banner";
import RefreshButton from "@/components/refresh-button/refresh-button";
import { PetPhoto } from "@/components/ui/pet-photo";
import {
  AlertMessage,
  EmptyState,
  FilterLinks,
  ReportTypeTag,
} from "@/components/ui/ui";
import { formatShortDate, timeAgoShort } from "@/lib/time";
import { apiFetch } from "@/lib/waypet-api";
import type { Match, MatchStatus } from "@/types/match";
import type { Pet, Report } from "@/types/report";

const NOTICES: Record<string, { text: string; tone: "error" | "info" }> = {
  generadas: { text: "Se generaron nuevas coincidencias.", tone: "info" },
  sinnuevas: { text: "No hay coincidencias nuevas por ahora.", tone: "info" },
  prohibido: { text: "Ese reporte no es tuyo.", tone: "error" },
  inactivo: { text: "Solo se comparan reportes activos.", tone: "error" },
  error: { text: "No se pudo buscar coincidencias. Intenta de nuevo.", tone: "error" },
};

const STATUS_LABEL: Record<MatchStatus, string> = {
  pendiente: "Pendientes",
  confirmada: "Confirmadas",
  descartada: "Descartadas",
};

function traits(pet: Pet): string[] {
  return [pet.breed, pet.sex, pet.size, pet.color];
}

function compatibility(value: number): string {
  if (value >= 80) return "Alta compatibilidad";
  if (value >= 60) return "Compatibilidad media";
  return "Compatibilidad baja";
}

async function generateMatches(formData: FormData) {
  "use server";

  const reportId = Number(formData.get("reportId"));
  if (!Number.isSafeInteger(reportId) || reportId < 1) {
    redirect("/coincidencias?notice=error");
  }

  const response = await apiFetch(`/matches/report/${reportId}`, { method: "POST" });

  if (response?.status === 403) redirect("/coincidencias?notice=prohibido");
  if (response?.status === 409) redirect("/coincidencias?notice=inactivo");
  if (response?.status !== 201) redirect("/coincidencias?notice=error");

  const created = await response.json().catch(() => null);
  const found = Array.isArray(created) && created.length > 0;
  redirect(`/coincidencias?notice=${found ? "generadas" : "sinnuevas"}`);
}

type MatchesPageProps = {
  searchParams: Promise<{ estado?: string; notice?: string }>;
};

export default async function MatchesPage({ searchParams }: MatchesPageProps) {
  const { estado, notice } = await searchParams;
  const selected =
    estado === "pendiente" || estado === "confirmada" || estado === "descartada"
      ? estado
      : undefined;

  const [matchesResponse, mineResponse] = await Promise.all([
    apiFetch("/matches"),
    apiFetch("/reports/mine"),
  ]);

  const matchesData = matchesResponse?.ok
    ? await matchesResponse.json().catch(() => null)
    : null;
  const mineData = mineResponse?.ok
    ? await mineResponse.json().catch(() => null)
    : null;

  const matches: Match[] | null = Array.isArray(matchesData) ? matchesData : null;
  const myReports: Report[] = Array.isArray(mineData)
    ? mineData.filter((report: Report) => report.status === "activo")
    : [];

  const visible =
    matches && selected ? matches.filter((m) => m.status === selected) : matches;
  const message = notice ? NOTICES[notice] : undefined;

  return (
    <main className="feed-page screen-page">
      <PageBanner
        className="screen-banner"
        title="Coincidencias"
        subtitle="Comparamos tu reporte con mascotas encontradas para acercarte a un posible reencuentro."
        image={{ src: "/images/coincidencias/banner.png", width: 719, height: 293 }}
      />

      <div className="feed-container screen">
        <div className="screen-overlap">
          {message && <AlertMessage message={message.text} tone={message.tone} />}

          {myReports.length === 0 ? (
            <EmptyState message="No tienes reportes activos. Crea uno desde Reportar." />
          ) : (
            myReports.map((report) => (
              <article
                key={report.id}
                className="report-summary"
                aria-label="Mi reporte activo"
              >
                <div className="report-summary-photo">
                  <PetPhoto
                    src={report.pet.photoUrl}
                    alt={report.pet.name ?? report.pet.breed}
                  />
                  <ReportTypeTag type={report.type} />
                </div>

                <div className="report-summary-info">
                  <h2>{report.pet.name ?? report.pet.breed}</h2>
                  <p>{report.description}</p>
                  <p className="chips">
                    {traits(report.pet).map((value, index) => (
                      <span key={`${index}-${value}`} className="chip">
                        {value}
                      </span>
                    ))}
                  </p>
                  <p className="report-by">
                    Publicado por: <strong>{report.user?.name ?? "Ti"}</strong>
                  </p>
                </div>

                <div className="report-summary-side">
                  <p className="report-fact">
                    <span className="fact-icon" aria-hidden="true">📍</span>
                    <span>
                      <strong>Última ubicación</strong>
                      {report.location} - {timeAgoShort(report.createdAt)}
                    </span>
                  </p>
                  <p className="report-fact only-desktop">
                    <span className="fact-icon" aria-hidden="true">📅</span>
                    <span>
                      <strong>Última vez visto</strong>
                      {formatShortDate(report.eventDate)}
                    </span>
                  </p>
                  <form action={generateMatches} className="report-search">
                    <input type="hidden" name="reportId" value={report.id} />
                    <button type="submit">Buscar coincidencias</button>
                  </form>
                </div>
              </article>
            ))
          )}
        </div>

        <div className="feed-section-head">
          <h2>Posibles coincidencias</h2>
          <FilterLinks
            label="Filtrar coincidencias"
            options={[
              { label: "Todas", href: "/coincidencias", active: !selected },
              {
                label: STATUS_LABEL.pendiente,
                href: "/coincidencias?estado=pendiente",
                active: selected === "pendiente",
              },
              {
                label: STATUS_LABEL.confirmada,
                href: "/coincidencias?estado=confirmada",
                active: selected === "confirmada",
              },
              {
                label: STATUS_LABEL.descartada,
                href: "/coincidencias?estado=descartada",
                active: selected === "descartada",
              },
            ]}
          />
        </div>

        <RefreshButton />

        {visible === null && (
          <AlertMessage message="No se pudieron consultar las coincidencias." />
        )}
        {visible?.length === 0 && (
          <EmptyState message="Todavía no hay coincidencias." />
        )}

        {visible && visible.length > 0 && (
          <ul className="match-rows">
            {visible.map((match) => {
              const found = match.foundReport;
              return (
                <li key={match.id} className="match-row">
                  <div className="match-row-photo">
                    <PetPhoto
                      src={found.pet.photoUrl}
                      alt={found.pet.name ?? found.pet.breed}
                    />
                  </div>

                  <div className="match-row-body">
                    <h3>{found.pet.name ?? found.pet.breed}</h3>
                    <p className="chips">
                      {traits(found.pet).map((value, index) => (
                        <span key={`${index}-${value}`} className="chip">
                          {value}
                        </span>
                      ))}
                    </p>
                    <p className="match-row-meta">
                      Reportada el {formatShortDate(found.eventDate)}
                    </p>
                    <p className="match-row-meta">
                      <span aria-hidden="true">📍</span>
                      {found.location} - {timeAgoShort(found.createdAt)}
                    </p>
                  </div>

                  <div className="match-row-score">
                    <p className="score-value">{match.similarityPercentage}%</p>
                    <p className="score-label">Similitud estimada</p>
                    <div
                      className="score-bar"
                      role="progressbar"
                      aria-label="Similitud estimada"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={match.similarityPercentage}
                    >
                      <div
                        className="score-bar-fill"
                        style={{ width: `${match.similarityPercentage}%` }}
                      />
                    </div>
                    <p className="score-level">
                      {compatibility(match.similarityPercentage)}
                    </p>
                  </div>

                  <div className="match-row-action">
                    <Link href={`/coincidencias/${match.id}`} className="btn-detail">
                      Ver detalles
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}