import { NextResponse } from "next/server";

/**
 * Middleware — Route Protection
 *
 * Reads the `session` cookie (base64-encoded JSON) and enforces:
 *   /dashboard/**       → must be logged in AND role === 'seller'
 *   /cart, /wishlist     → must be logged in (any role)
 *   /login, /signup      → redirect away if already logged in
 */
export function middleware(request) {
    const { pathname } = request.nextUrl;
    const sessionCookie = request.cookies.get("session");

    let user = null;
    if (sessionCookie?.value) {
        try {
            const json = Buffer.from(sessionCookie.value, "base64").toString("utf-8");
            const data = JSON.parse(json);
            if (data && data.id && data.email && data.role) {
                user = data;
            }
        } catch {
            // invalid cookie — treat as not logged in
        }
    }

    // ── Already logged in → redirect away from auth pages ──
    if (pathname === "/login" || pathname === "/signup") {
        if (user) {
            const dest = user.role === "seller" ? "/dashboard" : "/marketplace";
            return NextResponse.redirect(new URL(dest, request.url));
        }
        return NextResponse.next();
    }

    // ── Dashboard routes → must be seller ──
    if (pathname.startsWith("/dashboard")) {
        if (!user) {
            return NextResponse.redirect(new URL("/login", request.url));
        }
        if (user.role !== "seller") {
            return NextResponse.redirect(new URL("/login", request.url));
        }
        return NextResponse.next();
    }

    // ── Cart, Wishlist, Checkout, Order Confirmation, Account → must be logged in ──
    if (
        pathname === "/cart" ||
        pathname === "/wishlist" ||
        pathname === "/checkout" ||
        pathname === "/order-confirmation" ||
        pathname === "/account" ||
        pathname === "/support"
    ) {
        if (!user) {
            return NextResponse.redirect(new URL("/login", request.url));
        }
        return NextResponse.next();
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/cart", "/wishlist", "/checkout", "/order-confirmation", "/account", "/support", "/login", "/signup"],
};
