import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const { parseSession } = require("@/lib/auth");

export async function GET() {
    const cookieStore = await cookies();
    const session = cookieStore.get("session");

    if (!session?.value) {
        return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const user = parseSession(session.value);
    if (!user) {
        return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    return NextResponse.json({ user });
}
