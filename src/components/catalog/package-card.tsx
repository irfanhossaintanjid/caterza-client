import { ArrowRight } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import type { CatalogPackage } from "@/lib/catalog-api";

const fallbackImage = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85";

function ImageFrame({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return <div role="img" aria-label={alt} className={`bg-cover bg-center ${className}`} style={{ backgroundImage: `url(${src})` }} />;
}

export default function PackageCard({ packageItem, customerMode = false }: { packageItem: CatalogPackage; customerMode?: boolean }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-[#e0efeb] bg-[#fbfefd] transition hover:-translate-y-1 hover:shadow-lg dark:border-[#23544e] dark:bg-[#103f3b]">
      <ImageFrame src={packageItem.image || fallbackImage} alt={packageItem.name} className="h-44" />
      <div className="p-4">
        <span className="rounded-full bg-[#e5f7f0] px-2 py-1 text-[9px] font-semibold text-[#178371] dark:bg-[#19584f] dark:text-[#b6efdc]">{packageItem.category}</span>
        <h3 className="mt-4 text-sm font-bold">{packageItem.name}</h3>
        <p className="mt-2 min-h-10 text-[11px] leading-5 text-[#78918c] dark:text-[#a9c9c0]">{packageItem.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {packageItem.menuItems.slice(0, 2).map((menuItem) => <span key={menuItem._id ?? menuItem.name} className="rounded-full border border-[#d9ece6] px-2 py-1 text-[9px] text-[#6e8a83] dark:border-[#2b6159] dark:text-[#b0d0c6]">{menuItem.name}</span>)}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#edf4f2] pt-3 text-[10px] dark:border-[#28564f]">
          <p className="font-bold text-[#0d766a] dark:text-[#9de5cc]">৳{packageItem.pricePerPerson.toLocaleString()} <span className="font-normal text-[#8da39f]">/ person</span></p>
          <p className="text-right text-[#78918c] dark:text-[#b0d0c6]">Min {packageItem.minGuests ?? "—"} guests</p>
        </div>
        <div className={customerMode ? "mt-4 grid grid-cols-2 gap-2" : "mt-4"}>
          <Link href={`/packages/${packageItem._id}`} className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#b9ddd3] px-2 py-2 text-[9px] font-bold text-[#0b766a] dark:border-[#34736b] dark:text-[#9de5cc]">View details <ArrowRight size={11} /></Link>
          {customerMode && <Link href={`/dashboard/customer/bookings/new?packageId=${encodeURIComponent(packageItem._id)}`} className="inline-flex items-center justify-center rounded-lg bg-[#145b59] px-2 py-2 text-[9px] font-bold text-white transition hover:bg-[#0c4947]">Book this package</Link>}
        </div>
      </div>
    </article>
  );
}
