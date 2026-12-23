// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import { setSessionToken } from "@/lib/api";

const { Button, Input, Label, Switch } = UI;

const { Check } = Icons;

const PRODUCT = "Endpaper";
const MIN_PASSWORD = 8;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MODES = [
  { key: "sign-in", label: "Sign in" },
  { key: "register", label: "Create account" },
];

const COPY = {
  "sign-in": {
    heading: "Open your library",
    intro: "Your shelves, your read list, nobody else's. Sign in with the email you registered.",
    submit: "Sign in",
    busy: "Signing you in…",
    done: "Signed in. Opening your shelves.",
  },
  register: {
    heading: "Start your library",
    intro: "Two fields and you are shelving. An email to sign in with, a password only you know.",
    submit: "Create account",
    busy: "Setting up your library…",
    done: "Account created. Opening your shelves.",
  },
};

export default function Screen() {
  const navigate = useNavigate();
  const [mode, setMode] = React.useState("sign-in");
  const [email, setEmail] = React.useState("susan.raya@quorq.ai");
  const [password, setPassword] = React.useState("");
  const [reveal, setReveal] = React.useState(false);
  const [errors, setErrors] = React.useState({});
  const [status, setStatus] = React.useState("idle"); // idle | working | done
  const [notice, setNotice] = React.useState(true);

  const emailRef = React.useRef(null);
  const passwordRef = React.useRef(null);
  const timers = React.useRef([]);

  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const copy = COPY[mode];
  const busy = status === "working";
  const settled = status === "done";

  const switchMode = (next) => {
    if (next === mode || busy || settled) return;
    setMode(next);
    setErrors({});
    setPassword("");
    setReveal(false);
  };

  const submit = (event) => {
    event.preventDefault();
    if (busy || settled) return;
    const value = email.trim();
    const next = {};

    if (!value) {
      next.email =
        mode === "register"
          ? "Email and password are both required."
          : "Enter the email you registered with.";
    } else if (!EMAIL_RE.test(value)) {
      next.email = "That is not a complete email address. Check the @ and the domain.";
    }

    if (!password) {
      next.password =
        mode === "register" ? "Email and password are both required." : "Enter your password.";
    } else if (mode === "register" && password.length < MIN_PASSWORD) {
      next.password =
        "Use at least " + MIN_PASSWORD + " characters. You typed " + password.length + ".";
    }

    if (Object.keys(next).length) {
      setErrors(next);
      (next.email ? emailRef : passwordRef).current?.focus();
      return;
    }

    setErrors({});
    setStatus("working");

    if (mode === "register") {
      (async () => {
        try {
          const { response, error } = await api.POST("/auth/register", {
            body: { email: value, password },
          });
          if (response.status === 201) {
            setStatus("done");
            timers.current.push(setTimeout(() => navigate("library"), 900));
            return;
          }
          if (response.status === 409) {
            setStatus("idle");
            setErrors({
              email: "That email is already in use. Sign in with it instead.",
              offerSignIn: true,
            });
            emailRef.current?.focus();
            return;
          }
          if (response.status === 400) {
            setStatus("idle");
            setErrors({ form: "Email and password are both required." });
            emailRef.current?.focus();
            return;
          }
          setStatus("idle");
          setErrors({ form: error?.message || "Something went wrong. Try again." });
        } catch {
          setStatus("idle");
          setErrors({ form: "Something went wrong. Try again." });
        }
      })();
      return;
    }

    (async () => {
      try {
        const { response, data } = await api.POST("/auth/sign-in", {
          body: { email: value, password },
        });
        if (response.status === 200 && data) {
          setSessionToken(data.sessionToken);
          setStatus("done");
          timers.current.push(setTimeout(() => navigate("library"), 900));
          return;
        }
        setStatus("idle");
        setErrors({
          form: "That email and password do not match an account. Check both, then try again.",
        });
        passwordRef.current?.focus();
      } catch {
        setStatus("idle");
        setErrors({
          form: "That email and password do not match an account. Check both, then try again.",
        });
        passwordRef.current?.focus();
      }
    })();
  };

  const fieldStyle = (invalid) => ({
    borderRadius: 99,
    border: "1px solid " + (invalid ? "var(--ep-fg)" : "var(--ep-line)"),
    backgroundColor: "var(--ep-field)",
    color: "var(--ep-fg)",
    boxShadow: invalid ? "none" : "rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset",
  });

  const fieldClass =
    "ep-t h-[48px] w-full px-[21px] text-[16px] placeholder:text-[color:var(--ep-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ep-fg)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ep-surface)]";

  const ghostButton =
    "ep-t inline-flex items-center justify-center rounded-[99px] text-[15px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ep-fg)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ep-surface)]";

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        backgroundColor: brand.backgroundColor,
        color: brand.primaryColor,
        fontFamily: brand.fontBody,
        "--ep-fg": brand.primaryColor,
        "--ep-muted": brand.neutralColor,
        "--ep-line": "color-mix(in srgb, " + brand.primaryColor + " 14%, transparent)",
        "--ep-sunk": "color-mix(in srgb, " + brand.primaryColor + " 5%, transparent)",
        "--ep-surface": "color-mix(in srgb, white 74%, " + brand.backgroundColor + ")",
        "--ep-field": "color-mix(in srgb, white 86%, " + brand.backgroundColor + ")",
      }}
    >
      <style>{`
        @keyframes ep-rise { from { opacity: 0; transform: translateY(7px); } to { opacity: 1; transform: none; } }
        @keyframes ep-pulse { 0%, 100% { opacity: .3; } 50% { opacity: 1; } }
        .ep-rise { animation: ep-rise 360ms cubic-bezier(0.2, 0.75, 0.2, 1) both; }
        .ep-t { transition: background-color 200ms cubic-bezier(0.2,0.75,0.2,1), color 200ms cubic-bezier(0.2,0.75,0.2,1), border-color 200ms cubic-bezier(0.2,0.75,0.2,1), box-shadow 200ms cubic-bezier(0.2,0.75,0.2,1), opacity 200ms cubic-bezier(0.2,0.75,0.2,1); }
        .ep-pulse { animation: ep-pulse 1200ms cubic-bezier(0.2,0.75,0.2,1) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ep-rise, .ep-t, .ep-pulse { animation: none !important; transition: none !important; }
        }
      `}</style>

      <header
        className="flex items-center justify-between px-[21px] py-[16px]"
        style={{ borderBottom: "1px solid var(--ep-line)" }}
      >
        <div className="flex items-center gap-[12px]">
          <span
            aria-hidden="true"
            className="block h-[21px] w-[7px] rounded-[99px]"
            style={{ backgroundColor: brand.primaryColor }}
          />
          <span className="text-[16px] font-semibold tracking-tight">{PRODUCT}</span>
        </div>
        <span className="text-[15px]" style={{ color: "var(--ep-muted)" }}>
          Free to use
        </span>
      </header>

      <main className="flex flex-1 justify-center px-[21px] py-[36px]">
        <div className="w-full max-w-[460px]">
          {notice && (
            <div
              className="ep-rise mb-[21px] flex items-start gap-[12px] rounded-[99px] py-[12px] pl-[21px] pr-[7px]"
              style={{ backgroundColor: "var(--ep-sunk)", border: "1px solid var(--ep-line)" }}
            >
              <Icons.Clock
                className="mt-[3px] h-4 w-4 shrink-0"
                aria-hidden="true"
                style={{ color: "var(--ep-fg)" }}
              />
              <p className="flex-1 text-[15px] leading-[1.5]" style={{ color: "var(--ep-muted)" }}>
                Your session ended on 20 Dec. Sign in to get back to your shelves.
              </p>
              <button
                type="button"
                onClick={() => setNotice(false)}
                aria-label="Dismiss the session notice"
                className={ghostButton + " h-[44px] w-[44px] shrink-0 hover:bg-[var(--ep-sunk)]"}
              >
                <Icons.X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <h1 className="text-[35px] font-semibold leading-[1.15] tracking-tight">
            {copy.heading}
          </h1>
          <p
            className="mt-[12px] max-w-[42ch] text-[16px] leading-[1.55]"
            style={{ color: "var(--ep-muted)" }}
          >
            {copy.intro}
          </p>

          <section
            className="relative mt-[21px] overflow-hidden rounded-[32px] p-[21px] pl-[21px] sm:rounded-[50px] sm:p-[36px] sm:pl-[36px]"
            style={{
              backgroundColor: "var(--ep-surface)",
              border: "1px solid var(--ep-line)",
              boxShadow:
                "rgba(0, 0, 0, 0.05) 0px 1px 2px 0px, rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset",
            }}
          >
            <span
              aria-hidden="true"
              className="absolute bottom-[35px] left-0 top-[35px] w-[7px] rounded-r-[99px]"
              style={{ backgroundColor: brand.primaryColor }}
            />

            <h2 className="sr-only">
              {mode === "sign-in" ? "Sign in to Endpaper" : "Create an Endpaper account"}
            </h2>

            <div
              className="flex gap-[7px] rounded-[99px] p-[7px]"
              style={{ backgroundColor: "var(--ep-sunk)", border: "1px solid var(--ep-line)" }}
            >
              {MODES.map((m) => {
                const active = m.key === mode;
                return (
                  <button
                    key={m.key}
                    type="button"
                    aria-pressed={active}
                    disabled={busy || settled}
                    onClick={() => switchMode(m.key)}
                    className={
                      ghostButton +
                      " h-[44px] flex-1 disabled:cursor-not-allowed disabled:opacity-50"
                    }
                    style={
                      active
                        ? { backgroundColor: brand.primaryColor, color: brand.backgroundColor }
                        : { color: "var(--ep-muted)" }
                    }
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            {settled ? (
              <div className="ep-rise mt-[36px] flex items-start gap-[12px]" role="status">
                <Icons.CheckCircle
                  className="mt-[2px] h-5 w-5 shrink-0"
                  aria-hidden="true"
                  style={{ color: brand.primaryColor }}
                />
                <div>
                  <p className="text-[16px] font-medium">{copy.done}</p>
                  <p className="mt-[7px] text-[15px]" style={{ color: "var(--ep-muted)" }}>
                    Signed in as {email.trim()}.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="mt-[21px]">
                {errors.form && (
                  <div
                    role="alert"
                    className="ep-rise mb-[21px] flex items-start gap-[12px] rounded-[35px] p-[16px]"
                    style={{
                      backgroundColor: "var(--ep-sunk)",
                      border: "1px solid var(--ep-fg)",
                    }}
                  >
                    <Icons.AlertCircle className="mt-[2px] h-4 w-4 shrink-0" aria-hidden="true" />
                    <p className="text-[15px] leading-[1.5]">{errors.form}</p>
                  </div>
                )}

                <div>
                  <Label htmlFor="ep-email" className="block text-[15px] font-medium">
                    Email address
                  </Label>
                  <Input
                    id="ep-email"
                    ref={emailRef}
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    disabled={busy}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={errors.email ? "true" : undefined}
                    aria-describedby={errors.email ? "ep-email-error" : undefined}
                    className={fieldClass + " mt-[7px] disabled:opacity-60"}
                    style={fieldStyle(Boolean(errors.email))}
                  />
                  {errors.email && (
                    <p
                      id="ep-email-error"
                      className="ep-rise mt-[7px] flex flex-wrap items-center gap-[7px] px-[21px] text-[15px] leading-[1.5]"
                    >
                      <Icons.AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                      {errors.offerSignIn && (
                        <button
                          type="button"
                          onClick={() => switchMode("sign-in")}
                          className={
                            ghostButton + " h-[44px] px-[16px] underline underline-offset-4"
                          }
                        >
                          Switch to sign in
                        </button>
                      )}
                    </p>
                  )}
                </div>

                <div className="mt-[21px]">
                  <div className="flex items-baseline justify-between gap-[12px]">
                    <Label htmlFor="ep-password" className="block text-[15px] font-medium">
                      Password
                    </Label>
                    <button
                      type="button"
                      onClick={() => setReveal((v) => !v)}
                      aria-pressed={reveal}
                      className={ghostButton + " h-[44px] px-[12px]"}
                      style={{ color: "var(--ep-muted)" }}
                    >
                      {reveal ? "Hide password" : "Show password"}
                    </button>
                  </div>
                  <Input
                    id="ep-password"
                    ref={passwordRef}
                    name="password"
                    type={reveal ? "text" : "password"}
                    autoComplete={mode === "register" ? "new-password" : "current-password"}
                    value={password}
                    disabled={busy}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={errors.password ? "true" : undefined}
                    aria-describedby={
                      errors.password
                        ? "ep-password-error"
                        : mode === "register"
                          ? "ep-password-hint"
                          : undefined
                    }
                    className={fieldClass + " mt-[7px] disabled:opacity-60"}
                    style={fieldStyle(Boolean(errors.password))}
                  />
                  {mode === "register" && !errors.password && (
                    <p
                      id="ep-password-hint"
                      className="mt-[7px] px-[21px] text-[15px] leading-[1.5]"
                      style={{ color: "var(--ep-muted)" }}
                    >
                      At least {MIN_PASSWORD} characters. There is no reset, so pick one you will
                      remember.
                    </p>
                  )}
                  {errors.password && (
                    <p
                      id="ep-password-error"
                      className="ep-rise mt-[7px] flex items-center gap-[7px] px-[21px] text-[15px] leading-[1.5]"
                    >
                      <Icons.AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errors.password}</span>
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={busy}
                  className="ep-t mt-[35px] h-[48px] w-full rounded-[99px] text-[16px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ep-fg)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ep-surface)] disabled:cursor-wait"
                  style={{
                    backgroundColor: brand.primaryColor,
                    color: brand.backgroundColor,
                    border: "1px solid " + brand.primaryColor,
                    boxShadow: "rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset",
                    opacity: busy ? 0.75 : 1,
                  }}
                >
                  {busy ? (
                    <span className="inline-flex items-center gap-[12px]">
                      <span
                        aria-hidden="true"
                        className="ep-pulse block h-[16px] w-[4px] rounded-[99px]"
                        style={{ backgroundColor: brand.backgroundColor }}
                      />
                      {copy.busy}
                    </span>
                  ) : (
                    copy.submit
                  )}
                </Button>

                <p aria-live="polite" className="sr-only">
                  {busy ? copy.busy : ""}
                </p>
              </form>
            )}
          </section>

          <div className="mt-[21px] space-y-[12px] px-[21px]">
            <p className="text-[15px] leading-[1.55]" style={{ color: "var(--ep-muted)" }}>
              {PRODUCT} sends no mail, so there is no password reset and no verification step. Keep
              your password somewhere you can find it.
            </p>
            <p className="text-[15px] leading-[1.55]" style={{ color: "var(--ep-muted)" }}>
              This page is all a signed-out visitor sees. Shelves and books open once you are in.
            </p>
          </div>
        </div>
      </main>

      <footer
        className="flex flex-col gap-[7px] px-[21px] py-[21px] text-[15px] sm:flex-row sm:items-center sm:justify-between"
        style={{ borderTop: "1px solid var(--ep-line)", color: "var(--ep-muted)" }}
      >
        <p style={{ fontVariantNumeric: "tabular-nums" }}>
          &copy; 2026 {PRODUCT}. Shelves stay in your own account.
        </p>
        <p>Free to use, with no payments of any kind.</p>
      </footer>
    </div>
  );
}
