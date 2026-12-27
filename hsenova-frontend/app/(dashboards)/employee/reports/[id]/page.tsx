"use client";

import { useParams } from "next/navigation";
import ReportDetailsView from "@/src/features/employee/reports/components/ReportDetailsView";

export default function EmployeeReportDetailsPage() {
  const { id } = useParams<{ id: string }>();
  return <ReportDetailsView key={id} reportId={Number(id)} />;
}
