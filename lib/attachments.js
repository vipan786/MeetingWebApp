// Text attachments for meetings (agendas, minutes), stored on disk under random names.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
const MAX_BYTES = 64 * 1024;

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Stores content and returns the name it was stored under. The original name only
// contributes its extension, so it cannot choose where the file goes.
function save(originalName, content) {
    const text = String(content || "");
    if (Buffer.byteLength(text) > MAX_BYTES) {
        throw new Error("Attachment is larger than 64 KB");
    }
    const ext = path.extname(path.basename(String(originalName || ""))).replace(/[^.\w]/g, "").slice(0, 10);
    const stored = crypto.randomBytes(12).toString("hex") + ext;
    fs.writeFileSync(path.join(UPLOAD_DIR, stored), text);
    return stored;
}

function pathFor(name) {
    return path.join(UPLOAD_DIR, name);
}

module.exports = { save, pathFor, UPLOAD_DIR };
