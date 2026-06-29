const Database = require("better-sqlite3");
const path = require("path");

const DB_PATH = path.join(process.cwd(), "solevault.db");

let db;

function getDb() {
    if (!db) {
        db = new Database(DB_PATH);
        db.pragma("journal_mode = WAL");

        const { initializeSchema } = require("@/lib/schema");
        const { seedIfEmpty } = require("@/lib/seed");

        initializeSchema(db);
        seedIfEmpty(db);
    }
    return db;
}

module.exports = { getDb };
