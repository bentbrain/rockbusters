// @vitest-environment node
import { rockbustersDistinctIdCookie } from "@/lib/feature-flags";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

function visit(url: string, cookie?: string) {
  return proxy(
    new NextRequest(url, { headers: cookie ? { cookie } : undefined }),
  );
}

describe("proxy", () => {
  test("gives a first-time visitor a year-long distinct id cookie", () => {
    const response = visit("https://rockbusters.lol/");
    const cookie = response.cookies.get(rockbustersDistinctIdCookie);

    expect(cookie?.value).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(cookie).toMatchObject({
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
      sameSite: "lax",
      secure: true,
    });
  });

  test("gives each new visitor a different distinct id", () => {
    const first = visit("https://rockbusters.lol/");
    const second = visit("https://rockbusters.lol/");

    expect(first.cookies.get(rockbustersDistinctIdCookie)?.value).not.toBe(
      second.cookies.get(rockbustersDistinctIdCookie)?.value,
    );
  });

  test("keeps a returning visitor's distinct id", () => {
    const response = visit(
      "https://rockbusters.lol/",
      `${rockbustersDistinctIdCookie}=returning-visitor`,
    );

    expect(response.cookies.get(rockbustersDistinctIdCookie)).toBeUndefined();
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  test("sets a non-secure cookie over plain http for local development", () => {
    const response = visit("http://localhost:3000/");

    expect(response.cookies.get(rockbustersDistinctIdCookie)?.secure).toBe(
      false,
    );
  });
});
