import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

export async function GET(req) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

    jwt.verify(token, JWT_SECRET);
    return NextResponse.json({ message: "Logged in" });
  } catch {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }
}
