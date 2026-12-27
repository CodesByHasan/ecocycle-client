import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

const DEMO_USERS = [
  { name: "Demo Customer", email: "customer.demo@ecocycle.example", phone: "+8801711000001", role: "CUSTOMER" },
  { name: "Demo Operator", email: "operator.demo@ecocycle.com", phone: "+8801711000002", role: "OPERATOR" },
] as const;

async function main() {
  const { DATABASE_URL, BETTER_AUTH_SECRET, DEMO_PASSWORD, DEMO_OPERATOR_PASSWORD } = process.env;

  if (!DATABASE_URL || !BETTER_AUTH_SECRET || !DEMO_PASSWORD) {
    console.error("DATABASE_URL, BETTER_AUTH_SECRET and DEMO_PASSWORD are required.");
    process.exit(1);
  }

  const client = new MongoClient(DATABASE_URL);
  await client.connect();
  const db = client.db();

  // Minimal instance: only used to create credential accounts with Better Auth hashing.
  const auth = betterAuth({
    secret: BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
    database: mongodbAdapter(db, { client, usePlural: true }),
    emailAndPassword: { enabled: true },
  });

  const users = db.collection("users");

  try {
    for (const demo of DEMO_USERS) {
      const password = demo.role === "OPERATOR" ? DEMO_OPERATOR_PASSWORD || DEMO_PASSWORD : DEMO_PASSWORD;
      if (!(await users.findOne({ email: demo.email }))) {
        await auth.api.signUpEmail({ body: { name: demo.name, email: demo.email, password } });
        console.log(`Created ${demo.email}`);
      }
      await users.updateOne(
        { email: demo.email },
        { $set: { role: demo.role, status: "ACTIVE", phone: demo.phone, updatedAt: new Date() } }
      );
      console.log(`${demo.email} is ${demo.role}`);
    }
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Demo user seed failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
