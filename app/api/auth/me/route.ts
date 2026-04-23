import { NextResponse } from "next/server";
import { getUsernameFromRequest } from "@/lib/auth";

export const runtime = "nodejs";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET(request: Request) {
  try {
    const username = getUsernameFromRequest(request);
    return NextResponse.json({ user: { username } });
  } catch {
    return unauthorized();
  }
}
