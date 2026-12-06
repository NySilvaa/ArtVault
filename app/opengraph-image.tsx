import { ImageResponse } from "next/og";

export const alt = "Art Vault - Your Art Gallery";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#212b46",
          color: "#D4AF37",
        }}
      >
        <div style={{ fontSize: 120 }}>Art Vault</div>
        <div style={{ fontSize: 44, color: "#e5e7eb" }}>Your digital art gallery</div>
      </div>
    ),
    size
  );
}