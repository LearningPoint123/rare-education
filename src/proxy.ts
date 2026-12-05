import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Known scrapers, offline downloaders, and malicious bot user-agents
const BLOCKED_USER_AGENTS = [
  "httrack",
  "wget",
  "scrapy",
  "python-requests",
  "python-urllib",
  "teleport",
  "offline explorer",
  "siteextractor",
  "webcopier",
  "webstripper",
  "webzip",
  "superbot",
  "pagegrabber",
  "exabot",
  "gocrawl",
  "aiohttp",
];

const AUTH_COOKIE_NAME = "rare_admin_token";
const STUDENT_COOKIE_NAME = "rare_student_token";

export function proxy(request: NextRequest) {
  const userAgent = (request.headers.get("user-agent") || "").toLowerCase();
  const { pathname } = request.nextUrl;

  // 1. Anti-Scraper & Bot Blocking
  const isBlocked = BLOCKED_USER_AGENTS.some((bot) => userAgent.includes(bot));

  if (isBlocked) {
    return new NextResponse(
      JSON.stringify({
        error: "Access Denied: Automated scraping tools are strictly forbidden.",
        status: 403,
      }),
      {
        status: 403,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  // 2. Admin & Employee Route Protection
  if (pathname.startsWith("/admin") || pathname.startsWith("/employee")) {
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

    if (pathname === "/admin/login") {
      // If already logged in, redirect to dashboard
      if (token) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
    } else {
      // If not logged in, redirect to login page
      if (!token) {
        const loginUrl = new URL("/admin/login", request.url);
        loginUrl.searchParams.set("from", pathname);
        return NextResponse.redirect(loginUrl);
      }
    }
  }

  // 2b. Student Portal Route Protection
  if (pathname.startsWith("/student")) {
    const studentToken = request.cookies.get(STUDENT_COOKIE_NAME)?.value;
    if (pathname === "/student/login") {
      if (studentToken) {
        return NextResponse.redirect(new URL("/student", request.url));
      }
    } else if (!studentToken) {
      const loginUrl = new URL("/student/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 3. Strict Security Headers
  const response = NextResponse.next();

  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload"
  );
  response.headers.set("X-XSS-Protection", "1; mode=block");

  return response;
}

// Apply middleware to all routes except Next.js internals, static assets, and favicon
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
