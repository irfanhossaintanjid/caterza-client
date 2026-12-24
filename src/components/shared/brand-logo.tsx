import darkLogo from "@/app/assets/Caterza-Dark-Mode-Logo.png";
import lightLogo from "@/app/assets/Caterza-Light-Mode-Logo.png";
import Image from "next/image";
import Link from "next/link";

export default function BrandLogo({ dark = false, priority = false }: { dark?: boolean; priority?: boolean }) {
  return (
    <Link href="/" aria-label="Caterza home" className="inline-flex shrink-0">
      <Image
        src={dark ? darkLogo : lightLogo}
        alt="Caterza"
        width={48}
        height={48}
        priority={priority}
        className="size-11 rounded-xl object-cover"
      />
    </Link>
  );
}
