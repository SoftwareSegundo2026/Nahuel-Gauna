import Link from "next/link";
import { MobileNav } from "@/components/MobileNav";

export default function ForbiddenPage() {
  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">ACCESO RESTRINGIDO</p>
        <h1>Esta sala es solo para administración.</h1>
        <p>La cuenta no tiene permisos para ver esta sección.</p>
        <Link className="button button-primary" href="/">
          Volver
        </Link>
      </section>
      <MobileNav active="profile" />
    </main>
  );
}
