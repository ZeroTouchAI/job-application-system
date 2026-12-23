import assert from "node:assert";
import { webUrl } from "./cleanText";
import { fetchPublicText, isPublicIp } from "./safeFetch";
import { searchData } from "./searchInput";

assert.equal(webUrl("javascript:alert(1)"), null);
assert.equal(webUrl(" JaVaScRiPt:alert(1)"), null);
assert.equal(webUrl("data:text/html,x"), null);
assert.equal(webUrl("https://a.com/x"), "https://a.com/x");
for (const ip of ["127.0.0.1", "10.1.2.3", "169.254.169.254", "172.20.0.1", "192.168.1.1", "0.0.0.0", "255.255.255.255", "::1", "::ffff:127.0.0.1", "fd00::1", "fe80::1", "64:ff9b::7f00:1", "2002:7f00:1::"])
  assert.equal(isPublicIp(ip), false, ip);
for (const ip of ["8.8.8.8", "172.32.0.1", "2606:4700::1111"]) assert.equal(isPublicIp(ip), true, ip);
const d = searchData({ niche: " Cook ", greenhouseBoards: ["ok-co", "../x", "a/b"], rssFeeds: ["file:///etc/passwd", "https://a.com/f"], keywords: [{ a: 1 }, "x"] })!;
assert.deepEqual([d.niche, d.greenhouseBoards, d.rssFeeds, d.keywords], ["Cook", ["ok-co"], ["https://a.com/f"], ["x"]]);
assert.equal(searchData({ niche: " " }), null);

(async () => {
  // localtest.me is a public name that points at 127.0.0.1.
  for (const u of ["http://127.0.0.1/", "http://2130706433/", "http://[::1]/", "http://localhost/", "http://localtest.me/", "https://a.com:8080/", "file:///etc/passwd"])
    await assert.rejects(fetchPublicText(u), u);
  assert.match(await fetchPublicText("https://hnrss.org/jobs"), /<rss/);
  console.log("safety checks ok");
})();
