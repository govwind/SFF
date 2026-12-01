
import Image from "next/image";
import Link from "next/link";

export function Header() {
  return (
    <header className="absolute left-0 right-0 top-0 z-50 flex h-20 items-center justify-between px-8 md:px-20">
      <Link href="/projects" className="flex items-center">
        <Image
          src="/logo.png"
          alt="SSF"
          width={160}
          height={50}
          priority
          className="h-10 w-auto object-contain"
        />
      </Link>
    </header>
  );
}
