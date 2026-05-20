import { NextResponse } from "next/server";

// TODO: Call the Anthropic API to generate an AI spend summary for an audit.

export async function POST() {
  return NextResponse.json({ todo: true });
}
