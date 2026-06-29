import { NextResponse } from "next/server";

const { getDb } = require("@/lib/db");
const { verifyPassword, createSession } = require("@/lib/auth");

export async function POST(request) {
    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            );
        }

        const db = getDb();
        const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase().trim());

        if (!user || !verifyPassword(password, user.password_hash)) {
            return NextResponse.json(
                { error: "Invalid email or password" },
                { status: 401 }
            );
        }

        const sessionValue = createSession(user);
        const response = NextResponse.json({
            user: { id: user.id, email: user.email, role: user.role, name: user.name },
        });

        response.cookies.set("session", sessionValue, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        return response;
    } catch (err) {
        return NextResponse.json({ error: "Login failed" }, { status: 500 });
    }
}
