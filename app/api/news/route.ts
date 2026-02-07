import { NextResponse } from "next/server";

const DEFAULT_CATEGORY = "general";
const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 50;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = (searchParams.get("category") || DEFAULT_CATEGORY).trim();
  const page = Math.max(
    1,
    Number.parseInt(searchParams.get("page") || `${DEFAULT_PAGE}`, 10)
  );
  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(
      1,
      Number.parseInt(searchParams.get("pageSize") || `${DEFAULT_PAGE_SIZE}`, 10)
    )
  );

  const apiKey = process.env.NEWS_APIKEY || process.env.NEXT_PUBLIC_NEWS_APIKEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing NEWS_APIKEY server environment variable." },
      { status: 500 }
    );
  }

  const url = new URL("https://gnews.io/api/v4/top-headlines");
  url.searchParams.set("lang", "en");
  url.searchParams.set("topic", category);
  url.searchParams.set("token", apiKey);
  url.searchParams.set("max", String(pageSize));
  url.searchParams.set("page", String(page));

  try {
    const res = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json(
        { error: "Upstream error", details: text },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch news.", details: String(error) },
      { status: 500 }
    );
  }
}
