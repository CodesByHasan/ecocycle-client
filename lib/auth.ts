import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { bearer, jwt } from "better-auth/plugins";
import { ensureMongoConnected, getMongoClient, getMongoDb } from "./mongodb";
import { registerSchema } from "./validation/auth";

const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  appName: "EcoCycle",
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL,
  trustedOrigins: [baseURL],
  database: mongodbAdapter(getMongoDb(), {
    client: getMongoClient(),
    usePlural: true,
  }),
  hooks: {
    // Runs before every auth endpoint and auth.api call.
    before: createAuthMiddleware(async (ctx) => {
      await ensureMongoConnected();

      // Backend validation for public registration.
      if (ctx.path === "/sign-up/email") {
        const result = registerSchema.safeParse(ctx.body);
        if (!result.success) {
          throw new APIError("BAD_REQUEST", {
            message: result.error.issues[0]?.message ?? "Invalid registration details",
          });
        }
      }
    }),
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
  },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
      }
    : {},
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: { enabled: false },
  },
  user: {
    additionalFields: {
      // Server-owned: clients can never submit or change these.
      role: { type: "string", required: true, defaultValue: "CUSTOMER", input: false },
      status: { type: "string", required: true, defaultValue: "ACTIVE", input: false },
      phone: { type: "string", required: false, defaultValue: null, input: true },
    },
  },
  plugins: [
    jwt({
      schema: { jwks: { modelName: "jwks" } },
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          sub: user.id,
          email: user.email,
          role: user.role,
        }),
      },
    }),
    bearer(),
    nextCookies(),
  ],
});

export type BetterAuthSession = typeof auth.$Infer.Session;
