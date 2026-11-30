"use server";

import { revalidatePath } from "next/cache";
import { apiFetchSafe } from "@/lib/waypet-api";

type MarkReadResult = { ok: boolean; error?: string };

export async function markNotificationReadAction(
  notificationId: number,
): Promise<MarkReadResult> {
  if (!Number.isSafeInteger(notificationId) || notificationId < 1) {
    return { ok: false, error: "Aviso inválido." };
  }

  const response = await apiFetchSafe(`/notifications/${notificationId}/read`, {
    method: "PATCH",
  });

  if (!response?.ok) {
    return { ok: false, error: "No se pudo marcar el aviso como leído." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/avisos");
  return { ok: true };
}
