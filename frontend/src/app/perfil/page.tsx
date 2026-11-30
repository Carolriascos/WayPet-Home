import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertMessage } from "@/components/ui/ui";
import { getCurrentUser } from "@/lib/waypet-api";
import styles from "./page.module.css";
import { logoutAction } from "@/app/actions/auth";

type PerfilPageProps = {
  searchParams: Promise<{ actualizado?: string }>;
};

export default async function PerfilPage({ searchParams }: PerfilPageProps) {
  const { actualizado } = await searchParams;
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const roleLabel =
    user.role === "administrador"
      ? "Administrador"
      : user.role === "usuario"
        ? "Usuario"
        : user.role;

  return (
    <main className={styles.page}>
      <div className={styles.heading}>
        <Link href="/" className={styles.backLink}>
          ← Volver al inicio
        </Link>

        <h1>Mi perfil</h1>
        <p>Consulta la información de tu cuenta en WayPet Home.</p>
      </div>

      {actualizado === "1" && (
        <AlertMessage message="Tu perfil se actualizó correctamente." tone="info" />
      )}

      <section className={styles.card}>
        <div className={styles.identity}>
          <Image
            src="/images/avatar.png"
            alt="Avatar del usuario"
            width={92}
            height={92}
            className={styles.avatar}
          />

          <div className={styles.identityText}>
            <h2>{user.name || "Mi cuenta"}</h2>
            <span className={styles.roleBadge}>{roleLabel}</span>
          </div>

          <Link href="/perfil/editar" className={styles.editButton}>
            Editar perfil
          </Link>
        </div>

        <div className={styles.information}>
          <div className={styles.field}>
            <span className={styles.label}>Correo electrónico</span>
            <p>{user.email}</p>
          </div>

          <div className={styles.field}>
            <span className={styles.label}>Número de teléfono</span>
            <p>{user.phone || "Sin registrar"}</p>
          </div>

          <div className={`${styles.field} ${styles.fieldWide}`}>
            <span className={styles.label}>Descripción</span>
            <p className={user.description ? undefined : styles.empty}>
              {user.description || "Aún no has agregado una descripción."}
            </p>
          </div>
        </div>
      </section>

      <form action={logoutAction} className={styles.logoutForm}>
        <button type="submit" className={styles.logoutButton}>
          Cerrar sesión
        </button>
      </form>
    </main>
  );
}