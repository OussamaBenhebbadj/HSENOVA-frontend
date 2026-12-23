"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import AuthLeft from "@/src/components/auth/AuthLeft";
import AcceptInvitationForm from "@/src/components/auth/AcceptInvitationForm";

function AcceptInvitationContent() {
  const token = useSearchParams().get("token") ?? "";
  return <AcceptInvitationForm token={token} />;
}

export default function AcceptInvitationPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background">
      <div className="mx-16 my-4 flex min-h-164 w-1024 flex-row gap-6 rounded-lg border-1 border-grey bg-background">
        <div className="flex w-1/2 flex-col border-r-1 border-grey">
          <AuthLeft />
        </div>
        <div className="flex w-1/2 flex-col">
          <Suspense fallback={null}>
            <AcceptInvitationContent />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
