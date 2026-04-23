import { NextResponse } from "next/server";
import { createToken } from "@/lib/auth";
import { authenticateUser } from "@/lib/app-store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const { username, password } = (await request.json()) as {
      username?: string;
      password?: string;
    };

    if (typeof username !== "string" || typeof password !== "string") {
      return NextResponse.json({ error: "username and password are required" }, { status: 400 });
    }

    const user = await authenticateUser(username, password);
    const token = createToken(user.username);

    return NextResponse.json({ token, user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}