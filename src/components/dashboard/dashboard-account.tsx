import { ChevronRight, UsersRound } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";

type DashboardAccountProps = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
  dark?: boolean;
};

function displayName(name?: string | null, email?: string | null) {
  return name?.trim() || email?.split("@")[0]?.trim() || "Customer";
}

function displayRole(role?: string | null) {
  const normalizedRole = role?.trim().toLowerCase().replaceAll("_", " ");
  if (normalizedRole === "admin" || normalizedRole === "manager" || normalizedRole === "customer") return normalizedRole;
  return "customer";
}

export function DashboardAccount({ name, email, image, role, dark = false }: DashboardAccountProps) {
  const accountName = displayName(name, email);
  const accountRole = displayRole(role);

  return <div className="flex min-w-0 items-center gap-2" aria-label={`${accountRole} ${accountName}`}>
    <div className="min-w-0 text-right">
      <p className={`max-w-[150px] truncate text-[11px] font-bold ${dark ? "text-[#eaf5f0]" : "text-[#193936]"}`}>{accountName}</p>
      <p className={`text-[9px] font-bold uppercase tracking-[.08em] ${dark ? "text-[#62c6a5]" : "text-[#0d766a]"}`}>{accountRole}</p>
    </div>
    <span className={`grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border ${dark ? "border-[#39766c] bg-[#1b574f] text-[#9de5cc]" : "border-[#b9ddd3] bg-[#dff5ed] text-[#0d7165]"}`}>
      {image ? (
        // Profile images are hosted by ImgBB and arrive as runtime URLs.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={`${accountName} profile`} className="size-full object-cover" />
      ) : <UsersRound size={16} />}
    </span>
  </div>;
}

export function DashboardBackToHome({ dark = false }: { dark?: boolean }) {
  return <Link href="/" className={`flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold transition ${dark ? "text-[#afd0c6] hover:bg-[#164c46] hover:text-[#a9ead5]" : "text-[#526d67] hover:bg-[#eaf8f3] hover:text-[#0d766a]"}`}>
    <ChevronRight className="rotate-180" size={14} /> Back to Home
  </Link>;
}
