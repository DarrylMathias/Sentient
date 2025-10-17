import { tool } from "ai";
import z from "zod";
import fs from "fs";
import { warning } from "../../helpers/colors";

export const listFiles = tool({
  description: "List files and folders in a directory",
  inputSchema: z.object({
    dir: z.string().describe("Directory to list"),
  }),
  execute: async ({ dir }) => {
    try {
      console.log(warning(`Listed files present in directory ${dir}`));
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      return entries.map((e) => ({
        name: e.name,
        type: e.isDirectory() ? "directory" : "file",
      }));
    } catch (err: any) {
      return { error: err.message };
    }
  },
});
