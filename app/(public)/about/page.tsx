import type { Metadata } from "next";
import { ProsePage } from "@/components/public/ProsePage";

export const metadata: Metadata = { title: "About us" };

export default function AboutPage() {
  return (
    <ProsePage
      title="About EcoCycle"
      intro="EcoCycle makes it easy for households and businesses to hand over their waste and for that waste to be recycled."
    >
      <section>
        <h2>Our mission</h2>
        <p className="mt-2">
          Too much recyclable material ends up in the wrong place. We want waste collection to be easy, fair and
          transparent so that more of it is sorted and recycled.
        </p>
      </section>
      <section>
        <h2>How we work</h2>
        <ul className="mt-2">
          <li>Customers request a pickup and choose the categories and the time that suit them.</li>
          <li>Our admins review each request and assign a trained operator.</li>
          <li>Operators collect and weigh the waste, so you only pay for what is actually collected.</li>
          <li>Collected waste is sorted, and the recycled and non-recycled quantities are recorded and shared with you.</li>
        </ul>
      </section>
      <section>
        <h2>Our values</h2>
        <ul className="mt-2">
          <li>
            <strong>Transparency:</strong> prices are saved when you book and every step is tracked.
          </li>
          <li>
            <strong>Accountability:</strong> payments are verified and recycling results are recorded.
          </li>
          <li>
            <strong>Community:</strong> cleaner neighbourhoods start with sorting waste at home.
          </li>
        </ul>
      </section>
    </ProsePage>
  );
}
