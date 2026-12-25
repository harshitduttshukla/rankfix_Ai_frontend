"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { useLogin, useRegister } from "@/hooks/use-auth";
import { ErrorText } from "./ui";
import { Wordmark } from "./landing/logo";
import { ThemeToggle } from "./theme-toggle";

const MIN_PASSWORD = 10;

const COPY = {
  login: {
    title: "Welcome back",
    subtitle: "Sign in to pick up where your last audit left off.",
    submit: "Sign in",
  },
  register: {
    title: "Create your account",
    subtitle: "Connect Search Console and see what is holding your pages back.",
    submit: "Create account",
  },
};

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const login = useLogin();
  const register = useRegister();
  const mutation = mode === "login" ? login : register;
  const [form, setForm] = useState({ email: "", password: "", name: "" });
  const [showPassword, setShowPassword] = useState(false);
  const copy = COPY[mode];

  const next = params.get("next");
  const destination = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  // Carry ?next= across the sign in / sign up switch so the user still lands where they were going.
  const suffix = next ? `?next=${encodeURIComponent(next)}` : "";

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const onSuccess = () => router.replace(destination);
    if (mode === "login") login.mutate({ email: form.email, password: form.password }, { onSuccess });
    else register.mutate({ email: form.email, password: form.password, name: form.name || undefined }, { onSuccess });
  }

  const longEnough = form.password.length >= MIN_PASSWORD;

  return (
    <div className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      {/* Faint dot grid, fading out from the centre: texture behind the card without adding colour. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 text-line [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_65%)]"
      />
      <ThemeToggle className="absolute right-4 top-4 text-ink2 hover:bg-hover hover:text-ink" />

      <div className="w-full max-w-[420px]">
        <form
          onSubmit={onSubmit}
          className="relative rounded-2xl border border-card-br bg-card p-7 shadow-lp-window sm:p-9"
        >
          {/* Hairline of brand colour along the top edge. */}
          <div aria-hidden className="absolute inset-x-10 -top-px h-px bg-brand/60" />

          <Link href="/" className="inline-block no-underline" aria-label="RankFix AI home">
            <Wordmark className="text-ink" accent="text-brand" />
          </Link>

          <div className="mb-7 mt-7 space-y-1.5">
            <h1 className="text-[26px]">{copy.title}</h1>
            <p className="text-[14px] text-ink3">{copy.subtitle}</p>
          </div>

          <div className="space-y-4">
            {mode === "register" && (
              <AuthField
                label="Name"
                icon={<UserIcon />}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                autoComplete="name"
                placeholder="Your name"
              />
            )}
            <AuthField
              label="Email"
              icon={<MailIcon />}
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              autoComplete="email"
              placeholder="you@company.com"
            />
            <AuthField
              label="Password"
              icon={<LockIcon />}
              type={showPassword ? "text" : "password"}
              required
              minLength={mode === "register" ? MIN_PASSWORD : undefined}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder={mode === "login" ? "Your password" : `At least ${MIN_PASSWORD} characters`}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  title={showPassword ? "Hide password" : "Show password"}
                  className="grid size-8 cursor-pointer place-items-center rounded-md text-ink3 transition-colors hover:bg-hover hover:text-ink"
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              }
            />
            {mode === "register" && (
              <p className={`flex items-center gap-1.5 text-[12.5px] transition-colors ${longEnough ? "text-green" : "text-ink3"}`}>
                <span
                  className={`grid size-4 place-items-center rounded-full border transition-colors ${
                    longEnough ? "border-green-br bg-green-bg" : "border-line"
                  }`}
                >
                  {longEnough && <CheckIcon />}
                </span>
                At least {MIN_PASSWORD} characters
              </p>
            )}
          </div>

          <div className="mt-5 empty:hidden">
            <ErrorText error={mutation.error} />
          </div>

          <button
            type="submit"
            disabled={mutation.isPending}
            className="group mt-6 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-btn text-[14px] font-semibold text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.15)] transition-[filter,transform] hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isPending ? (
              <>
                <Spinner />
                Please wait…
              </>
            ) : (
              <>
                {copy.submit}
                <ArrowIcon />
              </>
            )}
          </button>

          <div className="mt-7 border-t border-line2 pt-6 text-center text-[13.5px] text-ink3">
            {mode === "login" ? (
              <>
                New to RankFix?{" "}
                <Link href={`/register${suffix}`} className="font-medium text-brand no-underline hover:underline">
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <Link href={`/login${suffix}`} className="font-medium text-brand no-underline hover:underline">
                  Sign in
                </Link>
              </>
            )}
          </div>
        </form>

        {mode === "register" && (
          <p className="mt-5 px-6 text-center text-[12px] leading-relaxed text-ink3">
            By creating an account you agree to our{" "}
            <Link href="/terms" className="text-ink3 hover:text-ink">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-ink3 hover:text-ink">
              Privacy Policy
            </Link>
            .
          </p>
        )}
      </div>
    </div>
  );
}

function AuthField({
  label,
  icon,
  trailing,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; icon: ReactNode; trailing?: ReactNode }) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[13px] font-medium text-ink2">
        {label}
      </label>
      <div className="group relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink3 transition-colors group-focus-within:text-brand">
          {icon}
        </span>
        <input
          id={id}
          className={`auth-input h-11 w-full rounded-lg border border-line bg-rail pl-10 text-[14px] text-ink outline-none transition-[border-color,box-shadow,background-color] placeholder:text-faint hover:border-ink3/40 focus:border-brand focus:bg-card focus:ring-4 focus:ring-brand-tint ${
            trailing ? "pr-12" : "pr-3.5"
          }`}
          {...props}
        />
        {trailing && <span className="absolute right-1.5 top-1/2 -translate-y-1/2">{trailing}</span>}
      </div>
    </div>
  );
}

/* Icons: 24-unit stroke icons, drawn inline like the rest of the app. */
function Icon({ children, className = "size-[17px]" }: { children: ReactNode; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

const MailIcon = () => (
  <Icon>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </Icon>
);

const LockIcon = () => (
  <Icon>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
  </Icon>
);

const UserIcon = () => (
  <Icon>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
  </Icon>
);

const EyeIcon = () => (
  <Icon>
    <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);

const EyeOffIcon = () => (
  <Icon>
    <path d="M10.6 5.1A9.7 9.7 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-2.6 3.5M6.3 6.3C3.8 8 2.5 12 2.5 12s3.5 7 9.5 7a9.3 9.3 0 0 0 5.2-1.6" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    <path d="m3 3 18 18" />
  </Icon>
);

const ArrowIcon = () => (
  <Icon className="size-4 transition-transform group-hover:translate-x-0.5">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);

const CheckIcon = () => (
  <Icon className="size-2.5">
    <path d="m5 12.5 4.5 4.5L19 7.5" strokeWidth="3" />
  </Icon>
);

const Spinner = () => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-4 animate-spin" fill="none">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
);
