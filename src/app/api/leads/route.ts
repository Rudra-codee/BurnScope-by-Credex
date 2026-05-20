import { NextResponse } from "next/server";

// TODO: Save an email lead from BurnScope to Supabase.

export async function POST() {
  return NextResponse.json({ todo: true });
}
