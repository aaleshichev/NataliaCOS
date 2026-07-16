import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";

import { routing } from "./i18n/routing";
import { parseQuizSourceConfig } from "./lib/quiz/config";

const handleI18n = createMiddleware(routing);
const quizRoutePattern = /^\/(?:he\/|ru\/)?quiz\/?$/;

export default function proxy(request: NextRequest) {
  if (
    quizRoutePattern.test(request.nextUrl.pathname) &&
    parseQuizSourceConfig().mode === "unavailable"
  ) {
    return new NextResponse(null, {
      status: 503,
      headers: {
        "cache-control": "private, no-store, max-age=0",
        "retry-after": "3600",
      },
    });
  }

  return handleI18n(request);
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
