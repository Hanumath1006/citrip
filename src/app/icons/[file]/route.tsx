import { ImageResponse } from "next/og";
import { CitripMark } from "@/components/brand/CitripMark";

/* Full-bleed PNG icons: /icons/192.png and /icons/512.png for the web app
   manifest (Android home screen), /icons/1080.png for social profile pictures.
   The map is shrunk slightly so circle crops and maskable masks never clip it. */

const SIZES = new Set([192, 512, 1080]);

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const { file } = await params;
  const px = Number(/^(\d+)\.png$/.exec(file)?.[1]);
  if (!SIZES.has(px)) return new Response("Not found", { status: 404 });

  const image = new ImageResponse(
    <CitripMark size={px} radius={0} scale={0.86} />,
    { width: px, height: px }
  );
  image.headers.set("Cache-Control", "public, max-age=86400, s-maxage=31536000");
  return image;
}
