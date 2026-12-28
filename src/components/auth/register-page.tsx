"use client";

import { CheckCircle2, ChevronRight, Moon, Sun } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import BrandLogo from "@/components/shared/brand-logo";
import ProfileImageUpload from "@/components/auth/profile-image-upload";
import { API_BASE_URL, getGoogleOAuthErrorMessage, readApiError } from "@/lib/auth-api";
import { useAuthSession } from "@/lib/auth-session";
import { getUserFacingError, showError, showSuccess } from "@/lib/notifications/toast";

const heroImage = "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=85";

const benefits = [
  ["Fixed-Price Catering Packages", "Browse transparent menus for weddings, corporate events, and family gatherings."],
  ["Simple Event Planning", "Submit booking requests, track upcoming celebrations, and coordinate with confidence."],
];

function getGoogleDestination(role: string | null | undefined) {
  const normalizedRole = role?.trim().toLowerCase();
  if (normalizedRole === "admin") return "/dashboard/admin";
  if (normalizedRole === "manager") return "/dashboard/manager";
  return "/dashboard/customer";
}

export default function RegisterPage() {
  const router = useRouter();
  const { user, isLoading: isSessionLoading } = useAuthSession();
  const handledGoogleCallback = useRef(false);
  const googleRequestInFlight = useRef(false);
  const [dark, setDark] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [hasPendingImage, setHasPendingImage] = useState(false);
  const [isImageUploading, setIsImageUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function displayError(message: string) {
    setError(message);
    showError(message);
  }

  useEffect(() => {
    if (handledGoogleCallback.current) return;
    const params = new URLSearchParams(window.location.search);

    const googleErrorMessage = getGoogleOAuthErrorMessage(params, "sign-up");
    if (googleErrorMessage) {
      handledGoogleCallback.current = true;
      showError(googleErrorMessage);
      return;
    }

    if (params.get("googleSuccess") !== "1" || isSessionLoading) return;

    handledGoogleCallback.current = true;
    if (!user) {
      showError("Google sign-up could not be completed. Please try again.");
      router.replace("/register");
      return;
    }

    const destination = getGoogleDestination(user.role);
    showSuccess(destination === "/dashboard/customer" ? "Account created with Google successfully." : "Signed in with Google successfully.");
    router.replace(destination);
  }, [isSessionLoading, router, user]);

  async function handleGoogleSignUp() {
    if (googleRequestInFlight.current) return;
    googleRequestInFlight.current = true;
    setError("");
    setSuccess("");

    if (!termsAccepted) {
      displayError("Accept the Terms of Service and Privacy Policy to continue with Google.");
      googleRequestInFlight.current = false;
      return;
    }

    setIsGoogleSubmitting(true);

    try {
      const callback = new URL("/register", window.location.origin);
      callback.searchParams.set("googleSuccess", "1");

      // Never send a role here: the server ignores client-supplied roles and assigns the default customer role.
      const response = await fetch(`${API_BASE_URL}/api/auth/sign-in/social`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          provider: "google",
          callbackURL: callback.toString(),
          errorCallbackURL: `${window.location.origin}/register?googleError=1`,
          disableRedirect: true,
        }),
      });

      if (!response.ok) {
        throw new Error(await readApiError(response, "Google sign-up is not available right now."));
      }

      const payload = await response.json() as { url?: string };
      if (!payload.url) {
        throw new Error("Google sign-up did not return an authorization URL.");
      }

      window.location.assign(payload.url);
    } catch (googleError) {
      const message = getUserFacingError(googleError, "Google sign-up failed. Please try again.");
      setError(message);
      showError(message);
      setIsGoogleSubmitting(false);
      googleRequestInFlight.current = false;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (hasPendingImage || isImageUploading) {
      displayError("Please finish uploading your profile photo before creating your account.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    if (name.length < 2) {
      displayError("Enter your full name.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      displayError("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      displayError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      displayError("Passwords do not match.");
      return;
    }
    if (!termsAccepted) {
      displayError("Accept the Terms of Service and Privacy Policy to continue.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/sign-up/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name,
          email,
          password,
          ...(imageUrl ? { image: imageUrl } : {}),
          callbackURL: `${window.location.origin}/`,
        }),
      });

      if (!response.ok) {
        const backendMessage = await readApiError(response, "Unable to create your account.");
        if (response.status === 422 || /already exists|already registered|another email/i.test(backendMessage)) {
          throw new Error("An account with this email already exists. Try signing in instead.");
        }
        throw new Error(backendMessage);
      }

      setSuccess("Account created successfully. Redirecting you to sign in...");
      showSuccess("Account created successfully.");
      window.setTimeout(() => router.push("/login?registered=1"), 900);
    } catch (registrationError) {
      displayError(getUserFacingError(registrationError, "Unable to create your account."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className={`caterza-auth ${dark ? "dark min-h-screen bg-[#102625] text-[#eaf5f0]" : "min-h-screen bg-[#f2f8f7] text-[#193936]"}`}>
      <div className="flex min-h-screen flex-col lg:flex-row">
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#102625] via-[#145b59] to-[#0e8b78] px-8 py-8 text-white lg:flex lg:w-[46%] lg:flex-col lg:px-10 xl:px-14">
          <div className="absolute -right-24 -top-24 size-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-36 -left-24 size-80 rounded-full border border-[#62c6a5]/20" />
          <BrandLogo dark priority />

          <div className="relative z-10 flex flex-1 flex-col justify-center py-12">
            <span className="mb-5 h-1 w-10 rounded-full bg-[#62c6a5]" />
            <h1 className="max-w-md text-4xl font-bold leading-[1.05] tracking-[-.045em] xl:text-5xl">Join the Caterza Community</h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-[#c1e5dc]">Discover exceptional catering packages and make every event memorable.</p>

            <div className="mt-8 overflow-hidden rounded-2xl border border-white/15 bg-[#164845] shadow-[0_20px_60px_rgba(2,43,39,.25)]">
              <div className="h-44 bg-cover bg-center sm:h-48" role="img" aria-label="Thoughtfully catered event dining" style={{ backgroundImage: `url(${heroImage})` }} />
              <div className="flex items-center justify-between gap-3 bg-[#102f2d]/90 px-4 py-3 text-[10px] font-semibold text-[#d7f7ed]"><span>Thoughtfully Curated Event Dining</span><span className="text-[#78e1bf]">Trusted Platform</span></div>
            </div>

            <div className="mt-4 space-y-3">
              {benefits.map(([title, description]) => <div key={title} className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#123c39]/75 px-4 py-3"><span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-[#62c6a5] text-[#102625]"><CheckCircle2 size={14} /></span><div><p className="text-xs font-bold">{title}</p><p className="mt-1 text-[10px] leading-4 text-[#b5ded3]">{description}</p></div></div>)}
            </div>
          </div>

          <p className="relative z-10 text-[10px] text-[#b8e4d8]">Caterza — Online Catering Service Marketplace</p>
        </section>

        <section className="relative flex min-h-screen flex-1 flex-col bg-[#f2f8f7] dark:bg-[#102625]">
          <div className="flex items-center justify-between px-5 py-5 lg:absolute lg:right-5 lg:top-5 lg:left-5 lg:px-0"><div className="lg:hidden"><BrandLogo dark={dark} priority /></div><button type="button" onClick={() => setDark(!dark)} aria-label="Toggle color theme" className="ml-auto grid size-9 place-items-center rounded-lg border border-[#d7ebe5] bg-white text-[#145b59] shadow-sm transition hover:bg-[#e8f2ee] dark:border-[#31544b] dark:bg-[#1a3c3a] dark:text-[#b9e5d6] dark:hover:bg-[#193936]">{dark ? <Sun size={15} /> : <Moon size={15} />}</button></div>

          <div className="mx-auto flex w-full max-w-md flex-1 items-center px-5 py-8 sm:px-8 lg:max-w-lg lg:px-12">
            <div className="w-full rounded-2xl border border-[#dce8e3] bg-white p-5 shadow-[0_16px_45px_rgba(20,91,89,.08)] dark:border-[#31544b] dark:bg-[#1a3c3a] sm:p-7">
              <div className="mb-5"><h2 className="text-2xl font-bold tracking-[-.035em] text-[#193936] dark:text-white">Create Your Account</h2><p className="mt-1 text-xs text-[#718f89] dark:text-[#b8d0c7]">Join Caterza and start planning your next event.</p></div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <ProfileImageUpload value={imageUrl} onChange={setImageUrl} onUploadingChange={setIsImageUploading} onPendingChange={setHasPendingImage} />

                <label className="block text-[10px] font-bold text-[#315f5a] dark:text-[#c9e9df]" htmlFor="name">Full Name<span className="relative mt-1.5 block"><input id="name" name="name" type="text" autoComplete="name" required placeholder="Enter your full name" className="h-9 w-full rounded-lg border border-[#dcebe7] bg-white px-3 text-[11px] font-normal text-[#173f3a] outline-none transition placeholder:text-[#9ab1ac] focus:border-[#12927c] focus:ring-2 focus:ring-[#b8f0df] dark:border-[#2c655c] dark:bg-[#164c46] dark:text-white dark:placeholder:text-[#8fbeb2] dark:focus:border-[#73dfbf] dark:focus:ring-[#1c6a5d]" /></span></label>
                <label className="block text-[10px] font-bold text-[#315f5a] dark:text-[#c9e9df]" htmlFor="email">Email Address<span className="relative mt-1.5 block"><input id="email" name="email" type="email" autoComplete="email" required placeholder="Enter your email address" className="h-9 w-full rounded-lg border border-[#dcebe7] bg-white px-3 text-[11px] font-normal text-[#173f3a] outline-none transition placeholder:text-[#9ab1ac] focus:border-[#12927c] focus:ring-2 focus:ring-[#b8f0df] dark:border-[#2c655c] dark:bg-[#164c46] dark:text-white dark:placeholder:text-[#8fbeb2] dark:focus:border-[#73dfbf] dark:focus:ring-[#1c6a5d]" /></span></label>
                <label className="block text-[10px] font-bold text-[#315f5a] dark:text-[#c9e9df]" htmlFor="password">Password<span className="relative mt-1.5 block"><input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} required placeholder="Create a password" className="h-9 w-full rounded-lg border border-[#dcebe7] bg-white pl-3 pr-10 text-[11px] font-normal text-[#173f3a] outline-none transition placeholder:text-[#9ab1ac] focus:border-[#12927c] focus:ring-2 focus:ring-[#b8f0df] dark:border-[#2c655c] dark:bg-[#164c46] dark:text-white dark:placeholder:text-[#8fbeb2] dark:focus:border-[#73dfbf] dark:focus:ring-[#1c6a5d]" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} title={showPassword ? "Hide password" : "Show password"} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#769791] transition hover:text-[#0d766a] dark:text-[#9bc8bd] dark:hover:text-[#8ee1c4]">{showPassword ? <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[14px]" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 3 18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 4.2A10.8 10.8 0 0 1 12 4c5 0 8.7 4 10 8a16 16 0 0 1-3.1 5.1" /><path d="M6.6 6.6C4.5 8 3 10.2 2 12c1.3 4 5 8 10 8 1 0 2-.2 2.9-.5" /></svg> : <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[14px]" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>}</button></span></label>
                <p className="-mt-2 text-[9px] font-normal text-[#78918c] dark:text-[#a9c9c0]">Password strength: Use 8+ characters with letters and numbers.</p>
                <label className="block text-[10px] font-bold text-[#315f5a] dark:text-[#c9e9df]" htmlFor="confirmPassword">Confirm Password<span className="relative mt-1.5 block"><input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" minLength={8} required placeholder="Confirm your password" className="h-9 w-full rounded-lg border border-[#dcebe7] bg-white pl-3 pr-10 text-[11px] font-normal text-[#173f3a] outline-none transition placeholder:text-[#9ab1ac] focus:border-[#12927c] focus:ring-2 focus:ring-[#b8f0df] dark:border-[#2c655c] dark:bg-[#164c46] dark:text-white dark:placeholder:text-[#8fbeb2] dark:focus:border-[#73dfbf] dark:focus:ring-[#1c6a5d]" /><button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} aria-pressed={showConfirmPassword} title={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#769791] transition hover:text-[#0d766a] dark:text-[#9bc8bd] dark:hover:text-[#8ee1c4]">{showConfirmPassword ? <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[14px]" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 3 18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 4.2A10.8 10.8 0 0 1 12 4c5 0 8.7 4 10 8a16 16 0 0 1-3.1 5.1" /><path d="M6.6 6.6C4.5 8 3 10.2 2 12c1.3 4 5 8 10 8 1 0 2-.2 2.9-.5" /></svg> : <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[14px]" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>}</button></span></label>
                <label className="flex items-start gap-2 pt-1 text-[10px] font-normal leading-4 text-[#718f89] dark:text-[#b5d7ce]"><input type="checkbox" name="terms" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} className="mt-0.5 size-3 shrink-0 accent-[#145b59]" /> <span>I agree to the <Link href="/terms" className="font-bold text-[#145b59] hover:underline dark:text-[#83dfc2]">Terms of Service</Link> and <Link href="/privacy" className="font-bold text-[#145b59] hover:underline dark:text-[#83dfc2]">Privacy Policy</Link>.</span></label>

                {error && <p role="alert" className="rounded-lg border border-[#efc7c7] bg-[#fff5f5] px-3 py-2 text-[10px] font-semibold leading-4 text-[#a44747] dark:border-[#754646] dark:bg-[#3d2424] dark:text-[#f2b6b6]">{error}</p>}
                {success && <p role="status" className="rounded-lg border border-[#cce9df] bg-[#effaf6] px-3 py-2 text-[10px] font-semibold leading-4 text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#b9e5d6]">{success}</p>}
                <button type="submit" disabled={isSubmitting || isImageUploading} className="h-10 w-full rounded-lg bg-[#145b59] text-xs font-bold text-white shadow-sm transition hover:bg-[#0c4947] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#62c6a5] focus:ring-offset-2">{isSubmitting ? "Creating Account..." : "Create Account"}</button>
              </form>

              <div className="my-5 flex items-center gap-3 text-[9px] text-[#8ba49e] dark:text-[#9bc5ba]"><span className="h-px flex-1 bg-[#e1ece9] dark:bg-[#2b6058]" />Or sign up with<span className="h-px flex-1 bg-[#e1ece9] dark:bg-[#2b6058]" /></div>
              <button type="button" onClick={handleGoogleSignUp} disabled={isGoogleSubmitting || isSubmitting} className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#dcebe7] bg-white text-[11px] font-semibold text-[#315f5a] transition hover:bg-[#f1faf7] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#2c655c] dark:bg-[#164c46] dark:text-[#d1f1e7] dark:hover:bg-[#1b574f]"><span className="text-sm font-bold text-[#4285f4]">G</span>{isGoogleSubmitting ? "Connecting to Google..." : "Sign up with Google"}</button>
              <p className="mt-2 text-center text-[9px] leading-4 text-[#78918c] dark:text-[#a9c9c0]">Google sign-up creates a customer account. Catering manager access is granted by a Caterza admin.</p>

              <p className="mt-4 text-center text-[10px] text-[#718f89] dark:text-[#b5d7ce]">Already have an account? <Link href="/login" className="font-bold text-[#145b59] hover:underline dark:text-[#83dfc2]">Sign In</Link></p>
            </div>
          </div>

          <Link href="/" className="mx-auto mb-6 inline-flex items-center gap-1 text-[10px] font-semibold text-[#718f89] transition hover:text-[#145b59] dark:text-[#a6c9bf] dark:hover:text-[#83dfc2]"><ChevronRight className="rotate-180" size={12} /> Back to Caterza Home</Link>
        </section>
      </div>
    </main>
  );
}
