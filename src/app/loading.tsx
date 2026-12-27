import BrandLogo from "@/components/shared/brand-logo";

export default function Loading() {
  return (
    <main role="status" aria-live="polite" className="grid min-h-screen place-items-center bg-[#f2f8f7] px-5 text-center text-[#193936] dark:bg-[#102625] dark:text-[#eaf5f0]">
      <div className="flex flex-col items-center">
        <BrandLogo priority />

        <span className="relative mt-7 grid size-14 place-items-center" aria-hidden="true">
          <span className="absolute inset-0 rounded-full border-2 border-[#c8e6dc] dark:border-[#31544b]" />
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[#145b59] dark:border-t-[#62c6a5]" />
          <span className="size-2 rounded-full bg-[#62c6a5]" />
        </span>

        <p className="mt-5 text-sm font-semibold">Setting the table…</p>
        <p className="mt-1 text-xs text-[#718f89] dark:text-[#b5d7ce]">Loading Caterza, please wait a moment.</p>
        <span className="sr-only">Loading</span>
      </div>
    </main>
  );
}
