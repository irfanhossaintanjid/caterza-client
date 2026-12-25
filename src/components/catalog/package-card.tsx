import { ArrowRight } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import type { CatalogPackage } from "@/lib/catalog-api";

const fallbackImage = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85";

function ImageFrame({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return <div role="img" aria-label={alt} className={`bg-cover bg-center ${className}`} style={{ backgroundImage: `url(${src})` }} />;
}

export default function PackageCard({ packageItem, customerMode = false }: { packageItem: CatalogPackage; customerMode?: boolean }) {
  return (
    <article className="group overflow-hidden rounded-xl border border-[#dce8e3] bg-white dark:border-[#31544b] dark:bg-[#1a3c3a]">
      <ImageFrame src={packageItem.image || fallbackImage} alt={packageItem.name} className="h-48 transition duration-300 group-hover:scale-[1.02]" />
      <div className="p-5">
        <p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#145b59] dark:text-[#62c6a5]">{packageItem.category}</p>
        <h3 className="mt-2 text-base font-bold tracking-[-.02em]">{packageItem.name}</h3>
        <p className="mt-2 min-h-10 text-xs leading-5 text-[#526d67] dark:text-[#b8d0c7]">{packageItem.description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {packageItem.menuItems.slice(0, 2).map((menuItem) => <span key={menuItem._id ?? menuItem.name} className="rounded-md bg-[#f2f8f7] px-2 py-1 text-[10px] text-[#526d67] dark:bg-[#214640] dark:text-[#b8d0c7]">{menuItem.name}</span>)}
        </div>
        <div className="mt-5 flex items-end justify-between border-t border-[#edf3f1] pt-4 dark:border-[#31544b]">
          <p><span className="block text-[10px] text-[#78918c] dark:text-[#b8d0c7]">From</span><strong className="text-sm text-[#145b59] dark:text-[#62c6a5]">৳{packageItem.pricePerPerson.toLocaleString()}</strong><span className="text-[10px] text-[#78918c]"> / person</span></p>
          <p className="text-right text-[10px] text-[#526d67] dark:text-[#b8d0c7]">Min {packageItem.minGuests ?? "—"} guests</p>
        </div>
        <div className={customerMode ? "mt-5 grid grid-cols-2 gap-2" : "mt-5"}>
          <Link href={`/packages/${packageItem._id}`} className="caterza-button-secondary min-h-10 px-2 text-[10px]">View details <ArrowRight size={12} /></Link>
          {customerMode && <Link href={`/dashboard/customer/bookings/new?packageId=${encodeURIComponent(packageItem._id)}`} className="caterza-button-primary min-h-10 px-2 text-[10px]">Book package</Link>}
        </div>
      </div>
    </article>
  );
}
