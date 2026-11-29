
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/waypet-api";
import styles from "./page.module.css";

export default async function PerfilPage() {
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

      <section className={styles.card}>
        <div className={styles.identity}>
          <Image
            src="/images/avatar.png"
            alt="Avatar del usuario"
            width={92}
            height={92}
            className={styles.avatar}
          />

          <div>
            <h2>Mi cuenta</h2>
            <span className={styles.roleBadge}>
              {roleLabel}
            </span>
          </div>
        </div>

        <div className={styles.information}>
          <div className={styles.field}>
            <span className={styles.label}>
              Correo electrónico
            </span>
            <p>{user.email}</p>
          </div>

          <div className={styles.field}>
            <span className={styles.label}>
              Rol
            </span>
            <p>{roleLabel}</p>
          </div>

          <div className={styles.field}>
            <span className={styles.label}>
              Usuario No.
            </span>
            <p>#{user.id}</p>
          </div>
        </div>

        <p className={styles.notice}>
          Esta información es de solo lectura.
        </p>
      </section>
    </main>
  );
}