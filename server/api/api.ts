import { drizzle } from "drizzle-orm/postgres-js";
import express from "express";
import postgres from "postgres";
import * as schema from "../db/schema.js";

const router = express.Router();

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");

const client = postgres(process.env.DATABASE_URL);
const db = drizzle(client, { schema });

router.get("/books", async (_, res) => {
  try {
    // Replace with your actual query using drizzle
    const books = await db.select().from(schema.library); // adjust as needed
    res.json({
      books,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch library" });
  }
});

router.post("/book/:isbn", async (req, res) => {
  const { isbn } = req.params;
  console.dir(req.body);
  const { name } = req.body;
  if (!isbn || !name) {
    return res.status(400).json({ error: "Missing ISBN or name" });
  }
  try {
    // Insert the book into the library table
    await db.insert(schema.library).values({ key: isbn, name });
    res.status(201).json({ message: "Book added", isbn, name });
  } catch (error) {
    const message =
      typeof error === "object" && error !== null && "message" in error
        ? (error as any).message
        : String(error);
    res.status(500).json({ error: "Failed to add book", details: message });
  }
});

export default router;
