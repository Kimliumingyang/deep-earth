CREATE TABLE paypal_orders (
 id TEXT PRIMARY KEY,
 owner TEXT NOT NULL,
 total TEXT NOT NULL,
 cart TEXT NOT NULL,
 state TEXT NOT NULL,
 capture_request TEXT NOT NULL,
 capture_id TEXT
);
