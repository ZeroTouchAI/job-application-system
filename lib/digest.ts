import { db } from "./db";

/**
 * Morning email after the nightly search: new matches, saved jobs waiting
 * to be applied for, and applications due a follow-up. Sent through Resend
 * (free: 3,000 emails a month) from Joby's own account. Off until
 * RESEND_API_KEY and EMAIL_FROM are set. Goes to the email on the user's Profile (their contact email), else their
 * login email. Only goes to users who ticked
 * "Email me a morning summary" on their Profile page.
 */
export async function sendMorningDigests(): Promise<number> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return 0;
  const appUrl = process.env.APP_URL || "https://job-application-system-wine.vercel.app";

  const users = await db.user.findMany({
    where: { emailDigest: true },
    select: { id: true, email: true, lastSyncNewCount: true, profile: { select: { fullName: true, email: true } } },
  });
  const day = 86_400_000;
  let sent = 0;
  for (const u of users) {
    const [waiting, followUps] = await Promise.all([
      db.application.count({
        where: { userId: u.id, status: { in: ["queued", "drafted"] }, swipedAt: { lt: new Date(Date.now() - 3 * day) } },
      }),
      db.application.count({
        where: { userId: u.id, status: "applied", appliedAt: { lt: new Date(Date.now() - 7 * day) } },
      }),
    ]);
    const lines = [
      u.lastSyncNewCount > 0 && `${u.lastSyncNewCount} new job${u.lastSyncNewCount === 1 ? "" : "s"} matched you overnight.`,
      waiting > 0 && `${waiting} saved job${waiting === 1 ? " is" : "s are"} waiting for you to apply.`,
      followUps > 0 && `${followUps} application${followUps === 1 ? " is" : "s are"} due a follow-up email.`,
    ].filter(Boolean) as string[];
    if (!lines.length) continue;

    const name = u.profile?.fullName?.split(" ")[0]?.replace(/[<>&"]/g, "");
    const html = `<p>Good morning${name ? ` ${name}` : ""},</p><ul>${lines.map((l) => `<li>${l}</li>`).join("")}</ul>
<p><a href="${appUrl}/dashboard">Open Joby</a></p>
<p style="color:#888;font-size:12px">You get this because you turned on the morning summary. Turn it off on your Profile page in Joby.</p>`;
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: u.profile?.email || u.email, subject: lines[0], html }),
      });
      if (res.ok) sent++;
      else console.error("Digest email failed:", res.status, await res.text());
    } catch (err) {
      console.error("Digest email failed:", err);
    }
  }
  return sent;
}
