import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher(["/portfolio(.*)"]);

const CANONICAL_ORIGIN = "https://www.psxworth.com";
const APEX_HOST = "psxworth.com";

export default clerkMiddleware(async (auth, req) => {
  const pathname = req.nextUrl.pathname;

  // Send the bare domain to www with a permanent redirect. Without it Google
  // saw psxworth.com and www.psxworth.com as two copies of every page and
  // indexed the wrong one. API routes are left alone because webhook and cron
  // callers may not follow redirects.
  const host = req.headers.get("host")?.split(":")[0];
  if (host === APEX_HOST && !pathname.startsWith("/api/")) {
    return NextResponse.redirect(new URL(`${pathname}${req.nextUrl.search}`, CANONICAL_ORIGIN), 308);
  }

  const cookieStore = req.cookies;
  const lastActivePortfolio = cookieStore.get("lastActivePortfolio");
  const { userId } = await auth();

  if (isProtectedRoute(req)) {
    await auth.protect();
  }

  // Signed-in users go to their last portfolio. Everyone else, crawlers
  // included, gets the landing page that `/` renders.
  if ((pathname === "/" || pathname === "/portfolio") && lastActivePortfolio?.value) {
    if (!userId) {
      return pathname === "/" ? NextResponse.next() : NextResponse.redirect(new URL(`/`, req.url));
    }
    return NextResponse.redirect(new URL(`/portfolio/${lastActivePortfolio.value}`, req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
