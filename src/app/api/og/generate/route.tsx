import { readFile } from "node:fs/promises";
import path from "node:path";
import { person } from "@/resources";
import { ImageResponse } from "next/og";
import sharp from "sharp";

export const runtime = "nodejs";

let cachedAvatarDataUri: string | null = null;
let cachedFontData: ArrayBuffer | null = null;

async function getAvatarDataUri(): Promise<string | null> {
  if (cachedAvatarDataUri) return cachedAvatarDataUri;

  try {
    const filePath = path.join(process.cwd(), "public", person.avatar.replace(/^\//, ""));
    const raw = await readFile(filePath);
    const resized = await sharp(raw).resize(192, 192, { fit: "cover" }).jpeg({ quality: 85 }).toBuffer();
    cachedAvatarDataUri = `data:image/jpeg;base64,${resized.toString("base64")}`;
    return cachedAvatarDataUri;
  } catch {
    return null;
  }
}

async function loadGoogleFont(font: string): Promise<ArrayBuffer | null> {
  if (cachedFontData) return cachedFontData;

  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=${font}`;
    const cssResponse = await fetch(cssUrl, { signal: AbortSignal.timeout(4000) });
    if (!cssResponse.ok) return null;

    const css = await cssResponse.text();
    const resource = css.match(/src:\s*url\(([^)]+)\)\s*format\('(opentype|truetype)'\)/);
    if (!resource?.[1]) return null;

    const fontResponse = await fetch(resource[1], { signal: AbortSignal.timeout(4000) });
    if (fontResponse.status === 200) {
      cachedFontData = await fontResponse.arrayBuffer();
      return cachedFontData;
    }
  } catch {
    return null;
  }
  return null;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawTitle = (url.searchParams.get("title") || "Portfolio").trim();
  const title = rawTitle.length > 110 ? `${rawTitle.slice(0, 107).trimEnd()}...` : rawTitle;
  const titleFontSize = title.length > 65 ? "3.75rem" : title.length > 40 ? "4.5rem" : "5.5rem";
  const titleLineHeight = title.length > 65 ? "4.5rem" : title.length > 40 ? "5.25rem" : "6.5rem";

  const [avatarUri, fontData] = await Promise.all([getAvatarDataUri(), loadGoogleFont("Geist:wght@400")]);

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        padding: "5rem",
        background: "#151515",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          fontStyle: "normal",
          color: "white",
        }}
      >
        <span
          style={{
            padding: "0.5rem 0",
            fontSize: titleFontSize,
            lineHeight: titleLineHeight,
            letterSpacing: "-0.04em",
            whiteSpace: "normal",
            overflow: "hidden",
          }}
        >
          {title}
        </span>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "3.5rem",
          }}
        >
          {avatarUri && (
            /* biome-ignore lint/performance/noImgElement: next/og ImageResponse requires native img elements */
            <img
              src={avatarUri}
              alt={person.name}
              style={{
                width: "10rem",
                height: "10rem",
                objectFit: "cover",
                borderRadius: "100%",
              }}
            />
          )}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
            }}
          >
            <span
              style={{
                fontSize: "4rem",
                lineHeight: "4.25rem",
                whiteSpace: "pre-wrap",
              }}
            >
              {person.name}
            </span>
            <span
              style={{
                fontSize: "2.25rem",
                lineHeight: "2.5rem",
                whiteSpace: "pre-wrap",
                opacity: "0.6",
              }}
            >
              {person.role}
            </span>
          </div>
        </div>
      </div>
    </div>,
    {
      width: 1280,
      height: 720,
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
      },
      ...(fontData
        ? {
            fonts: [
              {
                name: "Geist",
                data: fontData,
                style: "normal" as const,
              },
            ],
          }
        : {}),
    },
  );
}
