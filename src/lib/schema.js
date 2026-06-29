/**
 * Database Schema — Sneaker Marketplace
 *
 * Tables:
 *   products        — inventory catalog
 *   sales           — transaction history
 *   users           — marketplace accounts
 *   orders          — customer orders
 *   order_items     — individual items in an order
 *   ai_weights      — learned AI model weights
 *   ai_predictions  — AI prediction history
 *   ai_outcomes     — actual outcomes for training feedback
 *   customer_events — customer interaction tracking
 */

function initializeSchema(db) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS products (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            name       TEXT    NOT NULL,
            brand      TEXT    NOT NULL DEFAULT 'Unknown',
            price      REAL    NOT NULL,
            stock      INTEGER NOT NULL DEFAULT 0,
            image_url  TEXT    DEFAULT '',
            category   TEXT    DEFAULT 'Sneakers',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS sales (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id    INTEGER NOT NULL,
            quantity      INTEGER NOT NULL DEFAULT 1,
            price_at_sale REAL    NOT NULL,
            created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (product_id) REFERENCES products(id)
        );

        CREATE TABLE IF NOT EXISTS users (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            name          TEXT    DEFAULT '',
            email         TEXT    NOT NULL UNIQUE,
            password_hash TEXT    NOT NULL DEFAULT '',
            role          TEXT    NOT NULL DEFAULT 'customer',
            created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS orders (
            id               INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id      INTEGER NOT NULL,
            total_amount     REAL    NOT NULL,
            status           TEXT    NOT NULL DEFAULT 'pending',
            shipping_address TEXT    DEFAULT '',
            created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (customer_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS order_items (
            id             INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id       INTEGER NOT NULL,
            product_id     INTEGER NOT NULL,
            quantity       INTEGER NOT NULL DEFAULT 1,
            price_at_order REAL    NOT NULL,
            size           TEXT    DEFAULT '',
            FOREIGN KEY (order_id) REFERENCES orders(id),
            FOREIGN KEY (product_id) REFERENCES products(id)
        );

        CREATE TABLE IF NOT EXISTS ai_weights (
            id              INTEGER PRIMARY KEY AUTOINCREMENT,
            velocity_weight REAL    DEFAULT 0.40,
            urgency_weight  REAL    DEFAULT 0.35,
            trend_weight    REAL    DEFAULT 0.25,
            accuracy        REAL    DEFAULT 0,
            epoch           INTEGER DEFAULT 0,
            created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS ai_predictions (
            id               INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id       INTEGER,
            predicted_score  REAL,
            predicted_restock INTEGER,
            weights_used     TEXT,
            created_at       DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS ai_outcomes (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            prediction_id INTEGER,
            actual_sales  INTEGER,
            error_margin  REAL,
            was_accurate  INTEGER,
            recorded_at   DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS customer_events (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id INTEGER,
            event_type TEXT,
            session_id TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS queries (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER NOT NULL,
            product_id  INTEGER,
            subject     TEXT    NOT NULL,
            message     TEXT    NOT NULL,
            status      TEXT    NOT NULL DEFAULT 'open',
            reply       TEXT    DEFAULT '',
            replied_at  DATETIME,
            created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (customer_id) REFERENCES users(id)
        );
    `);
}

module.exports = { initializeSchema };
