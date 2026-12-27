import type { Metadata } from "next";
import { ChatAssistant } from "@/components/customer/ChatAssistant";
import { SectionHeading } from "@/components/public/SectionHeading";

export const metadata: Metadata = {
  title: "AI assistant",
  description:
    "Ask EcoCycle's AI assistant about accepted waste categories, recycling, service areas and pickup pricing.",
};

export default function PublicAssistantPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        title="AI waste assistant"
        description="Ask about accepted waste, recycling, prices and service areas. No account needed. The assistant uses our live categories and service areas and cannot see private requests or payments."
      />
      <div className="mt-8">
        <ChatAssistant publicMode />
      </div>
    </div>
  );
}
