import Link from "next/link";
import { Flame } from "lucide-react";
import Card from "@/src/components/ui/Card";

export default function ReportSafetyCard() {
  return (
    <Card className="flex flex-col items-center justify-center p-8 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-xl bg-[#3E3710]">
        <Flame size={34} className="text-[#FFD600]" />
      </span>
      <h2 className="mt-6 font-primary text-lg font-bold text-white">See something unsafe?</h2>
      <p className="mt-2 max-w-xs font-secondary text-sm text-grey">
        Report an incident, near miss, or hazard in under 2 minutes.
      </p>
      <Link
        href="/employee/reports/new"
        className="mt-6 inline-flex h-11 w-full max-w-xs items-center justify-center rounded-xl bg-primary font-secondary text-base font-semibold text-white transition-colors hover:bg-[#ff8a26]"
      >
        + Report Safety Issue
      </Link>
    </Card>
  );
}
