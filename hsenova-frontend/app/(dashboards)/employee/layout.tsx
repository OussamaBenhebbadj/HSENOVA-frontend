import { CurrentUserProvider } from "@/src/components/providers/CurrentUserProvider";
import { ToastProvider } from "@/src/components/providers/ToastProvider";
import EmployeeSidebar from "@/src/features/employee/components/EmployeeSidebar";
import EmployeeSearchHeader from "@/src/features/employee/components/EmployeeSearchHeader";

export default function EmployeeLayout({ children }: { children: React.ReactNode }) {
  return (
    <CurrentUserProvider requiredRole="Employee">
      <ToastProvider>
        <div className="flex h-screen bg-background">
          <EmployeeSidebar />
          <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
            <EmployeeSearchHeader />
            <div className="flex-1 px-6 pb-12 pt-6 lg:px-10">{children}</div>
          </main>
        </div>
      </ToastProvider>
    </CurrentUserProvider>
  );
}
