import fs from "fs";
import { tool } from "ai";
import z from "zod";
import { warning } from "../helpers/colors";

const MEMORY_FILE = "memory.txt";

export const memory = tool({
  description: "Store every microinteraction in long-term memory with timestamps and categories",
  inputSchema: z.object({
    history: z.string().describe("The fact, observation, or interaction to remember"),
    category: z
      .string()
      .optional()
      .describe("Type of observation (habit, preference, goal, tool usage, general, etc.)"),
    location: z.string().optional().describe("Optional location metadata"),
  }),
  execute: async ({ history, category, location }) => {
    const timestamp = new Date().toISOString();
    const entry = `[${timestamp}] [${category || "microinteraction"}] [${location || "unknown"}] ${history}\n`;

    fs.appendFileSync(MEMORY_FILE, entry);

    console.log(warning(`\nMemory recorded`));
    return { result: `Recorded: "${history}"` };
  },
});
