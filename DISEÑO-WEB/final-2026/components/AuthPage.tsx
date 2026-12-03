import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { CineClubLogo } from "@/components/CineClubLogo";
import { MobileNav } from "@/components/MobileNav";

type AuthMode = "login" | "register";

export function AuthPage({ mode }: { mode: AuthMode }) {
  const isRegister = mode === "register";

  return (
    <main className="auth-page">
      <section className="auth-story" aria-label="CineClub Bolívar">
        <CineClubLogo className="auth-brand" />

        <div className="auth-story-copy">
          <p className="auth-kicker">
            <span /> CINECLUB · BOLÍVAR
          </p>
          <h1>
            Las historias se disfrutan mejor <em>juntos.</em>
          </h1>
          <p>
            {isRegister
              ? "Creá tu cuenta y preparate para elegir tu próxima película y tus butacas favoritas."
              : "Volvé a tu lugar en la sala. Tus entradas y próximas funciones te esperan."}
          </p>
          <div className="auth-story-art" aria-hidden="true">
            <span className="auth-orbit auth-orbit-one" />
            <span className="auth-orbit auth-orbit-two" />
            <span className="auth-film-card">
              <svg viewBox="0 0 112 112" fill="none">
                <rect x="17" y="17" width="78" height="78" rx="22" />
                <path d="m45 37 31 19-31 19V37Z" />
                <path d="M17 39h13m-13 17h13m-13 17h13M82 39h13M82 56h13m-13 17h13" />
              </svg>
            </span>
            <span className="auth-art-star auth-art-star-one">✦</span>
            <span className="auth-art-star auth-art-star-two">✧</span>
          </div>
        </div>
        <p className="auth-story-footer">Una sala para encontrarnos.</p>
      </section>

      <section className="auth-main">
        <div className="auth-mobile-brand-wrap">
          <CineClubLogo className="auth-brand" />
        </div>

        <div className="auth-card">
          {isRegister && (
            <>
              <div className="auth-card-icon" aria-hidden="true">
                ✦
              </div>
              <p className="auth-kicker">SUMATE AL CLUB</p>
            </>
          )}
          <h2>{isRegister ? "Creá tu cuenta" : "Iniciá sesión"}</h2>
          <p className="auth-intro">
            {isRegister
              ? "Un paso más cerca de tu próxima película."
              : "Ingresá tus datos para continuar."}
          </p>

          <AuthForm mode={mode} />

          <p className="auth-switch">
            {isRegister ? "¿Ya tenés cuenta?" : "¿Todavía no tenés cuenta?"}{" "}
            <Link href={isRegister ? "/login" : "/register"}>
              {isRegister ? "Iniciá sesión" : "Crear cuenta"}
            </Link>
          </p>
          <Link className="auth-back" href="/">
            Volver
          </Link>
        </div>

        <p className="auth-legal">
          Al continuar, tus datos se usan únicamente para gestionar tu cuenta y
          tus entradas.
        </p>
      </section>
      <MobileNav active="profile" />
    </main>
  );
}
