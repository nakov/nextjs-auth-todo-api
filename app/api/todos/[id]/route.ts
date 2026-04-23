import { NextResponse } from "next/server";
import { deleteTodo, getTodo, updateTodo } from "@/lib/app-store";
import { getUsernameFromRequest } from "@/lib/auth";

export const runtime = "nodejs";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const username = getUsernameFromRequest(request);
    const { id } = await context.params;
    const todo = await getTodo(username, id);

    if (!todo) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 });
    }

    return NextResponse.json({ todo });
  } catch (error) {
    if (error instanceof Error && error.message === "Missing Bearer token") {
      return unauthorized();
    }

    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const username = getUsernameFromRequest(request);
    const { id } = await context.params;
    const body = (await request.json()) as { title?: string; isCompleted?: boolean };

    const todo = await updateTodo(username, id, body);
    if (!todo) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 });
    }

    return NextResponse.json({ todo });
  } catch (error) {
    if (error instanceof Error && error.message === "Missing Bearer token") {
      return unauthorized();
    }

    const message = error instanceof Error ? error.message : "Could not update todo";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const username = getUsernameFromRequest(request);
    const { id } = await context.params;
    const body = (await request.json()) as { title?: string; isCompleted?: boolean };

    const todo = await updateTodo(username, id, body);
    if (!todo) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 });
    }

    return NextResponse.json({ todo });
  } catch (error) {
    if (error instanceof Error && error.message === "Missing Bearer token") {
      return unauthorized();
    }

    const message = error instanceof Error ? error.message : "Could not update todo";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const username = getUsernameFromRequest(request);
    const { id } = await context.params;
    const deleted = await deleteTodo(username, id);

    if (!deleted) {
      return NextResponse.json({ error: "Todo not found" }, { status: 404 });
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    if (error instanceof Error && error.message === "Missing Bearer token") {
      return unauthorized();
    }

    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}