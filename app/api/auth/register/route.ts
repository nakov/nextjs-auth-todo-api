import { NextResponse } from "next/server";
import { createToken } from "@/lib/auth";
import { registerUser } from "@/lib/app-store";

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

    const user = await registerUser(username, password);
    const token = createToken(user.username);

    return NextResponse.json({ token, user }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Registration failed";
    const status = message === "Username already exists" ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}