import { apiFetchOptional } from "@/lib/waypet-api";

export async function getUnreadCount(): Promise<number> {
  const response = await apiFetchOptional("/notifications");
  if (!response?.ok) return 0;

  const data: unknown = await response.json().catch(() => null);
  if (!Array.isArray(data)) return 0;

  return data.reduce<number>((total, item: unknown) => {
    if (typeof item !== "object" || item === null) return total;
    return total + ("isRead" in item && item.isRead === false ? 1 : 0);
  }, 0);
}
