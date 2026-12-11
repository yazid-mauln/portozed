import { ImageResponse } from "next/og";
import { PROFILE } from "@/data/portfolio";

export const alt = `${PROFILE.name} | Software Engineer Portfolio`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#F5F7FA",
          color: "#111827",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #D1D8E3",
            paddingBottom: "20px",
            fontSize: "20px",
            color: "#4B5565",
            fontWeight: 500,
          }}
        >
          <span style={{ color: "#1D5CE5", fontWeight: 600 }}>YZ</span>
          <span>BINUS University · Network Technologies</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "72px",
              fontWeight: 500,
              letterSpacing: "-0.03em",
              lineHeight: 1.04,
              color: "#111827",
            }}
          >
            {PROFILE.name}
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#4B5565",
              lineHeight: 1.35,
            }}
          >
            Software Engineer in Jakarta · React.js, Laravel/PHP, Node.js &amp;
            IoT
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #D1D8E3",
            paddingTop: "20px",
            fontSize: "20px",
            color: "#5A6577",
            fontWeight: 500,
          }}
        >
          <span>Danadyaksa · Dybro · BangunDev · Jenius</span>
          <span style={{ color: "#1D5CE5" }}>yazid.mauln@gmail.com</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
