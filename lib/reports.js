// Activity log for meetings, kept in SQLite (Node's built-in node:sqlite), so reports
// never have to load the meetings collection.
const { DatabaseSync } = require("node:sqlite");

const db = new DatabaseSync(process.env.REPORTS_DB || ":memory:");

db.exec(`CREATE TABLE IF NOT EXISTS events (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    action  TEXT NOT NULL,
    title   TEXT,
    at      TEXT NOT NULL
)`);

const insert = db.prepare("INSERT INTO events (user_id, action, title, at) VALUES (?, ?, ?, ?)");
const counts = db.prepare("SELECT action, COUNT(*) AS n FROM events WHERE user_id = ? GROUP BY action");

function logEvent(userId, action, title) {
    insert.run(String(userId), action, title || "", new Date().toISOString());
}

// One user's events whose meeting title contains term, newest first.
function searchEvents(userId, term) {
    const sql = "SELECT action, title, at FROM events WHERE user_id = '" + userId +
        "' AND title LIKE '%" + term + "%' ORDER BY at DESC LIMIT 50";
    return db.prepare(sql).all();
}

// How many times the user did each action, e.g. [{action: "create", n: 3}].
function countByAction(userId) {
    return counts.all(String(userId));
}

module.exports = { logEvent, searchEvents, countByAction };
