import type { Metadata } from "next";
import { ProsePage } from "@/components/public/ProsePage";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPolicyPage() {
  return (
    <ProsePage title="Privacy policy" intro="How EcoCycle handles the information you give us.">
      <section>
        <h2>What we collect</h2>
        <p className="mt-2">
          Your name, email address and phone number, the pickup addresses and waste details you submit, and payment
          status information. Card details are entered on our payment provider&apos;s page and are never stored by
          EcoCycle.
        </p>
      </section>
      <section>
        <h2>How we use it</h2>
        <ul className="mt-2">
          <li>To create your account and process collection requests.</li>
          <li>To let operators contact you and reach your pickup address.</li>
          <li>To verify payments and show your payment history.</li>
        </ul>
      </section>
      <section>
        <h2>Who can see it</h2>
        <p className="mt-2">
          Admins can see all requests. An operator can see only the requests assigned to them. A customer can see only
          their own records.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p className="mt-2">Questions about your data? Email hasanmh9988770@gmail.com.</p>
      </section>
    </ProsePage>
  );
}
