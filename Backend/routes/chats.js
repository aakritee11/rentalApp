import express from "express";
 import { GoogleGenAI, Type } from "@google/genai";
import {Room} from "../models/room.js";


 const router = express.Router();
 const ai = new GoogleGenAI({apiKey:process.env.GEMINI_KEY});
 const MODEL = 'gemini-3.5-flash-lite';

 const SYSTEM_PROMPT = `You are RentNepal's assistant. Help renters find listings.
Use the searchListings tool for any search request, using only filters the user mentioned.
Answer questions about a listing using ONLY the listing data provided.
If the information is not in the data, reply: "This listing doesn't say. Would you like to ask the owner?"
If a search returns no results, say so and suggest loosening a filter.
Never guess or invent details about a property. Keep replies short.`;

const searchListingsTool = {
  name: "searchListings",
  description: "Search rental listings with optional filters.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      bedrooms: { type: Type.INTEGER },
      minPrice: { type: Type.NUMBER },
      maxPrice: { type: Type.NUMBER },
      location: { type: Type.STRING },
      petsAllowed: { type: Type.BOOLEAN },
      parking: { type: Type.BOOLEAN },
    },
  },
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function searchListings(args = {}) {
  const q = {};
  if (args.bedrooms) q.bedrooms = args.bedrooms;
  if (args.minPrice) q.price = { ...q.price, $gte: args.minPrice };
  if (args.maxPrice) q.price = { ...q.price, $lte: args.maxPrice };
  if (args.location)
    q.location = { $regex: escapeRegex(args.location), $options: "i" };
  if (args.petsAllowed !== undefined) q.petsAllowed = args.petsAllowed;
  if (args.parking !== undefined) q.parking = args.parking;

  const docs = await Room.find(q).sort({ price: 1 }).limit(5).lean();
  return docs.map((d) => ({
    id: String(d._id),
    title: d.title,
    price: d.price,
    bedrooms: d.bedrooms,
    location: d.location,
    petsAllowed: d.petsAllowed,
    parking: d.parking,
  }));
}

const config = {
    systemInstructions: SYSTEM_PROMPT,
    tools: [{ functionDeclarations: [searchListingsTool] }],
}

router.post("/", async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    if (!message) return res.status(400).json({ error: "message required" });

    const contents = [...history, { role: "user", parts: [{ text: message }] }];
    let response = await ai.models.generateContent({ model: MODEL, contents, config });
    let listings = [];

    // tool loop: max 3 rounds
    for (let i = 0; i < 3 && response.functionCalls?.length; i++) {
      const call = response.functionCalls[0];
      listings = await searchListings(call.args);

      contents.push(response.candidates[0].content);
      contents.push({
        role: "user",
        parts: [{ functionResponse: { name: call.name, response: { listings } } }],
      });
      response = await ai.models.generateContent({ model: MODEL, contents, config });
    }

    contents.push(response.candidates[0].content);
    res.json({ reply: response.text, listings, history: contents });
  } catch (err) {
  console.error(err);
  res.status(500).json({ error: err.message });
}
});

export default router;