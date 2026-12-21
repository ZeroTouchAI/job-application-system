/** Owner's other free projects, shown under "Powered by" in every footer. */
const LINKS: [string, string, string][] = [
  ["Carinly", "https://carinly.com/", "Stay close in a long-distance relationship: private chat, two clocks, visit planning and shared moments."],
  ["Effortless Social Media", "https://effortlesssocialmedia.zerotouchai.com/", "Finds news in your field, writes posts for every platform and publishes them once you approve."],
  ["Effortless Cold Calling", "https://effortlesscoldcalling.zerotouchai.com/", "An AI voice agent that calls your leads, books callbacks and emails you every result."],
  ["Effortless UGC", "https://effortlessugc.netlify.app/", "Upload a product photo and get scroll-stopping UGC-style ad images made from your brand."],
  ["ManyReply", "https://manyreply-free-docs.vercel.app/", "Anyone who comments your keyword on Instagram gets your link in a DM, automatically."],
  ["Higgsview", "https://higgsview.vercel.app/", "A free AI video and image studio with the top models at raw prices, no subscription."],
];

/** `children` (Powered by, version) sits on the same line as the heading. */
export default function MoreFromMakers({ className = "", children }: { className?: string; children?: React.ReactNode }) {
  return (
    <small className={`more-makers ${className}`}>
      <span className="more-makers-head">
        {children}
        <span className="more-makers-title">More from the makers</span>
      </span>
      <span className="more-makers-grid">
        {LINKS.map(([name, url, what]) => (
          <a key={name} href={`${url}?utm_source=joby&utm_medium=referral`} target="_blank" rel="noreferrer">
            <b>{name}</b>
            <span>{what}</span>
          </a>
        ))}
      </span>
    </small>
  );
}
