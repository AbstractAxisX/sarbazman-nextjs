import { Suspense } from "react";
import ConsultationChatClient from "@/components/ConsultationChatClient";

export default function ConsultationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#eef3fb]" />}>
      <ConsultationChatClient />
    </Suspense>
  );
}
