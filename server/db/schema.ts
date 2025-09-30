import { integer, pgTable, varchar } from "drizzle-orm/pg-core";

export const library = pgTable("library", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  key: varchar({ length: 255 }).notNull().unique(),
});
