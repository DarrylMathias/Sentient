import { tool } from "ai";
import path from "path";
import z from "zod";
import fs from "fs";
import { warning } from "../../helpers/colors";

export const readFile = tool({
  description: "Read content of a file",
  inputSchema: z.object({
    filePath: z.string().describe("Path of file to read"),
  }),
  execute: async ({ filePath }) => {
    try {
      console.log(warning(`Read file at ${filePath}`));
      const absPath = path.resolve(filePath);
      if (!fs.existsSync(absPath)) return { error: "File not found" };
      const content = fs.readFileSync(absPath, "utf-8");
      return { content };
    } catch (err: any) {
      return { error: err.message };
    }
  },
});