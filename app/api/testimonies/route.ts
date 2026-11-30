import { NextResponse } from "next/server";
import { createTestimony } from "@/lib/testimonies";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Hidden spam trap: real people never fill this in
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const kind = body.kind === "business" ? "business" : body.kind === "member" ? "member" : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const contact = typeof body.contact === "string" ? body.contact.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const permission = body.permission === true;

  if (!kind) return NextResponse.json({ error: "Choose a testimony type." }, { status: 400 });
  if (!name || name.length > 100) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (message.length < 20 || message.length > 2000) {
    return NextResponse.json({ error: "Your story needs to be between 20 and 2000 characters." }, { status: 400 });
  }
  if (contact.length > 200) return NextResponse.json({ error: "Contact info is too long." }, { status: 400 });
  if (!permission) return NextResponse.json({ error: "Please check the permission box." }, { status: 400 });

  await createTestimony({ kind, name, contact, message });
  return NextResponse.json({ ok: true }, { status: 201 });
}
