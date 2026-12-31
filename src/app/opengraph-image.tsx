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
          backgroundColor: "#161412",
          color: "#F4ECE1",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(244, 236, 225, 0.2)",
            paddingBottom: "20px",
            fontSize: "20px",
            color: "#BFB5A8",
            fontWeight: 500,
          }}
        >
          <span style={{ color: "#F4ECE1", fontWeight: 700 }}>YZ</span>
          <span>BINUS University · Network Technology</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "74px",
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1.0,
              color: "#F4ECE1",
            }}
          >
            {PROFILE.name}
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#BFB5A8",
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
            borderTop: "1px solid rgba(244, 236, 225, 0.2)",
            paddingTop: "20px",
            fontSize: "20px",
            color: "#BFB5A8",
            fontWeight: 500,
          }}
        >
          <span>Danadyaksa · Dybro · Bagi Dunia · Anized · +2</span>
          <span style={{ color: "#E09B6B" }}>yazid.mauln@gmail.com</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
