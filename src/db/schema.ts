import { pgTable, serial, text, timestamp, boolean, varchar } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: varchar("uid", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 255 }),
  displayName: varchar("display_name", { length: 255 }),
  role: varchar("role", { length: 50 }).notNull(),
  employerId: varchar("employer_id", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const punches = pgTable("punches", {
  id: serial("id").primaryKey(),
  uid: varchar("uid", { length: 255 }).notNull(),
  employerId: varchar("employer_id", { length: 255 }),
  type: varchar("type", { length: 50 }).notNull(), // 'in' or 'out'
  timestamp: timestamp("timestamp").notNull(),
  photoDataUrl: text("photo_data_url"),
  isManualTime: boolean("is_manual_time").default(false),
});
