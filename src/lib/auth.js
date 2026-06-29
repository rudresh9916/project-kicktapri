/**
 * Auth Utilities — SHA-256 hashing + session cookie helpers
 * No external auth library — uses Node.js built-in crypto module.
 */

const crypto = require("crypto");

function hashPassword(password) {
    return crypto.createHash("sha256").update(password).digest("hex");
}

function verifyPassword(password, hash) {
    return hashPassword(password) === hash;
}

/**
 * Encode user data into a base64 session string for cookie storage.
 */
function createSession(user) {
    const payload = JSON.stringify({
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name || "",
    });
    return Buffer.from(payload).toString("base64");
}

/**
 * Decode a base64 session cookie back into a user object.
 * Returns null if the cookie is invalid.
 */
function parseSession(cookieValue) {
    try {
        const json = Buffer.from(cookieValue, "base64").toString("utf-8");
        const data = JSON.parse(json);
        if (data && data.id && data.email && data.role) return data;
        return null;
    } catch {
        return null;
    }
}

/**
 * Read the session cookie from a Next.js request and return the user or null.
 */
function getSessionFromRequest(request) {
    const cookie = request.cookies.get("session");
    if (!cookie?.value) return null;
    return parseSession(cookie.value);
}

module.exports = { hashPassword, verifyPassword, createSession, parseSession, getSessionFromRequest };
