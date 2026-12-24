/**
 * Sign-up links for the services MyJoby users bring their own keys for.
 * Apify pays referrers (up to 30% recurring, apify.com/partners/affiliate):
 * put the owner's referral link here once the affiliate account is approved.
 * Groq has no affiliate program, so it's a plain link.
 */
export const APIFY_SIGNUP = "https://console.apify.com/sign-up";
export const GROQ_SIGNUP = "https://console.groq.com/keys";

/**
 * Course links for skills a job asks for that the user's resume lacks.
 * Coursera and Udemy pay affiliates through Impact. Once approved, set
 * COURSE_AFFILIATE_PREFIX to the Impact deep-link prefix (it ends in "?u=");
 * the course URL is appended to it, encoded.
 */
const COURSE_AFFILIATE_PREFIX = "";
export function courseLink(skill: string): string {
  const url = `https://www.coursera.org/search?query=${encodeURIComponent(skill)}`;
  return COURSE_AFFILIATE_PREFIX ? COURSE_AFFILIATE_PREFIX + encodeURIComponent(url) : url;
}
