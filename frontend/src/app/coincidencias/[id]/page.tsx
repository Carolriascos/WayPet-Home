import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PageBanner } from "@/components/page-banner/page-banner";
import { PetPhoto } from "@/components/ui/pet-photo";
import { AlertMessage } from "@/components/ui/ui";
import { formatShortDate, timeAgoShort } from "@/lib/time";
import { apiFetch, getCurrentUser } from "@/lib/waypet-api";
import { whatsappUrl } from "@/lib/whatsapp";
import type { Match } from "@/types/match";
import type { Pet, Report } from "@/types/report";

const NOTICES: Record<string, { text: string; tone: "error" | "info" }> = {
  confirmada: {
    text: "Coincidencia confirmada. Los reportes quedaron como resueltos.",
    tone: "info",
  },
  descartada: { text: "Coincidencia descartada.", tone: "info" },
  prohibido: {
    text: "Solo la persona dueña del reporte perdido puede cambiar el estado.",
    tone: "error",
  },
  yacambiada: { text: "Esta coincidencia ya no está pendiente.", tone: "error" },
  error: { text: "No se pudo cambiar el estado. Intenta de nuevo.", tone: "error" },
};

const FEATURE_LABELS: Record<string, string> = {
  breed: "Raza",
  color: "Color",
  size: "Tamaño",
  sex: "Sexo",
};

function featureText(key: string, pet: Pet): string {
  const values: Record<string, string> = {
    breed: pet.breed,
    color: pet.color,
    size: pet.size,
    sex: pet.sex,
  };
  const label = FEATURE_LABELS[key];
  const value = values[key];
  return label && value ? `${label}: ${value}` : key;
}

function compatibility(value: number): string {
  if (value >= 80) return "Alta compatibilidad";
  if (value >= 60) return "Compatibilidad media";
  return "Compatibilidad baja";
}

async function fetchReport(id: number): Promise<Report | null> {
  const response = await apiFetch(`/reports/${id}`);
  return response?.ok ? await response.json().catch(() => null) : null;
}

