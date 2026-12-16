import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { CATALOGUE_API_URL } from "@/lib/catalogue/api";

/*
 * The storefront's own endpoint for everything to do with accounts and orders.
 *
 * It forwards to the PHP API and does one job the browser must not do itself:
 * it holds the session token. The token is set as an httpOnly cookie, so page
 * JavaScript cannot read it and an injected script cannot steal it, and it is
 * attached here as `Authorization: Bearer` on the way out. The token is never
 * part of a response body that reaches the browser.
 *
 * Only account and order paths are forwarded. The catalogue is read on the
 * server during rendering and has no business being reachable through here.
 */

export const dynamic = "force-dynamic";

const SESSION_COOKIE = "lf_session";

/** Paths the browser may reach, as a prefix of the forwarded path. */
const ALLOWED = [
  "auth/register",
  "auth/login",
  "auth/logout",
  "auth/password",
  "auth/me",
  "account/profile",
  "account/addresses",
  "account/login-history",
  "orders",
];

/** The two paths that answer with a new session token. */
const OPENS_SESSION = ["auth/login", "auth/register"];

type Params = { params: Promise<{ path: string[] }> };

function allowed(path: string): boolean {
  return ALLOWED.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

async function forward(request: Request, { params }: Params, method: string) {
  const { path: segments } = await params;
  const path = segments.join("/");

  if (!allowed(path)) {
    return NextResponse.json(
      { error: { message: "No endpoint answers that path.", status: 404 } },
      { status: 404 },
    );
  }

  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value ?? "";

  /*
   * "Who am I" with no session cookie is answered here rather than upstream.
   *
   * Every page asks this once on load. Without a cookie the API can only say
   * 401, which is correct but which the browser logs as a failed request on
   * every visit by anyone not signed in — console noise on a page where
   * nothing is wrong. Nobody signed in is an answer, not an error, so it is
   * given as one.
   */
  if (method === "GET" && path === "auth/me" && !token) {
    return NextResponse.json({ data: { account: null } }, { status: 200 });
  }

  /*
   * "My orders" with no session, for the same reason. The order store reloads
   * the list when it is cleared on sign-out, and a subscriber still on screen
   * can ask for it in the moment between the session going and the page
   * changing. Nobody signed in has no orders; that is an answer too.
   */
  if (method === "GET" && path === "orders/mine" && !token) {
    return NextResponse.json({ data: [] }, { status: 200 });
  }

  const search = new URL(request.url).search;
  const headers: Record<string, string> = { Accept: "application/json" };

  if (token) headers.Authorization = `Bearer ${token}`;

  let body: string | undefined;

  if (method !== "GET") {
    body = await request.text();
    if (body) headers["Content-Type"] = "application/json";
  }

  let upstream: Response;

  try {
    upstream = await fetch(`${CATALOGUE_API_URL}/${path}${search}`, {
      method,
      headers,
      body,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      {
        error: {
          message: "The shop is not reachable right now. Try again in a moment.",
          status: 503,
        },
      },
      { status: 503 },
    );
  }

  const text = await upstream.text();
  let payload: unknown;

  try {
    payload = text === "" ? {} : JSON.parse(text);
  } catch {
    return NextResponse.json(
      { error: { message: "The shop answered with something unreadable.", status: 502 } },
      { status: 502 },
    );
  }

  /*
   * A new session: take the token out of the payload and put it in the cookie,
   * so it never reaches the browser as readable data.
   */
  if (upstream.ok && OPENS_SESSION.includes(path)) {
    const data = (payload as { data?: { token?: unknown } }).data;
    const issued = typeof data?.token === "string" ? data.token : "";

    if (issued) {
      delete (data as { token?: unknown }).token;

      const response = NextResponse.json(payload, { status: upstream.status });

      response.cookies.set(SESSION_COOKIE, issued, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 30,
      });

      return response;
    }
  }

  const response = NextResponse.json(payload, { status: upstream.status });

  /* Signing out, or a session the API no longer accepts, clears the cookie. */
  if ((path === "auth/logout" && upstream.ok) || (upstream.status === 401 && token)) {
    response.cookies.set(SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 0,
    });
  }

  return response;
}

export const GET = (request: Request, context: Params) => forward(request, context, "GET");
export const POST = (request: Request, context: Params) => forward(request, context, "POST");
export const PATCH = (request: Request, context: Params) => forward(request, context, "PATCH");
export const DELETE = (request: Request, context: Params) => forward(request, context, "DELETE");
