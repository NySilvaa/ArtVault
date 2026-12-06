import type { MetadataRoute } from "next";
import { ROUTES } from "@/libs/route";

const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [ROUTES.home, ROUTES.landing, ROUTES.painters, ROUTES.paintings, ROUTES.aboutUs, ROUTES.story];

  return pages.map((path) => ({
    url: `${base}${path === "/" ? "" : path}`,
    lastModified: new Date(),
  }));
}