async function changeStatus(formData: FormData) {
  "use server";

  const matchId = Number(formData.get("matchId"));
  const status = formData.get("status");
  if (!Number.isSafeInteger(matchId) || matchId < 1) redirect("/coincidencias");
  if (status !== "confirmada" && status !== "descartada") {
    redirect(`/coincidencias/${matchId}?notice=error`);
  }

  const response = await apiFetch(`/matches/${matchId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  if (response?.status === 401) redirect("/login");
  if (response?.status === 403) redirect(`/coincidencias/${matchId}?notice=prohibido`);
  if (response?.status === 409) redirect(`/coincidencias/${matchId}?notice=yacambiada`);
  if (!response?.ok) redirect(`/coincidencias/${matchId}?notice=error`);

  redirect(`/coincidencias/${matchId}?notice=${status}`);
}

function DetailBanner() {
  return (
    <PageBanner
      className="screen-banner detail-banner"
      title={
        <>
          <Link href="/coincidencias" className="banner-chevron only-mobile" aria-label="Volver">
            ‹
          </Link>
          <span className="only-desktop">Coincidencias</span>
          <span className="only-mobile">Detalles de la coincidencia</span>
        </>
      }
      subtitle={
        <>
          <span className="only-desktop">
            Comparamos tu reporte con mascotas encontradas para acercarte a un posible reencuentro.
          </span>
          <span className="only-mobile">
            Permite comparar mascotas perdidas y encontradas, mostrando su porcentaje de similitud
            y características.
          </span>
        </>
      }
      image={{ src: "/images/coincidencias/banner.png", width: 520, height: 330 }}
    />
  );
}

function ErrorScreen({ text }: { text: string }) {
  return (
    <main className="feed-page screen-page">
      <DetailBanner />
      <div className="feed-container screen">
        <AlertMessage message={text} />
      </div>
    </main>
  );
}

type MatchDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
};

export default async function MatchDetailPage({ params, searchParams }: MatchDetailPageProps) {
  const { id } = await params;
  const { notice } = await searchParams;

  const matchId = Number(id);
  if (!Number.isSafeInteger(matchId) || matchId < 1) notFound();

  const response = await apiFetch(`/matches/${matchId}`);
  if (response?.status === 401) redirect("/login");
  if (response?.status === 404) notFound();

  if (response?.status === 403) {
    return <ErrorScreen text="No tienes permiso para ver esta coincidencia." />;
  }

  const match: Match | null = response?.ok ? await response.json().catch(() => null) : null;

  if (!match) {
    return <ErrorScreen text="No se pudo consultar la coincidencia." />;
  }

  const [me, lostFull, foundFull] = await Promise.all([
    getCurrentUser(),
    fetchReport(match.lostReport.id),
    fetchReport(match.foundReport.id),
  ]);

  // Se contacta a la otra persona, no a uno mismo
  const contact = me && foundFull?.user?.id === me.id ? lostFull : foundFull;
  const whatsapp = whatsappUrl(contact?.user?.phone);

  const found = match.foundReport;
  const lost = match.lostReport;
  const percentage = match.similarityPercentage;

  const features = match.matchingFeatures
    .split(",")
    .map((feature) => feature.trim())
    .filter(Boolean);

  const message = notice ? NOTICES[notice] : undefined;

  return (
    <main className="feed-page screen-page">
      <DetailBanner />

      <div className="detail-wrap">
        {message && (
          <div className="detail-notice">
            <AlertMessage message={message.text} tone={message.tone} />
          </div>
        )}

        <section className="detail-score-card only-mobile" aria-label="Similitud estimada">
          <div className="detail-score-top">
            <p className="detail-score">{percentage}%</p>
            <div>
              <p className="detail-score-label">Similitud estimada</p>
              <p className="detail-score-label">{compatibility(percentage)}</p>
            </div>
          </div>
          <div
            className="score-bar"
            role="progressbar"
            aria-label="Similitud estimada"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percentage}
          >
            <div className="score-bar-fill" style={{ width: `${percentage}%` }} />
          </div>
          <p className="detail-compare">
            Comparado con tu reporte: {lost.pet.name ?? lost.pet.breed}
          </p>
        </section>

        <section className="detail-card" aria-label="Detalles de la coincidencia">
          <div className="detail-head only-desktop">
            <h2>Detalles de la coincidencia</h2>
            <p className="detail-score" aria-label="Similitud estimada">
              {percentage}%
            </p>
          </div>
          <p className="detail-sub only-desktop">
            Compara los datos del reporte encontrado con la información.
          </p>

          <div className="detail-body">
            <article className="detail-pet">
              <div className="detail-pet-photo">
                <PetPhoto src={found.pet.photoUrl} alt={found.pet.name ?? found.pet.breed} />
              </div>
              <h3>{found.pet.name ?? found.pet.breed}</h3>

              <p className="detail-meta only-desktop">
                Reportado el {formatShortDate(found.eventDate)}
              </p>
              <p className="detail-meta only-desktop">
                <span aria-hidden="true">📍</span>
                {found.location} - {timeAgoShort(found.createdAt)}
              </p>
              <p className="detail-meta only-mobile">
                <span aria-hidden="true">📍</span>
                {found.location} · reportado el {formatShortDate(found.eventDate)}
              </p>

              <p className="chips only-desktop">
                {[found.pet.breed, found.pet.sex, found.pet.size, found.pet.color].map(
                  (value, index) => (
                    <span key={`${index}-${value}`} className="chip">
                      {value}
                    </span>
                  ),
                )}
              </p>
            </article>

            <div className="detail-info">
              <h3>Descripción del reporte</h3>
              <p>{found.description}</p>

              <h3>Características coincidentes</h3>
              {features.length === 0 ? (
                <p className="muted">No hay características registradas.</p>
              ) : (
                <ul className="feature-chips">
                  {features.map((feature) => (
                    <li key={feature} className="feature-chip">
                      ✓ {featureText(feature, found.pet)}
                    </li>
                  ))}
                </ul>
              )}

              <div className="detail-actions">
                {match.status === "pendiente" && (
                  <form action={changeStatus}>
                    <input type="hidden" name="matchId" value={match.id} />
                    <button type="submit" name="status" value="confirmada" className="btn-success">
                      Marcar como resuelto
                    </button>
                    <button type="submit" name="status" value="descartada" className="btn-outline">
                      Descartar
                    </button>
                  </form>
                )}
                {whatsapp && (
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp"
                  >
                    Contactar por WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        <Image
          src="/images/coincidencias/detalle-mujer.png"
          alt=""
          width={620}
          height={880}
          className="detail-hero-image"
        />
      </div>
    </main>
  );
}