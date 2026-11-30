"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { updateProfileAction } from "@/app/actions/profile";
import styles from "./editar.module.css";

type EditProfileFormProps = {
  initial: {
    name: string;
    email: string;
    phone: string;
    description: string;
  };
};

const initialState = { error: "" };

function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
      {!open && <path d="M4 4l16 16" />}
    </svg>
  );
}

function PasswordField({
  name,
  label,
  placeholder,
}: {
  name: string;
  label: string;
  placeholder: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className={styles.field}>
      <span>{label}</span>
      <div className={styles.passwordWrap}>
        <input
          type={visible ? "text" : "password"}
          name={name}
          placeholder={placeholder}
          autoComplete="new-password"
          minLength={8}
          maxLength={15}
          pattern="[A-Za-z0-9 _\-]{8,15}"
          title="Usa entre 8 y 15 caracteres: letras, números, espacios o guiones."
        />
        <button
          type="button"
          className={styles.eye}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        >
          <EyeIcon open={visible} />
        </button>
      </div>
    </label>
  );
}

export default function EditProfileForm({ initial }: EditProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    initialState
  );

  return (
    <form action={formAction} className={styles.card}>
      <div className={styles.top}>
        <Image
          src="/images/avatar.png"
          alt="Avatar del usuario"
          width={148}
          height={148}
          className={styles.avatar}
        />

        <div className={styles.topRight}>
          <h2>{initial.name || "Mi cuenta"}</h2>
          <button type="submit" className={styles.save} disabled={isPending}>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <path d="M17 21v-8H7v8M7 3v5h8" />
            </svg>
            {isPending ? "Guardando..." : "Guardar Cambios"}
          </button>
        </div>
      </div>

      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}

      <div className={styles.grid}>
        <label className={styles.field}>
          <span>Nombre Completo</span>
          <input
            type="text"
            name="name"
            defaultValue={initial.name}
            autoComplete="name"
            maxLength={100}
            required
          />
        </label>

        <label className={styles.field}>
          <span>Correo Electrónico</span>
          <input
            type="email"
            name="email"
            defaultValue={initial.email}
            autoComplete="email"
            maxLength={200}
            required
          />
        </label>

        <PasswordField
          name="password"
          label="Contraseña nueva"
          placeholder="Déjala vacía para no cambiarla"
        />

        <label className={styles.field}>
          <span>Número de Teléfono</span>
          <input
            type="tel"
            name="phone"
            defaultValue={initial.phone}
            autoComplete="tel"
            maxLength={20}
            required
          />
        </label>

        <PasswordField
          name="confirmPassword"
          label="Confirmar Contraseña"
          placeholder="Repite la contraseña nueva"
        />

        <label className={styles.field}>
          <span>Descripción</span>
          <input
            type="text"
            name="description"
            defaultValue={initial.description}
            maxLength={300}
            placeholder="Cuéntanos algo sobre ti"
          />
        </label>
      </div>
    </form>
  );
}