import Link from "next/link";
import { Construction } from "lucide-react";
import Card from "./Card";
import PageHeader from "./PageHeader";

/** Page provisoire pour une fonctionnalité pas encore développée */
export default function ComingSoon({ title, description, backHref }: { title: string; description: string; backHref: string }) {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={title} description={description} />
      <Card tone="panel" className="flex flex-col items-center px-6 py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#47250F]">
          <Construction size={30} className="text-primary" />
        </span>
        <p className="mt-5 font-primary text-lg font-bold text-white">Coming soon</p>
        <p className="mt-2 max-w-md font-secondary text-sm text-grey">This page is being built and will be available shortly.</p>
        <Link href={backHref} className="mt-6 font-secondary text-sm font-medium text-primary hover:underline">
          Back to dashboard
        </Link>
      </Card>
    </div>
  );
}
