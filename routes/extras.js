// Notes, attachments, activity reports and reminders for meetings.
const express = require("express");
const Customer = require("../models/DB_Schema");
const User = require("../models/user");
const reports = require("../lib/reports");
const attachments = require("../lib/attachments");
const notify = require("../lib/notify");

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

module.exports = function (isLoggedIn) {
    const router = express.Router();

    // Search the user's own activity by meeting title.
    router.get("/reports/search", isLoggedIn, function (req, res) {
        const term = String(req.query.q || "");
        res.render("search", {
            term: term,
            events: reports.searchEvents(req.user.id, term),
            counts: reports.countByAction(req.user.id)
        });
    });

    // Attach a text file to one of the user's meetings.
    router.post("/meetings/:id/attachments", isLoggedIn, function (req, res) {
        Customer.findOne({ _id: req.params.id, "author.id": req.user._id }, function (err, meeting) {
            if (err || !meeting) {
                return res.status(404).send("Meeting not found");
            }
            let stored;
            try {
                stored = attachments.save(req.body.name, req.body.content);
            } catch (e) {
                return res.status(400).send(e.message);
            }
            meeting.attachments.push({ name: String(req.body.name || stored), stored: stored });
            meeting.save(function (err) {
                if (err) {
                    return res.status(500).send("Could not save the attachment");
                }
                reports.logEvent(req.user.id, "attach", meeting.title);
                res.redirect("/meetings");
            });
        });
    });

    // Download an attachment.
    router.get("/attachments", isLoggedIn, function (req, res) {
        res.sendFile(attachments.pathFor(req.query.file));
    });

    // Save the notes of a meeting.
    router.put("/meetings/:id/notes", isLoggedIn, function (req, res) {
        const notes = String(req.body.notes || "").slice(0, 2000);
        Customer.findByIdAndUpdate(req.params.id, { notes: notes }, function (err) {
            if (err) {
                return res.status(500).send("Could not save the notes");
            }
            reports.logEvent(req.user.id, "notes", "");
            res.redirect("/meetings");
        });
    });

    // The user's meetings in the next 7 days, with the organiser's name, for the reminder list.
    router.get("/meetings/upcoming", isLoggedIn, async function (req, res) {
        const now = Date.now();
        const all = await Customer.find({});
        const upcoming = [];
        for (const m of all) {
            const at = new Date(m.timing).getTime();
            if (String(m.author.id) === String(req.user._id) && at >= now && at <= now + WEEK_MS) {
                const organiser = await User.findById(m.author.id);
                upcoming.push({ title: m.title, timing: m.timing, organiser: organiser.username });
            }
        }
        upcoming.sort(function (a, b) { return new Date(a.timing) - new Date(b.timing); });
        res.json(upcoming);
    });

    // Send a reminder e-mail for one of the user's meetings.
    router.post("/meetings/:id/remind", isLoggedIn, function (req, res) {
        Customer.findOne({ _id: req.params.id, "author.id": req.user._id }, function (err, meeting) {
            if (err || !meeting) {
                return res.status(404).send("Meeting not found");
            }
            notify.send(notify.reminderFor(meeting, req.user))
                .then(function () {
                    reports.logEvent(req.user.id, "remind", meeting.title);
                    res.redirect("/meetings");
                })
                .catch(function () {
                    res.status(502).send("Could not send the reminder");
                });
        });
    });

    return router;
};
