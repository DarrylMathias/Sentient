import { exec } from "child_process";
import { tool } from "ai";
import { z } from "zod";

export const notify = tool({
  description: "Send a desktop notification to the user.",
  inputSchema: z.object({
    title: z.string().describe("The title of the notification"),
    message: z.string().describe("The message content of the notification"),
  }),
  execute: async ({ title, message }) => {
    console.log(`Sent a desktop notification titled ${title}`);
     exec(`notify-send "${title}" "${message}"`);
  }
});
