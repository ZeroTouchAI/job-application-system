/** Owner's other free projects, shown under "Powered by" in every footer. */
const LINKS: [string, string][] = [
  ["Carinly", "https://carinly.com/"],
  ["Effortless Social Media", "https://effortlesssocialmedia.zerotouchai.com/"],
  ["Effortless Cold Calling", "https://effortlesscoldcalling.zerotouchai.com/"],
  ["Effortless UGC", "https://effortlessugc.netlify.app/"],
  ["ManyReply", "https://manyreply-free-docs.vercel.app/"],
  ["Higgsview", "https://higgsview.vercel.app/"],
];

export default function MoreFromMakers({ className = "" }: { className?: string }) {
  return (
    <small className={`more-makers ${className}`}>
      More from the makers:{" "}
      {LINKS.map(([name, url], i) => (
        <span key={name}>
          {i > 0 && " \u00b7 "}
          <a href={`${url}?utm_source=joby&utm_medium=referral`} target="_blank" rel="noreferrer">
            {name}
          </a>
        </span>
      ))}
    </small>
  );
}
