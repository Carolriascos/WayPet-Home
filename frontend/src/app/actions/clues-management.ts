
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiFetchSafe } from "@/lib/waypet-api";

export type ClueActionState = {
  error: string;
};

function value(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

async function apiError(
  response: Response | null
): Promise<string> {
  if (!response) {
    return "No fue posible conectar con el servidor.";
  }

  const data = (await response.json().catch(() => null)) as
    | { message?: string | string[] }
    | null;

  if (Array.isArray(data?.message)) {
    return data.message.join(", ");
  }

  return data?.message ?? "No se pudo actualizar el avistamiento.";
}

export async function updateClueAction(
  _previous: ClueActionState,
  formData: FormData
): Promise<ClueActionState> {
  const id = Number(value(formData, "id"));
  const description = value(formData, "description");
  const location = value(formData, "location");
  const sightedAt = value(formData, "sightedAt");

  if (!Number.isSafeInteger(id) || id < 1) {
    return { error: "Avistamiento inválido." };
  }

  if (description.length < 10 || description.length > 500) {
    return {
      error: "La descripción debe tener entre 10 y 500 caracteres.",
    };
  }

  if (location.length < 3 || location.length > 200) {
    return {
      error: "La ubicación debe tener entre 3 y 200 caracteres.",
    };
  }

  const parsedDate = new Date(`${sightedAt}:00-05:00`);

  if (!sightedAt || Number.isNaN(parsedDate.getTime())) {
    return {
      error: "Selecciona una fecha y hora válidas.",
    };
  }

  const response = await apiFetchSafe(`/clues/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      description,
      location,
      sightedAt: parsedDate.toISOString(),
    }),
  });

  if (!response?.ok) {
    return {
      error: await apiError(response),
    };
  }

  revalidatePath("/avistamientos");
  revalidatePath(`/avistamientos/${id}`);

  redirect(`/avistamientos/${id}?notice=actualizado`);
}

export async function deleteClueAction(
  formData: FormData
): Promise<void> {
  const id = Number(value(formData, "id"));

  if (!Number.isSafeInteger(id) || id < 1) {
    redirect("/avistamientos");
  }

  const response = await apiFetchSafe(`/clues/${id}`, {
    method: "DELETE",
  });

  if (!response?.ok) {
    redirect(`/avistamientos/${id}?notice=error-eliminar`);
  }

  revalidatePath("/avistamientos");

  redirect("/avistamientos?notice=eliminado");
}
