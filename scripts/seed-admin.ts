import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

async function main() {
  const { DATABASE_URL, BETTER_AUTH_SECRET, ADMIN_SEED_EMAIL, ADMIN_SEED_PASSWORD } = process.env;
  const name = process.env.ADMIN_SEED_NAME?.trim() || "EcoCycle Admin";

  if (!DATABASE_URL || !BETTER_AUTH_SECRET || !ADMIN_SEED_EMAIL || !ADMIN_SEED_PASSWORD) {
    console.error("DATABASE_URL, BETTER_AUTH_SECRET, ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD are required.");
    process.exit(1);
  }

  const client = new MongoClient(DATABASE_URL);
  await client.connect();
  const db = client.db();

  // Minimal instance: only used to create the credential account with Better Auth hashing.
  const auth = betterAuth({
    secret: BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
    database: mongodbAdapter(db, { client, usePlural: true }),
    emailAndPassword: { enabled: true },
  });

  const email = ADMIN_SEED_EMAIL.trim().toLowerCase();
  const users = db.collection("users");

  try {
    if (!(await users.findOne({ email }))) {
      await auth.api.signUpEmail({ body: { name, email, password: ADMIN_SEED_PASSWORD } });
      console.log(`Created account for ${email}`);
    }

    await users.updateOne({ email }, { $set: { role: "ADMIN", status: "ACTIVE", updatedAt: new Date() } });
    console.log(`${email} is now ADMIN.`);
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Admin seed failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
