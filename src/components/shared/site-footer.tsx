import { useState, type FormEvent } from "react";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import { showInfo, showWarning } from "@/lib/notifications/toast";
import BrandLogo from "./brand-logo";

export default function SiteFooter({ dark }: { dark: boolean }) {
  const [email, setEmail] = useState("");

  function handleNewsletterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) {
      showWarning("Enter your email address to continue.");
      return;
    }

    showInfo("Thanks for your interest. Newsletter signup is not connected in this demo.");
    setEmail("");
  }

  return (
    <footer className="caterza-footer border-t border-[#dce8e3] bg-white py-12 dark:border-[#31544b] dark:bg-[#102625]">
      <div className="mx-auto grid max-w-7xl gap-9 px-5 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-10">
        <div>
          <BrandLogo dark={dark} />
          <p className="mt-4 max-w-xs text-[11px] leading-5 text-[#77938d] dark:text-[#a8c9bf]">Thoughtful catering for every special moment. Find a team that makes your table feel like home.</p>
          <div className="mt-4 flex items-center gap-2">
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid size-8 place-items-center rounded-full border border-[#cfe5de] transition hover:border-[#0e766a] hover:text-[#0e766a] dark:border-[#2a6058] dark:hover:text-[#83dfc2]"><svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5 fill-current"><path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21z" /></svg></a>
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid size-8 place-items-center rounded-full border border-[#cfe5de] transition hover:border-[#0e766a] hover:text-[#0e766a] dark:border-[#2a6058] dark:hover:text-[#83dfc2]"><svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5 fill-none stroke-current" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.8" r="1" className="fill-current stroke-none" /></svg></a>
            <a href="https://x.com/" target="_blank" rel="noopener noreferrer" aria-label="X" className="grid size-8 place-items-center rounded-full border border-[#cfe5de] transition hover:border-[#0e766a] hover:text-[#0e766a] dark:border-[#2a6058] dark:hover:text-[#83dfc2]"><svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5 fill-current"><path d="M18.9 1.5h3.5l-7.7 8.8 9 12.2h-7.1L11 15.2l-6.4 7.3H1.1l8.2-9.4L.7 1.5H8l5.1 6.8zM17.7 20.4h2L7.1 3.5H5z" /></svg></a>
          </div>
        </div>
        <div><p className="text-[10px] font-bold uppercase tracking-widest text-[#0b766a]">Explore</p><nav aria-label="Footer navigation" className="mt-4 flex flex-col gap-3 text-[11px] text-[#6f8a84] dark:text-[#b1d2c8]"><Link href="/">Home</Link><Link href="/packages">Catering services</Link><Link href="/about">About us</Link><Link href="/contact">Become a catering partner</Link></nav></div>
        <div><p className="text-[10px] font-bold uppercase tracking-widest text-[#0b766a]">Contact</p><address className="mt-4 flex flex-col gap-3 text-[11px] not-italic leading-5 text-[#6f8a84] dark:text-[#b1d2c8]"><a href="mailto:hello@caterza.com" className="flex items-start gap-2 hover:text-[#0b766a] dark:hover:text-[#83dfc2]"><Mail size={14} className="mt-0.5 shrink-0" /> hello@caterza.com</a><a href="tel:+8801700000000" className="flex items-start gap-2 hover:text-[#0b766a] dark:hover:text-[#83dfc2]"><Phone size={14} className="mt-0.5 shrink-0" /> +880 1700 000000</a><span className="flex items-start gap-2"><MapPin size={14} className="mt-0.5 shrink-0" /> House 12, Road 4, Banani, Dhaka 1213</span></address></div>
        <div><p className="text-[10px] font-bold uppercase tracking-widest text-[#0b766a]">Stay in the loop</p><p className="mt-4 text-[11px] leading-5 text-[#6f8a84] dark:text-[#b1d2c8]">Get ideas for your next gathering in your inbox.</p><form onSubmit={handleNewsletterSubmit} className="mt-3 flex rounded-full border border-[#cfe5de] bg-[#f8fdfb] p-1 dark:border-[#2a6058] dark:bg-[#12433e]"><label htmlFor="footer-newsletter-email" className="sr-only">Email address</label><input id="footer-newsletter-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" className="min-w-0 flex-1 bg-transparent px-3 text-[10px] outline-none placeholder:text-[#77938d] dark:placeholder:text-[#a8c9bf]" /><button type="submit" className="inline-flex items-center gap-1 rounded-full bg-[#0e766a] px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-[#09594f]">Join <ArrowRight size={12} /></button></form></div>
      </div>
      <div className="mx-auto mt-10 flex max-w-7xl flex-col justify-between gap-3 border-t border-[#e5f0ed] px-5 pt-5 text-[10px] text-[#88a19b] sm:flex-row lg:px-10 dark:border-[#22524c]">
        <p>© {new Date().getFullYear()} Caterza. Made for meaningful moments.</p>
        <p><Link href="/privacy" className="transition hover:text-[#0b766a] dark:hover:text-[#83dfc2]">Privacy policy</Link> &nbsp;·&nbsp; <Link href="/terms" className="transition hover:text-[#0b766a] dark:hover:text-[#83dfc2]">Terms of service</Link></p>
      </div>
    </footer>
  );
}
