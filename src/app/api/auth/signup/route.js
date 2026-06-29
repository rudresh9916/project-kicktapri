import { NextResponse } from "next/server";

const { getDb } = require("@/lib/db");
const { hashPassword, createSession } = require("@/lib/auth");

export async function POST(request) {
    try {
        const { name, email, password, role } = await request.json();

        if (!email || !password) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            );
        }

        if (role && !["customer", "seller"].includes(role)) {
            return NextResponse.json(
                { error: "Role must be 'customer' or 'seller'" },
                { status: 400 }
            );
        }

        const db = getDb();
        const normalizedEmail = email.toLowerCase().trim();

        // Check if email already exists
        const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(normalizedEmail);
        if (existing) {
            return NextResponse.json(
                { error: "An account with this email already exists" },
                { status: 409 }
            );
        }

        const password_hash = hashPassword(password);
        const userRole = role || "customer";
        const userName = (name || "").trim();

        const result = db.prepare(
            "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)"
        ).run(userName, normalizedEmail, password_hash, userRole);

        const user = {
            id: result.lastInsertRowid,
            name: userName,
            email: normalizedEmail,
            role: userRole,
        };

        const sessionValue = createSession(user);
        const response = NextResponse.json({ user });

        response.cookies.set("session", sessionValue, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24 * 7,
        });

        return response;
    } catch (err) {
        return NextResponse.json({ error: "Signup failed" }, { status: 500 });
    }
}
