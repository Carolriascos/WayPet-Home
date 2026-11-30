import { apiFetchOptional } from "@/lib/waypet-api";
import type { Notification } from "@/types/notification";

export async function getUnreadCount(): Promise<number> {
  const response = await apiFetchOptional("/notifications");
  if (!response?.ok) return 0;

<<<<<<< Updated upstream
  const data = await response.json().catch(() => null);
  if (!Array.isArray(data)) return 0;

  return (data as Notification[]).filter((notification) => !notification.isRead).length;
}
=======
  const data: unknown = await response.json().catch(() => null);
  if (!Array.isArray(data)) return 0;

  return (data as Notification[]).reduce(
    (total, notification) => total + (notification?.isRead === false ? 1 : 0),
    0,
  );
}
>>>>>>> Stashed changes
