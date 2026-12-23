import Header from "@/src/components/dashboards/CompanyAdmin/Header";
import Sidebar from "@/src/components/dashboards/CompanyAdmin/SideBar";
import { CurrentUserProvider } from "@/src/components/providers/CurrentUserProvider";
import { ToastProvider } from "@/src/components/providers/ToastProvider";

export default function CompanyAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <CurrentUserProvider requiredRole="Company admin">
      <ToastProvider>
        <div className="flex h-screen bg-background">
          <Sidebar />
          <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
            <Header />
            <div className="flex-1 px-6 pb-12 pt-6 lg:px-10">{children}</div>
          </main>
        </div>
      </ToastProvider>
    </CurrentUserProvider>
  );
}
