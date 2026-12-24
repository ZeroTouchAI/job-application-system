/**
 * A link that opens a ready-made email in the person's own Gmail, in a new tab. It needs no key and no permission:
 * they check it, attach their resume (a link cannot attach a file) and press Send themselves.
 * mailto: was used before and did nothing on computers with no mail program set up.
 */
export function gmailDraft(to: string, title: string, company: string): string {
  const q = new URLSearchParams({
    view: "cm",
    fs: "1",
    to,
    su: `Application for ${title}`,
    body: `Hello,\n\nI would like to apply for the ${title} role${company ? ` at ${company}` : ""}. My resume is attached.\n\nThank you,\n`,
  });
  return `https://mail.google.com/mail/?${q.toString().replace(/\+/g, "%20")}`; // a literal + is already %2B
}
