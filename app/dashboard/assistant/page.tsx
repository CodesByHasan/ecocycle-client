import type { Metadata } from "next";
import { ChatAssistant } from "@/components/customer/ChatAssistant";
import { PageHeader } from "@/components/dashboard/PageHeader";

export const metadata: Metadata = { title: "AI assistant" };

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="AI waste assistant"
        description="Get help with waste categories, recycling and requesting a pickup."
      />
      <ChatAssistant />
    </div>
  );
}
