import type { NextAuthOptions } from "next-auth";
import { encode as defaultEncode } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { checkRateLimit, getClientIp } from "./rateLimit";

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
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email.trim().toLowerCase();

        // Slow down password guessing: per person and place, per place, and
        // per account however many places the guesses come from. The last one
        // is higher so a stranger can't easily lock someone out.
        const ip = getClientIp(new Headers(req.headers as Record<string, string>));
        const quarter = 15 * 60 * 1000;
        for (const [key, limit] of [[`login:${email}:${ip}`, 10], [`login-ip:${ip}`, 40], [`login-email:${email}`, 60]] as const) {
          if (!(await checkRateLimit(key, limit, quarter)).allowed) throw new Error("TOO_MANY");
        }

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
    // Google sign-in, on once MyJoby's own Google OAuth client is set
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
    // First Google sign-in creates the MyJoby account; same email = same account.
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google") return true;
      const email = user.email?.trim().toLowerCase();
      if (!email) return false;
      if ((profile as { email_verified?: boolean } | undefined)?.email_verified === false) return false;
      const u = await db.user.findUnique({ where: { email }, select: { googleAt: true } });
      // Sign-up by password doesn't prove who owns an email. Google does. So the
      // first Google sign-in drops any password set before it, and jwt() below
      // ends the sessions opened with it: nobody can open an account in someone
      // else's name and wait inside it for them.
      if (!u) await db.user.create({ data: { email, passwordHash: "", googleAt: new Date() } });
      else if (!u.googleAt) await db.user.update({ where: { email }, data: { passwordHash: "", googleAt: new Date() } });
      return true;
    },
    async jwt({ token, user, account }) {
      if (user && account?.provider === "google") {
        const u = await db.user.findUnique({ where: { email: user.email!.trim().toLowerCase() } });
        token.id = u?.id;
        token.remember = true;
        token.at = Date.now();
      } else if (user) {
        token.id = user.id;
        token.remember = (user as { remember?: boolean }).remember !== false;
        token.at = Date.now();
      } else if (token.id) {
        // Every request: a deleted account, or a session from before the first Google sign-in, is signed out.
        const u = await db.user.findUnique({ where: { id: token.id as string }, select: { googleAt: true } });
        if (!u || (u.googleAt && (Number(token.at) || 0) < u.googleAt.getTime())) delete token.id;
      }
      return token;
    },
    async session({ session, token }) {
      // No id means signed out. Never hand the routes a user without one:
      // Prisma reads "userId: undefined" as "everybody".
      if (session.user && token.id) (session.user as { id?: string }).id = token.id as string;
      else delete session.user;
      return session;
    },
  },
};
