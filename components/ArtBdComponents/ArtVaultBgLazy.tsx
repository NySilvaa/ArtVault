"use client";

import dynamic from "next/dynamic";

const ArtVaultBg = dynamic(() => import("./ArtVaultBg"), {
  ssr: false,
  loading: () => <div style={{ height: "100dvh", background: "#f7f7f5" }} aria-hidden="true" />,
});

export default ArtVaultBg;