import { NextResponse } from "next/server";
import { SERVER_API_BASE } from "@/lib/api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get("secret");

  if (secret !== "my247debug") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const diagnostics: any = {
    timestamp: new Date().toISOString(),
    env: {
      NODE_ENV: process.env.NODE_ENV,
      NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || null,
      HAS_SERVER_API_URL: !!process.env.API_URL,
      RESOLVED_BACKEND_URL: SERVER_API_BASE,
    },
    apiConnection: null,
  };

  try {
    const start = Date.now();
    const res = await fetch(`${SERVER_API_BASE}/health`, {
      method: "GET",
      cache: "no-store",
    });
    const text = await res.text();
    diagnostics.apiConnection = {
      status: res.ok ? "success" : "error",
      httpStatus: res.status,
      timeMs: Date.now() - start,
      responseLength: text.length,
      responseSnippet: text.slice(0, 200),
    };
  } catch (err: any) {
    diagnostics.apiConnection = {
      status: "failed",
      error: {
        message: err.message,
        code: err.code,
      },
    };
  }

  return NextResponse.json(diagnostics);
}

export const dynamic = "force-dynamic";
