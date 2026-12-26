import PageHeader from "@/src/components/ui/PageHeader";
import AccountTab from "@/src/features/settings/components/AccountTab";

export default function EmployeeProfilePage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Profile" description="Your personal information and password." />
      <AccountTab />
    </div>
  );
}
