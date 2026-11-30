<<<<<<< Updated upstream
import { revalidatePath } from "next/cache";
=======

import { revalidatePath } from "next/cache";
import RelativeTime from "@/components/relative-time";
>>>>>>> Stashed changes
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageBanner } from "@/components/page-banner/page-banner";
import { AlertMessage, EmptyState } from "@/components/ui/ui";
<<<<<<< Updated upstream
import { timeAgoLong } from "@/lib/time";
=======
>>>>>>> Stashed changes
import { apiFetch } from "@/lib/waypet-api";
import type { Clue } from "@/types/clue";
import type { Notification } from "@/types/notification";
import type { Report } from "@/types/report";

type Kind = "coincidencia" | "avistamiento" | "actualizacion";

type NoticeItem = {
  key: string;
  kind: Kind;
  title: string;
  text: string;
  date: string;
  dot: "orange" | "gray";
  notificationId?: number;
  matchId?: number;
  href?: string;
};

<<<<<<< Updated upstream
// Marca el aviso como leído y lleva al detalle de su coincidencia
async function openNotification(formData: FormData) {
  "use server";

  const notificationId = Number(
    formData.get("notificationId")
  );
=======
// Marca la notificación como leída.
async function openNotification(formData: FormData) {
  "use server";

  const notificationId = Number(formData.get("notificationId"));
>>>>>>> Stashed changes
  const matchId = Number(formData.get("matchId"));

  if (!Number.isSafeInteger(notificationId) || notificationId < 1) {
    redirect("/avisos");
  }

<<<<<<< Updated upstream
  // Marcamos la notificación como leída en el backend
=======
>>>>>>> Stashed changes
  const response = await apiFetch(
    `/notifications/${notificationId}/read`,
    { method: "PATCH" }
  );

<<<<<<< Updated upstream
  if (response?.status === 401) {
    redirect("/login");
  }

  // Solo actualizamos el contador si el backend confirmó el cambio
  if (!response?.ok) {
    redirect("/avisos");
  }

  // Actualizamos la información del layout desde el servidor
  revalidatePath("/", "layout");

  // Navegamos al detalle correspondiente
=======
  if (!response.ok) {
    redirect("/avisos");
  }

  revalidatePath("/avisos");
  revalidatePath("/", "layout");

>>>>>>> Stashed changes
  if (Number.isSafeInteger(matchId) && matchId > 0) {
    redirect(`/coincidencias/${matchId}`);
  }

  redirect("/avisos?notice=leido");
}

function MegaphoneIcon() {
  return (
    <svg viewBox="0 0 32 32" width="38" height="38" aria-hidden="true">
      <path
        d="M4 13v6a2 2 0 0 0 2 2h2l1 5h4l-1-5h1l11 5V8L11 13H6a2 2 0 0 0-2 0z"
        fill="#111"
      />
      <path
        d="M27 11c1.6.8 2.5 2.4 2.5 4.5S28.6 19.2 27 20"
        fill="none"
        stroke="#111"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M2 9 5 11M2 23l3-2M1.5 16H4"
        fill="none"
        stroke="#111"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 32 32" width="38" height="38" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#111" />
      <path
        d="m9 16.5 4.5 4.5L23 11"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NoticeBody({ item }: { item: NoticeItem }) {
  return (
    <>
      <span className="notice-icon">
        {item.kind === "actualizacion" ? <CheckIcon /> : <MegaphoneIcon />}
      </span>
<<<<<<< Updated upstream
      <span className="notice-content">
        <span className="notice-title">{item.title}</span>
        <span className="notice-text">{item.text}</span>
        <span className="notice-time-mobile">{timeAgoLong(item.date)}</span>
      </span>
      <span className="notice-meta">
        <span className="notice-time-desktop">{timeAgoLong(item.date)}</span>
        <span
          className={item.dot === "orange" ? "notice-dot" : "notice-dot notice-dot-read"}
          aria-hidden="true"
        />
=======

      <span className="notice-content">
        <span className="notice-title">{item.title}</span>
        <span className="notice-text">{item.text}</span>

        <span className="notice-time-mobile">
          <RelativeTime date={item.date} />
        </span>
      </span>

      <span className="notice-meta">
        <span className="notice-time-desktop">
          <RelativeTime date={item.date} />
        </span>

        <span
          className={
            item.dot === "orange"
              ? "notice-dot"
              : "notice-dot notice-dot-read"
          }
          aria-hidden="true"
        />

>>>>>>> Stashed changes
        <span className="notice-chevron" aria-hidden="true">
          ›
        </span>
      </span>
    </>
  );
}

const FILTERS = [
<<<<<<< Updated upstream
  { value: undefined, href: "/avisos", desktop: "Todas", mobile: "Todas", className: "" },
=======
  {
    value: undefined,
    href: "/avisos",
    desktop: "Todas",
    mobile: "Todas",
    className: "",
  },
>>>>>>> Stashed changes
  {
    value: "coincidencias",
    href: "/avisos?filtro=coincidencias",
    desktop: "Coincidencias",
    mobile: "Coincidencias",
    className: "",
  },
  {
    value: "avistamientos",
    href: "/avisos?filtro=avistamientos",
    desktop: "Avistamientos",
    mobile: "Avistamientos",
    className: "filter-last",
  },
  {
    value: "actualizaciones",
    href: "/avisos?filtro=actualizaciones",
    desktop: "Actualizaciones",
    mobile: "Actualización",
    className: "filter-third",
  },
];

const KIND_BY_FILTER: Record<string, Kind> = {
  coincidencias: "coincidencia",
  avistamientos: "avistamiento",
  actualizaciones: "actualizacion",
};

type NoticesPageProps = {
  searchParams: Promise<{ filtro?: string; notice?: string }>;
};

<<<<<<< Updated upstream
export default async function NoticesPage({ searchParams }: NoticesPageProps) {
  const { filtro, notice } = await searchParams;
  const selected = filtro && KIND_BY_FILTER[filtro] ? filtro : undefined;

  const [notificationsResponse, cluesResponse, mineResponse] = await Promise.all([
    apiFetch("/notifications"),
    apiFetch("/clues"),
    apiFetch("/reports/mine"),
  ]);
  if (notificationsResponse?.status === 401) redirect("/login");

  const notificationsData = notificationsResponse?.ok
    ? await notificationsResponse.json().catch(() => null)
    : null;
  const cluesData = cluesResponse?.ok ? await cluesResponse.json().catch(() => null) : null;
  const mineData = mineResponse?.ok ? await mineResponse.json().catch(() => null) : null;

  const notifications: Notification[] | null = Array.isArray(notificationsData)
    ? notificationsData
    : null;
  const myReportIds = new Set<number>(
    Array.isArray(mineData) ? mineData.map((report: Report) => report.id) : [],
  );
=======
export default async function NoticesPage({
  searchParams,
}: NoticesPageProps) {
  const { filtro, notice } = await searchParams;

  const selected =
    filtro && KIND_BY_FILTER[filtro] ? filtro : undefined;

  const [notificationsResponse, cluesResponse, mineResponse] =
    await Promise.all([
      apiFetch("/notifications"),
      apiFetch("/clues"),
      apiFetch("/reports/mine"),
    ]);

  if (
    notificationsResponse.status === 401 ||
    cluesResponse.status === 401 ||
    mineResponse.status === 401
  ) {
    redirect("/login");
  }

  const notificationsData = notificationsResponse.ok
    ? await notificationsResponse.json().catch(() => null)
    : null;

  const cluesData = cluesResponse.ok
    ? await cluesResponse.json().catch(() => null)
    : null;

  const mineData = mineResponse.ok
    ? await mineResponse.json().catch(() => null)
    : null;

  const notifications: Notification[] | null = Array.isArray(
    notificationsData
  )
    ? notificationsData
    : null;

  const myReportIds = new Set<number>(
    Array.isArray(mineData)
      ? mineData.map((report: Report) => report.id)
      : []
  );

>>>>>>> Stashed changes
  const clues: Clue[] = Array.isArray(cluesData) ? cluesData : [];

  const items: NoticeItem[] = [];

<<<<<<< Updated upstream
=======
  // Notificaciones de coincidencias y actualizaciones.

  // Notificaciones de coincidencias y actualizaciones.
>>>>>>> Stashed changes
  for (const notification of notifications ?? []) {
    const status = notification.match?.status;
    const percentage = notification.match?.similarityPercentage;

<<<<<<< Updated upstream
=======
    console.log("FECHA DEL AVISO:", notification.createdAt);

    console.log(
      "MINUTOS TRANSCURRIDOS:",
      (Date.now() - new Date(notification.createdAt).getTime()) / 60000
    );

>>>>>>> Stashed changes
    if (status === "confirmada" || status === "descartada") {
      items.push({
        key: `n-${notification.id}`,
        kind: "actualizacion",
        title: "Actualización de estado",
<<<<<<< Updated upstream
        text: `Tu coincidencia${percentage !== undefined ? ` del ${percentage}%` : ""} ahora está ${status}.`,
=======
        text: `Tu coincidencia${
          percentage !== undefined ? ` del ${percentage}%` : ""
        } ahora está ${status}.`,
>>>>>>> Stashed changes
        date: notification.createdAt,
        dot: notification.isRead ? "gray" : "orange",
        notificationId: notification.id,
        matchId: notification.match?.id,
      });
    } else {
      items.push({
        key: `n-${notification.id}`,
        kind: "coincidencia",
        title: "Nueva coincidencia encontrada",
        text: notification.message,
        date: notification.createdAt,
        dot: notification.isRead ? "gray" : "orange",
        notificationId: notification.id,
        matchId: notification.match?.id,
      });
    }
  }

<<<<<<< Updated upstream
  for (const clue of clues) {
    if (!myReportIds.has(clue.report.id)) continue;
    items.push({
      key: `c-${clue.id}`,
      kind: "avistamiento",
      title: "Nuevo avistamiento",
      text: `Se registró un avistamiento cerca de ${clue.location}.`,
      date: clue.createdAt,
      dot: "orange",
      href: `/avistamientos/${clue.id}`,
    });
  }

  items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const visible = selected ? items.filter((item) => item.kind === KIND_BY_FILTER[selected]) : items;
=======
  // Avisos de nuevos avistamientos en reportes propios.
for (const clue of clues) {
  if (!myReportIds.has(clue.report.id)) continue;

  console.log("FECHA DEL AVISTAMIENTO:", clue.createdAt);

  console.log(
    "MINUTOS TRANSCURRIDOS:",
    (Date.now() - new Date(clue.createdAt).getTime()) / 60000
  );

  items.push({
    key: `c-${clue.id}`,
    kind: "avistamiento",
    title: "Nuevo avistamiento",
    text: `Se registró un avistamiento cerca de ${clue.location}.`,
    date: clue.createdAt,
    dot: "orange",
    href: `/avistamientos/${clue.id}`,
  });
}
  // Ordenar del más reciente al más antiguo.
  items.sort(
    (a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const visible = selected
    ? items.filter(
        (item) => item.kind === KIND_BY_FILTER[selected]
      )
    : items;
>>>>>>> Stashed changes

  return (
    <main className="feed-page screen-page notice-page">
      <PageBanner
        className="screen-banner"
        title={
          <>
            <span className="only-desktop">Avisos</span>
            <span className="only-mobile">Notificaciones</span>
          </>
        }
        subtitle="Mantente al tanto de las novedades sobre tus reportes y la comunidad."
<<<<<<< Updated upstream
        image={{ src: "/images/avisos/banner.png", width: 620, height: 330 }}
      />

      <div className="feed-container screen notice-screen">
        <nav className="filters notice-filters" aria-label="Filtrar avisos">
          {FILTERS.map((filter) => {
            const active = filter.value === selected;
=======
        image={{
          src: "/images/avisos/banner.png",
          width: 620,
          height: 330,
        }}
      />

      <div className="feed-container screen notice-screen">
        <nav
          className="filters notice-filters"
          aria-label="Filtrar avisos"
        >
          {FILTERS.map((filter) => {
            const active = filter.value === selected;

>>>>>>> Stashed changes
            return (
              <Link
                key={filter.href}
                href={filter.href}
                aria-current={active ? "page" : undefined}
<<<<<<< Updated upstream
                className={`filter ${active ? "filter-active" : ""} ${filter.className}`}
              >
                <span className="only-desktop">{filter.desktop}</span>
                <span className="only-mobile">{filter.mobile}</span>
=======
                className={`filter ${
                  active ? "filter-active" : ""
                } ${filter.className}`}
              >
                <span className="only-desktop">
                  {filter.desktop}
                </span>
                <span className="only-mobile">
                  {filter.mobile}
                </span>
>>>>>>> Stashed changes
              </Link>
            );
          })}
        </nav>

<<<<<<< Updated upstream
        {notice === "leido" && <AlertMessage message="Aviso marcado como leído." tone="info" />}
        {notifications === null && <AlertMessage message="No se pudieron consultar los avisos." />}
=======
        {notice === "leido" && (
          <AlertMessage
            message="Aviso marcado como leído."
            tone="info"
          />
        )}

        {notifications === null && (
          <AlertMessage message="No se pudieron consultar los avisos." />
        )}

>>>>>>> Stashed changes
        {notifications !== null && visible.length === 0 && (
          <EmptyState message="No hay avisos para mostrar." />
        )}

        {visible.length > 0 && (
          <ul className="notice-list">
            {visible.map((item) => (
              <li key={item.key}>
                {item.notificationId ? (
                  <form action={openNotification}>
<<<<<<< Updated upstream
                    <input type="hidden" name="notificationId" value={item.notificationId} />
                    <input type="hidden" name="matchId" value={item.matchId ?? ""} />
                    <button type="submit" className="notice-card">
=======
                    <input
                      type="hidden"
                      name="notificationId"
                      value={item.notificationId}
                    />

                    <input
                      type="hidden"
                      name="matchId"
                      value={item.matchId ?? ""}
                    />

                    <button
                      type="submit"
                      className="notice-card"
                    >
>>>>>>> Stashed changes
                      <NoticeBody item={item} />
                    </button>
                  </form>
                ) : (
<<<<<<< Updated upstream
                  <Link href={item.href ?? "/avisos"} className="notice-card">
=======
                  <Link
                    href={item.href ?? "/avisos"}
                    className="notice-card"
                  >
>>>>>>> Stashed changes
                    <NoticeBody item={item} />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Image
        src="/images/avisos/loro.png"
        alt=""
        width={411}
        height={548}
        className="notice-hero"
      />
    </main>
  );
<<<<<<< Updated upstream
}
=======
}
>>>>>>> Stashed changes
