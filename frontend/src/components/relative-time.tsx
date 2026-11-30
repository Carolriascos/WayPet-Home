
"use client";

import { useEffect, useState } from "react";

function getRelativeTime(date: string): string {
  const dateInMs = new Date(date).getTime();

  if (!Number.isFinite(dateInMs)) {
    return "Fecha no disponible";
  }

  const minutes = Math.max(
    0,
    Math.floor((Date.now() - dateInMs) / 60000)
  );

  if (minutes < 1) return "Hace un momento";

  if (minutes < 60) {
    return `Hace ${minutes} ${minutes === 1 ? "minuto" : "minutos"}`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `Hace ${hours} ${hours === 1 ? "hora" : "horas"}`;
  }

  const days = Math.floor(hours / 24);

  return `Hace ${days} ${days === 1 ? "día" : "días"}`;
}

export default function RelativeTime({
  date,
}: {
  date: string;
}) {
  const [time, setTime] = useState(() => getRelativeTime(date));

  useEffect(() => {
    const updateTime = () => {
      setTime(getRelativeTime(date));
    };

    updateTime();

    const interval = window.setInterval(updateTime, 10000);

    return () => window.clearInterval(interval);
  }, [date]);

  return <>{time}</>;
}
