import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt = "MyJoby: find your next job, free";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when someone shares a link to MyJoby. */
export default async function Image() {
  const leaf = await fs.readFile(path.join(process.cwd(), "public", "joby-leaf.svg"), "base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "linear-gradient(135deg, #e7e2ff, #f5e6fb 55%, #ffe9f1)", color: "#17143a" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 64, fontWeight: 700 }}>
          <img src={`data:image/svg+xml;base64,${leaf}`} width={90} height={90} style={{ marginRight: 22 }} alt="" />
          MyJoby
        </div>
        <div style={{ fontSize: 82, fontWeight: 700, marginTop: 44, lineHeight: 1.1 }}>Find Your Next Opportunity</div>
        <div style={{ fontSize: 36, marginTop: 28, color: "#3a3665" }}>Swipe jobs that match your resume. Free and open source.</div>
      </div>
    ),
    size
  );
}
