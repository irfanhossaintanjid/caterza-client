import Link from "next/link";
import PublicPageShell from "@/components/shared/public-page-shell";

export type LegalSection = {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

type LegalPageProps = {
  eyebrow: string;
  title: string;
  description: string;
  lastUpdated: string;
  sections: LegalSection[];
  relatedHref: string;
  relatedLabel: string;
};

export default function LegalPage({
  eyebrow,
  title,
  description,
  lastUpdated,
  sections,
  relatedHref,
  relatedLabel,
}: LegalPageProps) {
  return (
    <PublicPageShell className="caterza-legal">
      <section className="border-b border-[#dce8e3] bg-white dark:border-[#31544b] dark:bg-[#122f2d]">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-10 lg:py-20">
          <p className="caterza-eyebrow">{eyebrow}</p>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-[-.05em] sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#526d67] dark:text-[#b8d0c7]">{description}</p>
          <p className="mt-5 inline-flex rounded-full border border-[#dce8e3] bg-[#e8f2ee] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-[#145b59] dark:border-[#31544b] dark:bg-[#193936] dark:text-[#62c6a5]">Last updated: {lastUpdated}</p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-[240px_1fr] lg:gap-10 lg:px-10">
          <aside className="hidden lg:sticky lg:top-6 lg:block lg:self-start">
            <div className="rounded-2xl border border-[#dce8e3] bg-white p-5 shadow-sm dark:border-[#31544b] dark:bg-[#1a3c3a]">
              <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#0b8a77] dark:text-[#62c6a5]">On this page</p>
              <nav aria-label={`${title} sections`} className="mt-4 space-y-2.5">
                {sections.map((section) => (
                  <a key={section.id} href={`#${section.id}`} className="block text-[11px] leading-4 text-[#526d67] transition hover:text-[#145b59] dark:text-[#b8d0c7] dark:hover:text-[#62c6a5]">{section.title}</a>
                ))}
              </nav>
              <div className="mt-5 border-t border-[#e5f0ed] pt-4 dark:border-[#31544b]">
                <p className="text-[10px] text-[#78918c] dark:text-[#a9c9c0]">Related document</p>
                <Link href={relatedHref} className="mt-1 inline-flex text-[11px] font-bold text-[#145b59] hover:underline dark:text-[#83dfc2]">{relatedLabel}</Link>
              </div>
            </div>
          </aside>

          <div className="space-y-4">
            {sections.map((section, index) => (
              <article key={section.id} id={section.id} className="scroll-mt-6 rounded-2xl border border-[#dce8e3] bg-white p-5 shadow-sm dark:border-[#31544b] dark:bg-[#1a3c3a] sm:p-7">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-[#e8f2ee] text-[10px] font-bold tabular-nums text-[#145b59] dark:bg-[#193936] dark:text-[#62c6a5]">{String(index + 1).padStart(2, "0")}</span>
                  <h2 className="text-lg font-bold tracking-[-.025em] text-[#193936] dark:text-white">{section.title}</h2>
                </div>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-3 text-[13px] leading-7 text-[#526d67] dark:text-[#b8d0c7]">{paragraph}</p>
                ))}
                {section.bullets && (
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-[13px] leading-7 text-[#526d67] dark:text-[#b8d0c7]">
                    {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                  </ul>
                )}
              </article>
            ))}
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/" className="caterza-button-secondary">Back to Home</Link>
              <Link href={relatedHref} className="caterza-button-secondary">{relatedLabel}</Link>
            </div>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
