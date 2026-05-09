"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";

export function Logo() {
  const pathname = usePathname();
  return (
    <span className="text-sm md:text-base tracking-widest font-bold uppercase">
      {pathname === "/" ? (
        <span className="cursor-default pr-2">Ricky Vian</span>
      ) : (
        <Link
          href="/"
          className="hover:text-neutral-500 transition-colors p-2 -ml-2"
        >
          Ricky Vian
        </Link>
      )}
    </span>
  );
}
