"use client";

import { useState, type FormEvent } from "react";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (mode === "register" && password !== form.get("password-confirm")) {
      setError("Las contraseñas no coinciden. Revisalas e intentá nuevamente.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password,
        }),
      });
      const body: unknown = await response.json().catch(() => null);
      const payload =
        typeof body === "object" && body !== null
          ? (body as { error?: unknown; user?: unknown })
          : null;
      if (!response.ok) {
        setError(
          typeof payload?.error === "string" && payload.error.trim()
            ? payload.error
            : `No se pudo ${mode === "login" ? "iniciar sesión" : "crear la cuenta"} (código ${response.status}).`,
        );
        return;
      }
      if (
        typeof payload?.user !== "object" ||
        payload.user === null ||
        typeof (payload.user as { email?: unknown }).email !== "string"
      ) {
        setError(
          `El servidor respondió inesperadamente (código ${response.status}). Intentá nuevamente.`,
        );
        return;
      }
      window.location.replace("/");
    } catch {
      setError(
        "No pudimos conectar con CineClub. Revisá tu conexión y que el servidor esté encendido, e intentá nuevamente.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <div className="auth-field">
        <label htmlFor="email">Correo electrónico</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nombre@correo.com"
          required
          maxLength={254}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "auth-error" : undefined}
          onChange={() => error && setError("")}
        />
      </div>

      <div className="auth-field">
        <label htmlFor="password">Contraseña</label>
        <div className="auth-password-wrap">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            placeholder={
              mode === "login" ? "Tu contraseña" : "Creá una contraseña"
            }
            required
            minLength={10}
            maxLength={128}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `auth-error${mode === "register" ? " password-hint" : ""}`
                : mode === "register"
                  ? "password-hint"
                  : undefined
            }
            onChange={() => error && setError("")}
          />
          <button
            aria-label={
              showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            aria-pressed={showPassword}
            className="auth-password-toggle"
            onClick={() => setShowPassword((visible) => !visible)}
            type="button"
          >
            {showPassword ? "Ocultar" : "Mostrar"}
          </button>
        </div>
      </div>

      {mode === "register" && (
        <>
          <p id="password-hint" className="form-hint">
            Usá al menos 10 caracteres.
          </p>
          <div className="auth-field">
            <label htmlFor="password-confirm">Confirmar contraseña</label>
            <input
              id="password-confirm"
              name="password-confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repetí tu contraseña"
              required
              minLength={10}
              maxLength={128}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "auth-error" : undefined}
              onChange={() => error && setError("")}
            />
          </div>
        </>
      )}
      {error && (
        <p id="auth-error" role="alert" className="form-error">
          {error}
        </p>
      )}
      <button
        className="button button-primary"
        type="submit"
        disabled={pending}
      >
        {pending
          ? "Verificando…"
          : mode === "login"
            ? "Iniciar sesión"
            : "Crear mi cuenta"}
      </button>
    </form>
  );
}
