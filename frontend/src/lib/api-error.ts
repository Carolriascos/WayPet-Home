
export function getApiErrorMessage(
  data: unknown,
  fallback = "Ocurrió un error. Inténtalo nuevamente."
): string {
  if (!data || typeof data !== "object" || !("message" in data)) {
    return fallback;
  }

  const message = data.message;

  if (typeof message === "string" && message.trim()) {
    return message;
  }

  if (Array.isArray(message)) {
    const messages = message.filter(
      (item): item is string =>
        typeof item === "string" && item.trim().length > 0
    );

    if (messages.length > 0) {
      return messages.join(", ");
    }
  }

  return fallback;
}
