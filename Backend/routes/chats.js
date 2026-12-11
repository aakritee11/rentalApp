import express from "express";
import { GoogleGenAI } from "@google/genai";
import {Room} from "../models/room.js";

const router = express.Router();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";


const PLATFORM_INFO = `
- RentNepal connects renters directly with property owners. No broker fees.
- To book a visit: open a listing and click "Inquire" (edit to match your app).
- To post a listing: sign up as an owner, then click "Add Listing" (edit to match).
- Documents usually needed: citizenship copy, and one reference (edit to match).
`;

const BASE_PROMPT = `You are RentNepal's help assistant.
Answer using ONLY the platform info and listing data below.
If the answer is not there, reply: "I don't have that information. Would you like to ask the owner?"
Never guess or invent details. Keep replies short and friendly.

PLATFORM INFO:
${PLATFORM_INFO}`;

router.post("/", async (req, res) => {
  try {
    const { message, history = [], listingId } = req.body;
    if (!message) return res.status(400).json({ error: "message required" });

    let system = BASE_PROMPT;
    if (listingId) {
      const listing = await Room.findById(listingId).lean();
      if (listing) {
        system += `\nCURRENT LISTING THE USER IS VIEWING:\n${JSON.stringify(listing)}`;
      }
    }

    const contents = [
      ...history.slice(-10),
      { role: "user", parts: [{ text: message }] },
    ];

    const response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: { systemInstruction: system },
    });

    contents.push(response.candidates[0].content);
    res.json({ reply: response.text, history: contents });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Chat failed" });
  }
});

export default router;