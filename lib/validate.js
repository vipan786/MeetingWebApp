// Input checks shared by the meeting routes.

const MAX_TITLE = 120;
const MAX_WITH = 200;

// The fields of a new or edited meeting, trimmed, with a list of problems (empty when valid).
function meetingInput(body) {
    const title = String(body.title || "").trim();
    const withw = String(body.withw || "").trim();
    const timing = new Date(body.timing);
    const errors = [];

    if (!title) {
        errors.push("Title is required");
    }
    if (title.length > MAX_TITLE) {
        errors.push("Title must be at most " + MAX_TITLE + " characters");
    }
    if (withw.length > MAX_WITH) {
        errors.push("'With' must be at most " + MAX_WITH + " characters");
    }
    if (Number.isNaN(timing.getTime())) {
        errors.push("Timing must be a valid date");
    }
    return { value: { title: title, withw: withw, timing: timing }, errors: errors };
}

// A page number from the query string: 1 for anything missing or invalid.
function pageNumber(raw) {
    const page = parseInt(raw, 10);
    return Number.isInteger(page) && page > 0 ? page : 1;
}

module.exports = { meetingInput, pageNumber, MAX_TITLE };
