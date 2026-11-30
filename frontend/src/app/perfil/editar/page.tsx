import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/waypet-api";
import EditProfileForm from "./edit-profile-form";
import styles from "./editar.module.css";

export default async function EditarPerfilPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className={styles.page}>
      <div className={styles.heading}>
        <h1>Editar Perfil</h1>
        <Link href="/perfil" className={styles.backButton}>
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Volver
        </Link>
      </div>

      <EditProfileForm
        initial={{
          name: user.name ?? "",
          email: user.email,
          phone: user.phone ?? "",
          description: user.description ?? "",
        }}
      />
    </main>
  );
}