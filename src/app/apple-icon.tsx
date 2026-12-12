import { ImageResponse } from "next/og";
import { CitripMark } from "@/components/brand/CitripMark";

/* iPhone "Add to Home Screen" icon. iOS rounds the corners itself, so the
   tile is drawn full-bleed. */

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<CitripMark size={180} radius={0} scale={0.9} />, size);
}
