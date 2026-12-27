import { ChefHat, MoveUpRight } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import type { ChatRecommendation } from "@/types/chatbot";

function formatBdt(value: number) {
  return `BDT ${new Intl.NumberFormat("en-BD").format(value)}`;
}

export function PackageRecommendation({ packageItem }: { packageItem: ChatRecommendation }) {
  return (
    <article className="overflow-hidden rounded-xl border border-[#dce8e3] bg-white dark:border-[#31544b] dark:bg-[#1a3c3a]">
      <div className="flex gap-3 p-3">
        <div className="size-16 shrink-0 overflow-hidden rounded-lg bg-[#e8f2ee] dark:bg-[#193936]">
          {packageItem.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={packageItem.image} alt="" className="size-full object-cover" />
          ) : (
            <div className="grid size-full place-items-center text-[#145b59] dark:text-[#62c6a5]">
              <ChefHat size={18} aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#0d766a] dark:text-[#62c6a5]">
                {packageItem.category}
              </p>
              <h3 className="mt-0.5 truncate text-[13px] font-bold text-[#193936] dark:text-[#eaf5f0]">
                {packageItem.name}
              </h3>
            </div>
            <span className="shrink-0 text-[11px] font-bold text-[#145b59] dark:text-[#a9ead5]">
              {formatBdt(packageItem.pricePerPerson)} / person
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-[#526d67] dark:text-[#b8d0c7]">
            {packageItem.description || "No description provided."}
          </p>
        </div>
      </div>
      <div className="border-t border-[#edf3f1] px-3 py-2.5 dark:border-[#31544b]">
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[#526d67] dark:text-[#b8d0c7]">
          <span>Minimum: {packageItem.minGuests ?? "Not specified"} guests</span>
          {packageItem.estimatedTotal !== null && <span>Estimated: {formatBdt(packageItem.estimatedTotal)}</span>}
        </div>
        {(packageItem.meetsMinimum !== null || packageItem.withinBudget !== null) && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {packageItem.meetsMinimum !== null && (
              <span className={`rounded-full px-2 py-1 text-[9px] font-bold ${packageItem.meetsMinimum ? "bg-[#e5f8ef] text-[#267267] dark:bg-[#164c46] dark:text-[#a9ead5]" : "bg-[#fff3df] text-[#9a5b12] dark:bg-[#4c3417] dark:text-[#f2c98d]"}`}>
                {packageItem.meetsMinimum ? "Meets guest minimum" : "Below guest minimum"}
              </span>
            )}
            {packageItem.withinBudget !== null && (
              <span className={`rounded-full px-2 py-1 text-[9px] font-bold ${packageItem.withinBudget ? "bg-[#e5f8ef] text-[#267267] dark:bg-[#164c46] dark:text-[#a9ead5]" : "bg-[#fff3df] text-[#9a5b12] dark:bg-[#4c3417] dark:text-[#f2c98d]"}`}>
                {packageItem.withinBudget ? "Within budget" : "Above budget"}
              </span>
            )}
          </div>
        )}
        <Link
          href={packageItem.detailsPath}
          className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-[#145b59] hover:text-[#0d766a] dark:text-[#a9ead5]"
        >
          View package details <MoveUpRight size={12} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
