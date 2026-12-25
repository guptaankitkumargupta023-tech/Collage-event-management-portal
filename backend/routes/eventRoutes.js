const router = require("express").Router();
const Event = require("../models/Event");

router.get("/", async (_req, res, next) => {
  try { res.json(await Event.find().sort({ date: 1 })); } catch (e) { next(e); }
});
router.get("/:id", async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (e) { next(e); }
});
router.post("/samples", async (req, res, next) => {
  try {
    const { events } = req.body;
    if (!Array.isArray(events) || events.length === 0 || events.length > 50) {
      return res.status(400).json({ message: "Provide between 1 and 50 sample events" });
    }
    if (events.some((event) =>
      !event || typeof event.title !== "string" || !event.title.trim()
    )) {
      return res.status(400).json({ message: "Every sample event must have a non-empty title" });
    }

    const existingEvents = await Event.find({}, "title");
    const existingTitles = new Set(
      existingEvents.map((event) => event.title.trim().toLowerCase())
    );
    const missingEvents = events.filter((event) =>
      event?.title && !existingTitles.has(event.title.trim().toLowerCase())
    );
    const createdEvents = missingEvents.length
      ? await Event.insertMany(missingEvents)
      : [];

    res.status(201).json({ created: createdEvents.length });
  } catch (e) { next(e); }
});
router.post("/", async (req, res, next) => {
  try {
    const { title, date, venue } = req.body;
    if (!title || !date || !venue) return res.status(400).json({ message: "title, date and venue are required" });
    res.status(201).json(await Event.create(req.body));
  } catch (e) { next(e); }
});
router.put("/:id", async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (e) { next(e); }
});
router.delete("/:id", async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Event deleted" });
  } catch (e) { next(e); }
});
module.exports = router;
