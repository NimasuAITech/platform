import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { bearer } from "better-auth/plugins";
import { db } from "@nimasu/db-core";
import { users, sessions, accounts, verifications } from "@nimasu/db-core";
import { env } from "@nimasu/config";

// Cross-subdomain session cookies. In production the platform runs on real
// subdomains (demo.platform.com) that must share one cookie, so we set
// Domain=.platform.com. In local dev the base domain is bare `localhost`,
// which Chrome refuses to store a `Domain=.localhost` cookie for — so we fall
// back to a host-only cookie (no Domain), scoped to the current origin. This
// still works because sign-in and dashboard share the same `demo.localhost`
// origin locally.
const baseDomain = env.PLATFORM_DOMAIN.split(":")[0] ?? env.PLATFORM_DOMAIN;
const supportsCrossSubdomain = baseDomain.includes(".");
const cookieDomain = `.${baseDomain}`;

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: users,
      session: sessions,
      account: accounts,
      verification: verifications,
    },
  }),

  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,

  // Trust requests from any subdomain of the platform domain
  trustedOrigins: [
    env.BETTER_AUTH_URL,
    `http://*.${env.PLATFORM_DOMAIN}`,
    `https://*.${env.PLATFORM_DOMAIN}`,
  ],

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },

  socialProviders: {
    ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {}),
    ...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
      ? {
          github: {
            clientId: env.GITHUB_CLIENT_ID,
            clientSecret: env.GITHUB_CLIENT_SECRET,
          },
        }
      : {}),
  },

  plugins: [
    // Lets native/mobile clients authenticate via `Authorization: Bearer <token>`
    // instead of cookies. Web continues to use cookies unchanged.
    bearer(),
  ],

  advanced: {
    crossSubDomainCookies: supportsCrossSubdomain
      ? { enabled: true, domain: cookieDomain }
      : { enabled: false },
    // Multi-tenancy is enforced by our own tenants/memberships tables + withTenant();
    // the drizzle adapter's schema check reads JS property names and flags mapped
    // snake_case columns (avatar_url, image) as false-positives, so skip it.
    // Cast: `validateSchema` lands in better-auth types >=1.7.4; platform still
    // resolves 1.7.1 type defs but runtime uses 1.7.4 which honors the flag.
    database: { validateSchema: false } as never,
  },

  session: {
    expiresIn: 60 * 60, // 1 hour per session
    updateAge: 60 * 60,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },

  user: {
    additionalFields: {
      avatarUrl: {
        type: "string",
        required: false,
        fieldName: "avatar_url",
      },
    },
  },
});

export type Auth = typeof auth;
export type Session = typeof auth.$Infer.Session;

