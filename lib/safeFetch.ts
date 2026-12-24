import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";

/**
 * Fetches a web address a user typed in (RSS feeds). The server must never be
 * tricked into calling its own network, so every connection (redirects
 * included) is checked against the address it really connects to.
 */
const blocked = new net.BlockList();
for (const [ip, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
  ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 3],
] as const) blocked.addSubnet(ip, bits, "ipv4");
const publicV6 = new net.BlockList();
publicV6.addSubnet("2000::", 3, "ipv6");
for (const [ip, bits] of [["2001::", 23], ["2001:db8::", 32], ["2002::", 16]] as const) blocked.addSubnet(ip, bits, "ipv6");

export function isPublicIp(ip: string): boolean {
  if (net.isIPv4(ip)) return !blocked.check(ip, "ipv4");
  return net.isIPv6(ip) && publicV6.check(ip, "ipv6") && !blocked.check(ip, "ipv6");
}

const publicLookup: net.LookupFunction = (host, opts, cb) =>
  dns.lookup(host, { family: opts.family, hints: opts.hints, all: true }, (err, found) => {
    if (!err && (!found.length || found.some((a) => !isPublicIp(a.address)))) err = new Error("That address isn't public.");
    if (err) return cb(err, "", 0);
    if (opts.all) return cb(null, found);
    cb(null, found[0].address, found[0].family);
  });

const MAX_BYTES = 2 * 1024 * 1024;

export async function fetchPublicText(address: string, redirects = 3): Promise<string> {
  const url = new URL(address);
  if (!["http:", "https:"].includes(url.protocol) || url.port || url.username) throw new Error("Only plain web addresses are allowed.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host) && !isPublicIp(host)) throw new Error("That address isn't public."); // an IP is never looked up

  const answer = await new Promise<{ next?: string; text?: string }>((resolve, reject) => {
    const req = (url.protocol === "https:" ? https : http).get(
      url,
      { agent: false, lookup: publicLookup, signal: AbortSignal.timeout(15_000), headers: { "User-Agent": "MyJoby/1.0", Accept: "application/rss+xml, application/xml, text/xml, */*" } },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.destroy();
          return resolve({ next: new URL(res.headers.location, url).href });
        }
        if (status !== 200) {
          res.destroy();
          return reject(new Error(`Feed answered ${status}`));
        }
        const parts: Buffer[] = [];
        let size = 0;
        res.on("data", (b: Buffer) => {
          size += b.length;
          if (size > MAX_BYTES) res.destroy(new Error("Feed is too large."));
          else parts.push(b);
        });
        res.on("end", () => resolve({ text: Buffer.concat(parts).toString("utf8") }));
        res.on("error", reject);
      }
    );
    req.on("error", reject);
  });
  if (answer.next) {
    if (redirects === 0) throw new Error("Too many redirects.");
    return fetchPublicText(answer.next, redirects - 1);
  }
  return answer.text ?? "";
}
