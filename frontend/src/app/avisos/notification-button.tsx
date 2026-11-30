"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { markNotificationReadAction } from "@/app/actions/notifications";
import { useSessionStore } from "@/stores/session-store";

type Props = {
  notificationId: number;
  href: string;
  isRead: boolean;
  children: ReactNode;
};

export function NotificationButton({
  notificationId,
  href,
  isRead,
  children,
}: Props) {
  const router = useRouter();
  const decrement = useSessionStore((store) => store.decrementUnreadCount);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleOpen() {
    if (pending) return;
    setPending(true);
    setError("");

    try {
      const result = await markNotificationReadAction(notificationId);
      if (!result.ok) {
        setError(result.error ?? "No se pudo abrir el aviso.");
        return;
      }

      // El backend confirmó el cambio; actualizamos inmediatamente ambos badges.
      if (!isRead) decrement();
      router.push(href);
      router.refresh();
    } catch {
      setError("No se pudo conectar. Intenta nuevamente.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        data-notification-id={notificationId}
        className="notice-card"
        onClick={handleOpen}
        disabled={pending}
        aria-busy={pending}
      >
        {children}
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
