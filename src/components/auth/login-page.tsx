"use client";

import { CheckCircle2, ChevronRight, Mail, Moon, ShieldCheck, Sun } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import BrandLogo from "@/components/shared/brand-logo";
import { API_BASE_URL, getGoogleOAuthErrorMessage, readApiError } from "@/lib/auth-api";
import { useAuthSession } from "@/lib/auth-session";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";

const heroImage = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85";

const benefits = [
  ["Fixed-Price Catering Packages", "Compare clear per-person menus for weddings, corporate events, and family gatherings."],
  ["Organized Event Bookings", "Submit booking requests, review event details, and coordinate directly with caterers."],
];

export default function LoginPage() {
  const router = useRouter();
  const { user, isLoading: isSessionLoading, refresh } = useAuthSession();
  const handledGoogleCallback = useRef(false);
  const googleRequestInFlight = useRef(false);
  const [dark, setDark] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  useEffect(() => {
    if (handledGoogleCallback.current) return;
    const params = new URLSearchParams(window.location.search);

    const googleErrorMessage = getGoogleOAuthErrorMessage(params, "sign-in");
    if (googleErrorMessage) {
      handledGoogleCallback.current = true;
      showError(googleErrorMessage);
      return;
    }

    if (params.get("googleSuccess") !== "1" || isSessionLoading) return;

    handledGoogleCallback.current = true;
    if (user) {
      showSuccess("Signed in with Google successfully.");
      router.replace(getCallbackPath());
      return;
    }

    showError("Google sign-in could not be completed. Please try again.");
    router.replace(`/login?callbackUrl=${encodeURIComponent(getCallbackPath())}`);
  }, [isSessionLoading, router, user]);

  function getCallbackPath() {
    const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
    return callbackUrl && callbackUrl.startsWith("/") ? callbackUrl : "/";
  }

  function getGoogleCallbackUrl() {
    const callback = new URL("/login", window.location.origin);
    callback.searchParams.set("googleSuccess", "1");
    const callbackPath = getCallbackPath();
    if (callbackPath !== "/") callback.searchParams.set("callbackUrl", callbackPath);
    return callback.toString();
  }

  async function handleGoogleSignIn() {
    if (googleRequestInFlight.current) return;
    googleRequestInFlight.current = true;
    setNotice("");
    setError("");
    setIsGoogleSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/sign-in/social`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          provider: "google",
          callbackURL: getGoogleCallbackUrl(),
          errorCallbackURL: `${window.location.origin}/login?googleError=1`,
          disableRedirect: true,
        }),
      });

      if (!response.ok) {
        throw new Error(await readApiError(response, "Google sign-in is not available right now."));
      }

      const payload = await response.json() as { url?: string };
      if (!payload.url) {
        throw new Error("Google sign-in did not return an authorization URL.");
      }

      window.location.assign(payload.url);
    } catch (googleError) {
      const message = getUserFacingError(googleError, "Google sign-in failed. Please try again.");
      setError(message);
      showError(message);
      setIsGoogleSubmitting(false);
      googleRequestInFlight.current = false;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setError("");
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/sign-in/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: String(formData.get("email") || "").trim(),
          password: String(formData.get("password") || ""),
          rememberMe: formData.get("remember") === "on",
          callbackURL: `${window.location.origin}${getCallbackPath()}`,
        }),
      });

      if (!response.ok) {
        throw new Error(await readApiError(response, "Unable to sign in. Check your email and password."));
      }

      const authenticatedUser = await refresh();
      if (!authenticatedUser) {
        throw new Error("Sign-in completed, but your session could not be established. Please try again.");
      }

      const message = "Signed in successfully. Redirecting...";
      setNotice(message);
      showSuccess("Signed in successfully.");
      router.push(getCallbackPath());
    } catch (loginError) {
      const message = getUserFacingError(loginError, "Unable to sign in. Check your email and password.");
      setError(message);
      showError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className={`caterza-auth ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
      <div className="flex min-h-screen flex-col lg:flex-row">
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#0b403c] via-[#0d5a51] to-[#087b6b] px-8 py-8 text-white lg:flex lg:w-[46%] lg:flex-col lg:px-10 xl:px-14">
          <div className="absolute -right-24 -top-24 size-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-36 -left-24 size-80 rounded-full border border-[#72dfbd]/20" />
          <BrandLogo dark priority />

          <div className="relative z-10 flex flex-1 flex-col justify-center py-12">
            <span className="mb-5 h-1 w-10 rounded-full bg-[#62d9b6]" />
            <h1 className="max-w-md text-4xl font-bold leading-[1.05] tracking-[-.045em] xl:text-5xl">Welcome back to Caterza</h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-[#c0e7dc]">Your next memorable event starts here. Sign in to manage your catering experience.</p>

            <div className="mt-8 overflow-hidden rounded-2xl border border-white/15 bg-[#0b4843] shadow-[0_20px_60px_rgba(2,43,39,.25)]">
              <div className="h-44 bg-cover bg-center sm:h-48" role="img" aria-label="Catering professionals serving a special event" style={{ backgroundImage: `url(${heroImage})` }} />
              <div className="flex items-center justify-between gap-3 bg-[#0a3d39]/90 px-4 py-3 text-[10px] font-semibold text-[#d7f7ed]">
                <span>Curated Catering For Every Occasion</span>
                <span className="text-[#78e1bf]">Caterza Marketplace</span>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {benefits.map(([title, description]) => (
                <div key={title} className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#0a453f]/75 px-4 py-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-[#62c6a5] text-[#102625]"><CheckCircle2 size={14} /></span>
                  <div><p className="text-xs font-bold">{title}</p><p className="mt-1 text-[10px] leading-4 text-[#b5ded3]">{description}</p></div>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-[10px] text-[#b8e4d8]">Caterza — Online Catering Service Marketplace</p>
        </section>

        <section className="relative flex min-h-screen flex-1 flex-col bg-[#f5fbf9] dark:bg-[#092f2c]">
          <div className="flex items-center justify-between px-5 py-5 lg:absolute lg:right-5 lg:top-5 lg:left-5 lg:px-0">
            <div className="lg:hidden"><BrandLogo dark={dark} priority /></div>
            <button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="ml-auto grid size-9 place-items-center rounded-lg border border-[#d7ebe5] bg-white text-[#0d655c] shadow-sm transition hover:bg-[#e3f5ef] dark:border-[#2d625b] dark:bg-[#103f3b] dark:text-[#b9e5d6] dark:hover:bg-[#124741]">
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>

          <div className="mx-auto flex w-full max-w-md flex-1 items-center px-5 py-8 sm:px-8 lg:max-w-lg lg:px-12">
            <div className="w-full rounded-2xl border border-[#deebe7] bg-white p-5 shadow-[0_16px_45px_rgba(24,91,80,.08)] dark:border-[#24544e] dark:bg-[#12443f] sm:p-7">
              <div className="mb-6">
                <h2 className="text-2xl font-bold tracking-[-.035em] text-[#0b403c] dark:text-white">Welcome Back</h2>
                <p className="mt-1 text-xs text-[#718f89] dark:text-[#b5d7ce]">Sign in to continue to your Caterza account.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="block text-[10px] font-bold text-[#315f5a] dark:text-[#c9e9df]"><label htmlFor="email">Email Address</label>
                  <span className="relative mt-2 block"><Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8aa8a1]" size={14} /><input id="email" name="email" type="email" autoComplete="email" required placeholder="Enter your email address" className="h-10 w-full rounded-lg border border-[#dcebe7] bg-white pl-9 pr-3 text-xs font-normal text-[#173f3a] outline-none transition placeholder:text-[#9ab1ac] focus:border-[#12927c] focus:ring-2 focus:ring-[#b8f0df] dark:border-[#2c655c] dark:bg-[#164c46] dark:text-white dark:placeholder:text-[#8fbeb2] dark:focus:border-[#73dfbf] dark:focus:ring-[#1c6a5d]" /></span>
                </div>

                <div className="block text-[10px] font-bold text-[#315f5a] dark:text-[#c9e9df]"><label htmlFor="password">Password</label>
                  <span className="relative mt-2 block"><ShieldCheck className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8aa8a1]" size={14} /><input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required placeholder="Enter your password" className="h-10 w-full rounded-lg border border-[#dcebe7] bg-white pl-9 pr-11 text-xs font-normal text-[#173f3a] outline-none transition placeholder:text-[#9ab1ac] focus:border-[#12927c] focus:ring-2 focus:ring-[#b8f0df] dark:border-[#2c655c] dark:bg-[#164c46] dark:text-white dark:placeholder:text-[#8fbeb2] dark:focus:border-[#73dfbf] dark:focus:ring-[#1c6a5d]" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} title={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#769791] transition hover:text-[#0d766a] dark:text-[#9bc8bd] dark:hover:text-[#8ee1c4]">{showPassword ? <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[15px]" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 3 18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 4.2A10.8 10.8 0 0 1 12 4c5 0 8.7 4 10 8a16 16 0 0 1-3.1 5.1" /><path d="M6.6 6.6C4.5 8 3 10.2 2 12c1.3 4 5 8 10 8 1 0 2-.2 2.9-.5" /></svg> : <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[15px]" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>}</button></span>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1 text-[10px]">
                  <label className="flex items-center gap-2 text-[#718f89] dark:text-[#b5d7ce]"><input type="checkbox" name="remember" className="size-3 accent-[#0e766a]" /> Remember Me</label>
                  <button type="button" onClick={() => { setError(""); setNotice("Password reset will be available when the auth API is connected."); }} className="font-semibold text-[#0e766a] hover:underline dark:text-[#83dfc2]">Forgot Password?</button>
                </div>

                {error && <p role="alert" className="rounded-lg border border-[#efc7c7] bg-[#fff5f5] px-3 py-2 text-[10px] font-semibold leading-4 text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2b6b6]">{error}</p>}
                <button type="submit" disabled={isSubmitting} className="h-10 w-full rounded-lg bg-[#116d64] text-xs font-bold text-white shadow-sm transition hover:bg-[#095d54] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#78ddc1] focus:ring-offset-2 dark:bg-[#157b70] dark:hover:bg-[#189887]">{isSubmitting ? "Signing In..." : "Sign In"}</button>
                {notice && <p role="status" className="rounded-lg border border-[#cce9df] bg-[#effaf6] px-3 py-2 text-[10px] leading-4 text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#b9e5d6]">{notice}</p>}
              </form>

              <div className="my-5 flex items-center gap-3 text-[9px] text-[#8ba49e] dark:text-[#9bc5ba]"><span className="h-px flex-1 bg-[#e1ece9] dark:bg-[#2b6058]" />Or continue with<span className="h-px flex-1 bg-[#e1ece9] dark:bg-[#2b6058]" /></div>
              <button type="button" onClick={handleGoogleSignIn} disabled={isGoogleSubmitting || isSubmitting} className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#dcebe7] bg-white text-[11px] font-semibold text-[#315f5a] transition hover:bg-[#f1faf7] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#2c655c] dark:bg-[#164c46] dark:text-[#d1f1e7] dark:hover:bg-[#1b574f]"><span className="text-sm font-bold text-[#4285f4]">G</span>{isGoogleSubmitting ? "Connecting to Google..." : "Continue with Google"}</button>
              <p className="mt-5 text-center text-[10px] text-[#718f89] dark:text-[#b5d7ce]">Don&apos;t have an account? <Link href="/register" className="font-bold text-[#0e766a] hover:underline dark:text-[#83dfc2]">Create an account</Link></p>
            </div>
          </div>

          <Link href="/" className="mx-auto mb-6 inline-flex items-center gap-1 text-[10px] font-semibold text-[#718f89] transition hover:text-[#0e766a] dark:text-[#a6c9bf] dark:hover:text-[#83dfc2]"><ChevronRight className="rotate-180" size={12} /> Back to Caterza Home</Link>
        </section>
      </div>
    </main>
  );
}
