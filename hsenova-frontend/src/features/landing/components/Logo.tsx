import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="HSENova home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.svg" alt="" className="h-10 w-10" />
      <span className="flex flex-col leading-tight">
        <span className="font-primary text-lg font-bold text-white">HSENova</span>
        <span className="font-secondary text-[10px] tracking-[0.18em] text-grey">SAFETY MANAGEMENT PLATFORM</span>
      </span>
    </Link>
  );
}
