import { tool } from "ai";
import z from "zod";

export const currentTime = tool({
  description: "Get the current date and time in ISO format and readable string",
  inputSchema: z.object({}), // No input needed
  execute: async () => {
    const now = new Date();
    const iso = now.toISOString();
    const readable = now.toLocaleString(); // Local timezone
    return { iso, readable };
  },
});
