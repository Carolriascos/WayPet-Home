
"use client";

import { useActionState } from "react";

import {
  deleteClueAction,
  updateClueAction,
} from "@/app/actions/clues-management";

import styles from "./page.module.css";

type ClueFields = {
  id: number;
  description: string;
  location: string;
  localDate: string;
};

const initialState = {
  error: "",
};

export function EditClueForm({
  id,
  description,
  location,
  localDate,
}: ClueFields) {
  const [state, action, pending] = useActionState(
    updateClueAction,
    initialState
  );

  return (
    <form action={action} className={styles.manageForm}>
      <input
        type="hidden"
        name="id"
        value={id}
      />

      <label htmlFor="edit-location">
        Ubicación
      </label>

      <input
        id="edit-location"
        name="location"
        defaultValue={location}
        minLength={3}
        maxLength={200}
        required
      />

      <label htmlFor="edit-sightedAt">
        Fecha y hora
      </label>

      <input
        id="edit-sightedAt"
        name="sightedAt"
        type="datetime-local"
        defaultValue={localDate}
        required
      />

      <label htmlFor="edit-description">
        Descripción
      </label>

      <textarea
        id="edit-description"
        name="description"
        defaultValue={description}
        minLength={10}
        maxLength={500}
        rows={4}
        required
      />

      {state.error && (
        <p
          role="alert"
          className={styles.manageError}
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className={styles.saveButton}
      >
        {pending ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}

export function DeleteClueForm({
  id,
}: {
  id: number;
}) {
  return (
    <form
      action={deleteClueAction}
      className={styles.deleteForm}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          "¿Eliminar definitivamente este avistamiento?"
        );

        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <input
        type="hidden"
        name="id"
        value={id}
      />

      <button
        type="submit"
        className={styles.deleteButton}
      >
        Eliminar avistamiento
      </button>
    </form>
  );
}
