import { ArrowRight, UsersRound } from "lucide-react/dist/cjs/lucide-react.js";
import Link from "next/link";
import type { CatalogPackage } from "@/lib/catalog-api";

const fallbackImage = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85";

function ImageFrame({ src, alt }: { src: string; alt: string }) {
  return <div role="img" aria-label={alt} className="aspect-[4/3] bg-cover bg-center transition duration-300 group-hover:brightness-95" style={{ backgroundImage: `url(${src})` }} />;
}

export default function PackageCard({ packageItem, customerMode = false }: { packageItem: CatalogPackage; customerMode?: boolean }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-[#dce8e3] bg-white dark:border-[#31544b] dark:bg-[#1a3c3a]">
      <ImageFrame src={packageItem.image || fallbackImage} alt={packageItem.name} />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3"><p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#145b59] dark:text-[#62c6a5]">{packageItem.category}</p><span className="flex items-center gap-1 text-[10px] text-[#526d67] dark:text-[#b8d0c7]"><UsersRound size={12} /> {packageItem.minGuests ?? "—"}+</span></div>
        <h3 className="mt-3 text-lg font-semibold leading-tight tracking-[-.03em] text-[#193936] dark:text-[#eaf5f0]">{packageItem.name}</h3>
        <p className="mt-2 min-h-10 text-xs leading-5 text-[#526d67] dark:text-[#b8d0c7]">{packageItem.description}</p>
        <div className="mt-4 border-t border-[#edf3f1] pt-3 dark:border-[#31544b]"><p className="text-[10px] font-bold uppercase tracking-[.1em] text-[#78918c] dark:text-[#b8d0c7]">Menu highlights</p><div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">{packageItem.menuItems.slice(0, 2).map((menuItem) => <span key={menuItem._id ?? menuItem.name} className="flex items-center gap-1.5 text-[10px] text-[#526d67] dark:text-[#b8d0c7]"><span className="size-1 rounded-full bg-[#62c6a5]" />{menuItem.name}</span>)}</div></div>
        <div className="mt-auto pt-5"><div className="flex items-end justify-between border-t border-[#edf3f1] pt-4 dark:border-[#31544b]"><p><span className="block text-[10px] text-[#78918c] dark:text-[#b8d0c7]">From</span><strong className="text-lg font-semibold text-[#145b59] dark:text-[#62c6a5]">৳{packageItem.pricePerPerson.toLocaleString()}</strong><span className="text-[10px] text-[#78918c]"> / person</span></p><p className="text-right text-[10px] text-[#526d67] dark:text-[#b8d0c7]">Minimum<br />{packageItem.minGuests ?? "—"} guests</p></div><div className={customerMode ? "mt-5 grid grid-cols-2 gap-2" : "mt-5"}><Link href={`/packages/${packageItem._id}`} className="caterza-button-secondary min-h-10 px-2 text-[10px]">View details <ArrowRight size={12} /></Link>{customerMode && <Link href={`/dashboard/customer/bookings/new?packageId=${encodeURIComponent(packageItem._id)}`} className="caterza-button-primary min-h-10 px-2 text-[10px]">Book package</Link>}</div></div>
      </div>
    </article>
  );
}
