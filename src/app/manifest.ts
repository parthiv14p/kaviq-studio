import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function manifest(): MetadataRoute.Manifest {
  return { name: site.name, short_name: "KAVIQ", description: site.description, start_url: "/", display: "browser", background_color: "#172137", theme_color: "#172137", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}
