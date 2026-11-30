"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiFetchSafe } from "@/lib/waypet-api";

export type ProfileActionState = {
  error: string;
};

export async function updateProfileAction(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!name || !email || !phone) {
    return { error: "Nombre, correo y teléfono son obligatorios." };
  }

  if (description.length > 300) {
    return { error: "La descripción admite máximo 300 caracteres." };
  }

  // La contraseña es opcional: si se deja vacía, no se cambia.
  if (password || confirmPassword) {
    if (password.length < 8 || password.length > 15) {
      return { error: "La contraseña debe tener entre 8 y 15 caracteres." };
    }
    if (!/^[A-Za-z0-9 _-]+$/.test(password)) {
      return {
        error: "La contraseña solo puede tener letras, números, espacios y guiones.",
      };
    }
    if (password !== confirmPassword) {
      return { error: "Las contraseñas no coinciden." };
    }
  }

  const body: Record<string, string> = { name, email, phone, description };
  if (password) body.password = password;

  const response = await apiFetchSafe("/auth/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response) {
    return {
      error: "No fue posible conectar con el servidor. Inténtalo nuevamente.",
    };
  }

  if (!response.ok) {
    if (response.status === 409) {
      return { error: "Este correo ya está registrado por otra cuenta." };
    }

    const data = (await response.json().catch(() => null)) as {
      message?: string | string[];
    } | null;

    if (Array.isArray(data?.message)) return { error: data.message.join(", ") };
    if (data?.message) return { error: data.message };
    return { error: "No se pudo guardar el perfil. Inténtalo nuevamente." };
  }

  revalidatePath("/", "layout");
  redirect("/perfil?actualizado=1");
}