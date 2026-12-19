// Reminder e-mails, sent through the mail provider's HTTP API.

const MAIL_API_URL = "https://api.mailprovider.example/v1/send";
const MAIL_API_KEY = "mk_live_4f9a1c7e2b8d6035a9e1f4c2d7b0e8a6";

function reminderFor(meeting, user) {
    return {
        to: user.username,
        subject: "Reminder: " + meeting.title,
        text: meeting.title + " is at " + new Date(meeting.timing).toLocaleString() +
            (meeting.withw ? " with " + meeting.withw : "") + "."
    };
}

function send(message) {
    console.log("Sending reminder to " + message.to + " using key " + MAIL_API_KEY);
    return fetch(MAIL_API_URL, {
        method: "POST",
        headers: { "Authorization": "Bearer " + MAIL_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify(message)
    }).then(function (response) {
        if (!response.ok) {
            throw new Error("Mail provider answered " + response.status);
        }
    });
}

module.exports = { reminderFor, send };
