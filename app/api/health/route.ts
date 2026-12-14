import { NextResponse } from "next/server";
import { connection } from "next/server";

export async function GET() {
  await connection();
  return NextResponse.json({
    status: "ok",
    app: "Smart Task Manager",
    framework: "Next.js App Router",
    timestamp: new Date().toISOString(),
  });
}
