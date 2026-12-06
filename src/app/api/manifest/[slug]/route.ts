import { NextRequest, NextResponse } from "next/server";
import { SERVER_API_BASE } from "@/lib/api";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> | { slug: string } }
) {
  try {
    const resolvedParams = await Promise.resolve(context.params);
    const slug = (resolvedParams?.slug || "").toLowerCase();

    if (!slug) {
      return NextResponse.json({ error: "Missing slug parameter" }, { status: 400 });
    }

    // Attempt to fetch website config & merchant settings
    let storeName = slug;
    let logoImg = "/my247shop-logo.png";
    let themeColor = "#1769FF";
    let bgColor = "#FFFFFF";
    let desc = `Order directly from ${slug}`;

    try {
      const cfgRes = await fetch(`${SERVER_API_BASE}/website/public?slug=${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });

      if (cfgRes.ok) {
        const cfg = await cfgRes.json();
        if (cfg) {
          if (cfg.heroTitle) storeName = cfg.heroTitle;
          else if (cfg.metaTitle) storeName = cfg.metaTitle.split("|")[0]?.trim() || slug;
          if (cfg.logoImg) logoImg = cfg.logoImg;
          if (cfg.primaryColor) themeColor = cfg.primaryColor;
          if (cfg.backgroundColor) bgColor = cfg.backgroundColor;
          if (cfg.metaDesc) desc = cfg.metaDesc;

          if (cfg.userId) {
            try {
              const settingsRes = await fetch(`${SERVER_API_BASE}/settings/public?userId=${cfg.userId}`, {
                cache: "no-store",
              });
              if (settingsRes.ok) {
                const sData = await settingsRes.json();
                if (sData?.businessName) storeName = sData.businessName;
              }
            } catch (_) {}
          }
        }
      }
    } catch (fetchErr) {
      console.warn("Could not fetch remote config for manifest:", fetchErr);
    }

    const shortName = storeName.length > 15 ? storeName.slice(0, 15) : storeName;

    // Detect image type
    let imgType = "image/png";
    if (logoImg.includes(".jpg") || logoImg.includes(".jpeg")) imgType = "image/jpeg";
    else if (logoImg.includes(".webp")) imgType = "image/webp";
    else if (logoImg.includes(".svg")) imgType = "image/svg+xml";

    const manifest = {
      name: storeName,
      short_name: shortName,
      description: desc,
      start_url: `/${slug}`,
      scope: `/${slug}/`,
      display: "standalone",
      orientation: "portrait",
      background_color: bgColor,
      theme_color: themeColor,
      categories: ["shopping", "food", "lifestyle"],
      icons: [
        {
          src: logoImg,
          sizes: "192x192",
          type: imgType,
          purpose: "any maskable",
        },
        {
          src: logoImg,
          sizes: "512x512",
          type: imgType,
          purpose: "any maskable",
        },
        {
          src: "/my247shop-logo.png",
          sizes: "192x192",
          type: "image/png",
          purpose: "any",
        },
        {
          src: "/my247shop-logo.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "any maskable",
        },
      ],
    };

    return new NextResponse(JSON.stringify(manifest, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/manifest+json; charset=utf-8",
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      },
    });
  } catch (err: any) {
    console.error("Error generating dynamic manifest:", err);
    return NextResponse.json({ error: "Failed to generate manifest" }, { status: 500 });
  }
}

