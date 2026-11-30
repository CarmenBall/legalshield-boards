import { NextResponse } from "next/server";
import { adminCodeMatches, listTestimonies, setTestimonyStatus } from "@/lib/testimonies";

const STATUSES = ["pending", "approved", "rejected"];

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!adminCodeMatches(body.code)) {
    return NextResponse.json({ error: "Incorrect access code." }, { status: 401 });
  }

  if (body.action === "setStatus") {
    const id = typeof body.id === "string" ? body.id : "";
    const status = typeof body.status === "string" ? body.status : "";
    if (!id || !STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid update." }, { status: 400 });
    }
    const ok = await setTestimonyStatus(id, status);
    if (!ok) return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const testimonies = await listTestimonies();
  return NextResponse.json({ testimonies });
}
