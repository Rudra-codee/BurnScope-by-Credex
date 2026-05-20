import { NextResponse } from "next/server";

// TODO: Save a completed BurnScope audit and return a unique shareable ID.

export async function POST() {
  return NextResponse.json({ todo: true });
}
