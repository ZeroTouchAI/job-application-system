import type { NextAuthOptions } from "next-auth";
import { encode as defaultEncode } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { checkRateLimit } from "./rateLimit";

/**
 * Self-contained email/password auth — no third-party auth vendor
 * required, keeping the project free and dependency-light for anyone
 * self-hosting it. Swap in an OAuth provider later if desired; this is
 * intentionally the simplest thing that works.
 */
const REMEMBER_SECONDS = 30 * 24 * 60 * 60; // "Remember me" ticked: stay signed in for 30 days
const SHORT_SECONDS = 24 * 60 * 60; // not ticked: signed out after a day

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: REMEMBER_SECONDS },
  jwt: {
    // The sign-in token carries a `remember` flag; unticked sessions get a short life.
    encode: (params) =>
      defaultEncode({
        ...params,
        maxAge: params.token?.remember === false ? SHORT_SECONDS : params.maxAge ?? REMEMBER_SECONDS,
      }),
  },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        remember: { label: "Remember me", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email.trim().toLowerCase();

        // Rate limit per email so an attacker can't brute-force a
        // single account's password by hammering this endpoint,
        // regardless of how many IPs they spread the attempts across.
        const { allowed } = checkRateLimit(`login:${email}`, 5, 15 * 60 * 1000);
        if (!allowed) return null;

        const user = await db.user.findUnique({
          where: { email },
        });
        if (!user) return null;

        // Google-only accounts have no password.
        if (!user.passwordHash) return null;
        const valid = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );
        if (!valid) return null;

        return { id: user.id, email: user.email, remember: credentials.remember !== "0" } as {
          id: string;
          email: string;
        };
      },
    }),
    // Google sign-in, on once Joby's own Google OAuth client is set
    // (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET on Vercel).
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    // First Google sign-in creates the Joby account; same email = same account.
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;
      const email = user.email?.trim().toLowerCase();
      if (!email) return false;
      await db.user.upsert({ where: { email }, update: {}, create: { email, passwordHash: "" } });
      return true;
    },
    async jwt({ token, user, account }) {
      if (user && account?.provider === "google") {
        const u = await db.user.findUnique({ where: { email: user.email!.trim().toLowerCase() } });
        token.id = u?.id;
        token.remember = true;
      } else if (user) {
        token.id = user.id;
        token.remember = (user as { remember?: boolean }).remember !== false;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) (session.user as { id?: string }).id = token.id as string;
      return session;
    },
  },
};
