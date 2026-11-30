function minutesSince(isoDate: string) {
  return Math.max(0, Math.round((Date.now() - new Date(isoDate).getTime()) / 60000));
}

export function timeAgoShort(isoDate: string) {
  const minutes = minutesSince(isoDate);
  if (minutes < 60) return `hace ${Math.max(minutes, 1)} min`;
  if (minutes < 1440) return `hace ${Math.floor(minutes / 60)} h`;
  return `hace ${Math.floor(minutes / 1440)} d`;
}

export function timeAgoLong(isoDate: string) {
  const minutes = minutesSince(isoDate);
  if (minutes < 1) return "Hace un momento";
  if (minutes < 60) return `Hace ${minutes} ${minutes === 1 ? "minuto" : "minutos"}`;
  if (minutes < 1440) {
    const hours = Math.floor(minutes / 60);
    return `Hace ${hours} ${hours === 1 ? "hora" : "horas"}`;
  }
  const days = Math.floor(minutes / 1440);
  return `Hace ${days} ${days === 1 ? "día" : "días"}`;
}

export function formatShortDate(value: string) {
  return new Date(value)
    .toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" })
    .replace(/\./g, "");
}