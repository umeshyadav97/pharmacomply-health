import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PharmaComply",
    short_name: "PharmaComply",
    description:
      "Access pharmacy licence information, registered pharmacist details and published medicine stock updates in one clear place.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#075B46",
    icons: [
      {
        src: "/icons/icon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
