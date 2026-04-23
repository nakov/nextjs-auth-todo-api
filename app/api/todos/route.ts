import { NextResponse } from "next/server";
import { createTodo, listTodos } from "@/lib/app-store";
import { getUsernameFromRequest } from "@/lib/auth";

export const runtime = "nodejs";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET(request: Request) {
  try {
    const username = getUsernameFromRequest(request);
    const todos = await listTodos(username);
    return NextResponse.json({ todos });
  } catch {
    return unauthorized();
  }
}

export async function POST(request: Request) {
  try {
    const username = getUsernameFromRequest(request);
    const body = (await request.json()) as { title?: string; isCompleted?: boolean };

    if (typeof body.title !== "string") {
      return NextResponse.json({ error: "title is required" }, { status: 400 });
    }

    const todo = await createTodo(username, body.title, body.isCompleted ?? false);
    return NextResponse.json({ todo }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Missing Bearer token") {
      return unauthorized();
    }

    const message = error instanceof Error ? error.message : "Could not create todo";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}