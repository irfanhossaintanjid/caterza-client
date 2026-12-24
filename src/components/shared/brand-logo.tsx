import darkLogo from "@/app/assets/Caterza-Dark-Icon.png";
import lightLogo from "@/app/assets/Caterza-Light-Icon.png";
import Image from "next/image";
import Link from "next/link";

export default function BrandLogo({ dark = false, priority = false }: { dark?: boolean; priority?: boolean }) {
  return (
    <Link href="/" aria-label="Caterza home" className={`inline-flex items-center gap-2 text-sm font-bold tracking-tight ${dark ? "text-white" : "text-[#0d4945]"}`}>
      <Image
        src={dark ? darkLogo : lightLogo}
        alt="Caterza logo"
        width={36}
        height={36}
        priority={priority}
        className="size-8 rounded-lg object-cover"
      />
      <span>Caterza</span>
    </Link>
  );
}
