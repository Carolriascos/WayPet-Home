"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import styles from "./report-photo.module.css";
import { createReportAction, type ReportFormState } from "@/app/actions/reports";
import { SEX_OPTIONS, SIZE_OPTIONS } from "@/lib/report-options";

const initialState: ReportFormState = { error: "", values: {} };
const MAX_PHOTO_SIZE = 4 * 1024 * 1024; // 4 MB, por compatibilidad con Vercel.
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];


export default function ReportForm({ today }: { today: string }) {
  const [state, formAction, isPending] = useActionState(createReportAction, initialState);
  const v = state.values;
  const photoInput = useRef<HTMLInputElement>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");

  useEffect(() => {
    if (!selectedPhoto) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(selectedPhoto);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedPhoto]);

  function onPhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0] ?? null;
    setPhotoError("");

    if (!file) {
      setSelectedPhoto(null);
      return;
    }
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setPhotoError("Elige una imagen JPG, PNG, WEBP o GIF.");
      event.currentTarget.value = "";
      setSelectedPhoto(null);
      return;
    }
    if (file.size > MAX_PHOTO_SIZE) {
      setPhotoError("La imagen no puede superar los 4 MB.");
      event.currentTarget.value = "";
      setSelectedPhoto(null);
      return;
    }
    setSelectedPhoto(file);
  }

  function removePhoto() {
    setSelectedPhoto(null);
    setPhotoError("");
    if (photoInput.current) photoInput.current.value = "";
  }

  return (
    <form action={formAction} className="form">
      <label className="field">
        <span>Tipo de reporte</span>
        <select name="type" defaultValue={v.type ?? "perdida"} required>
          <option value="perdida">Mascota perdida</option>
          <option value="encontrada">Mascota encontrada</option>
        </select>
      </label>

      <div className="two-cols">
        <label className="field">
          <span>Especie</span>
          <input name="species" defaultValue={v.species} placeholder="Perro, gato…" maxLength={50} required />
        </label>
        <label className="field">
          <span>Nombre (opcional)</span>
          <input name="petName" defaultValue={v.petName} maxLength={100} />
        </label>
      </div>

      <div className="two-cols">
        <label className="field">
          <span>Raza</span>
          <input name="breed" defaultValue={v.breed} placeholder="Labrador, criolla…" maxLength={100} required />
        </label>
        <label className="field">
          <span>Color</span>
          <input name="color" defaultValue={v.color} maxLength={50} required />
        </label>
      </div>

      <div className="two-cols">
        <label className="field">
          <span>Sexo</span>
          <select name="sex" defaultValue={v.sex ?? ""} required>
            <option value="" disabled>Selecciona…</option>
            {SEX_OPTIONS.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Tamaño</span>
          <select name="size" defaultValue={v.size ?? ""} required>
            <option value="" disabled>Selecciona…</option>
            {SIZE_OPTIONS.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="field">
        <span>Señas particulares (opcional)</span>
        <input name="signs" defaultValue={v.signs} placeholder="Collar azul, mancha en el ojo…" maxLength={200} />
      </label>

      <label className="field">
        <span>Descripción</span>
        <textarea name="description" defaultValue={v.description} rows={4} required />
      </label>

      <div className="two-cols">
        <label className="field">
          <span>Ubicación</span>
          <input name="location" defaultValue={v.location} placeholder="Barrio o dirección" maxLength={200} required />
        </label>
        <label className="field">
          <span>Fecha</span>
          <input type="date" name="eventDate" defaultValue={v.eventDate} max={today} required />
        </label>
      </div>

      <section className={styles.photoSection} aria-labelledby="report-photo-title">
        <h2 id="report-photo-title" className={styles.title}>Fotografía de la mascota (opcional)</h2>
        <p className={styles.help}>Sube una imagen desde tu dispositivo. Formatos JPG, PNG, WEBP o GIF; máximo 4 MB.</p>
        <div className={styles.photoContainer}>
          <div className={styles.preview}>
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="Vista previa de la mascota" />
            ) : (
              <span className={styles.placeholder} aria-hidden="true">📷</span>
            )}
          </div>
          <div className={styles.actions}>
            <label htmlFor="report-photo" className={styles.pickButton}>
              {selectedPhoto ? "Cambiar fotografía" : "Seleccionar fotografía"}
            </label>
            <input
              id="report-photo"
              ref={photoInput}
              className={styles.visuallyHidden}
              type="file"
              name="photo"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={onPhotoChange}
              aria-describedby={photoError ? "report-photo-error" : "report-photo-help"}
            />
            <small id="report-photo-help" className={styles.fileName}>
              {selectedPhoto ? selectedPhoto.name : "No has seleccionado ninguna imagen."}
            </small>
            {selectedPhoto && (
              <button type="button" className={styles.removeButton} onClick={removePhoto}>
                Quitar fotografía
              </button>
            )}
            {photoError && <p id="report-photo-error" className={styles.error} role="alert">{photoError}</p>}
          </div>
        </div>
      </section>

      {state.error && (
        <p className="alert alert-error" role="alert">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={isPending || !!photoError}>
        {isPending ? "Enviando…" : "Publicar reporte"}
      </button>
    </form>
  );
}