import type { MetadataRoute } from "next";

/* Lets Android and Chrome install Citrip to the home screen with its icon. */

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Citrip",
    short_name: "Citrip",
    description: "Your whole day out, planned in seconds.",
    start_url: "/",
    display: "standalone",
    background_color: "#fafafa",
    theme_color: "#fce9dc",
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
