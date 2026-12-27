import type { Metadata } from "next";
import { ProsePage } from "@/components/public/ProsePage";

export const metadata: Metadata = { title: "Terms and conditions" };

export default function TermsPage() {
  return (
    <ProsePage title="Terms and conditions" intro="Please read these terms before using EcoCycle.">
      <section>
        <h2>Requests</h2>
        <p className="mt-2">
          A request is subject to admin approval. We may reject a request before collection starts, and we will tell you
          why.
        </p>
      </section>
      <section>
        <h2>Pricing and payment</h2>
        <ul className="mt-2">
          <li>
            The estimated fee is a guide. The final fee is calculated from the actual collected weight and the price per
            kg shown when you made the request.
          </li>
          <li>Payment is made online in BDT after collection. A failed or cancelled payment can be retried.</li>
        </ul>
      </section>
      <section>
        <h2>Cancellation</h2>
        <p className="mt-2">
          You can cancel while a request is Requested, Approved or Scheduled. Once collection has started a request
          cannot be cancelled.
        </p>
      </section>
      <section>
        <h2>Accepted waste</h2>
        <p className="mt-2">
          Only the categories listed on the Waste Categories page are accepted. Please do not include hazardous or
          prohibited items.
        </p>
      </section>
    </ProsePage>
  );
}
