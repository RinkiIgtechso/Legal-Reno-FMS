import { defineConfig } from "drizzle-kit"

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./lib/db/migrations",
  dialect: "mongodb",
  dbCredentials: {
    url: process.env.MONGODB_URI!,
  },
})
