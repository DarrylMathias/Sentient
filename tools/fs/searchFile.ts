import { tool } from "ai";
import z, { file } from "zod";
import fs from "fs";
import path from "path";
import { warning } from "../../helpers/colors";

export const searchFile = tool({
  description: "Search for files by name recursively within a safe directory",
  inputSchema: z.object({
    fileName: z.string().describe("Name of the file to search for"),
    startDir: z
      .string()
      .optional()
      .describe("Starting directory (defaults to home directory)"),
    maxDepth: z
      .number()
      .optional()
      .default(5)
      .describe("Maximum recursion depth to avoid scanning entire filesystem"),
  }),
  execute: async ({ fileName, startDir, maxDepth }) => {
    console.log(warning(`Searching for file ${fileName} at ${startDir} with maxDepth ${maxDepth}`));
    
    const homeDir = require("os").homedir();
    const rootDir = startDir ? path.resolve(startDir) : homeDir;
    const matches: string[] = [];

    function search(dir: string, depth: number) {
      if (depth > maxDepth) return;
      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            search(fullPath, depth + 1);
          } else if (entry.name.toLowerCase() === fileName.toLowerCase()) {
            matches.push(fullPath);
          }
        }
      } catch (err) {
        // Ignore inaccessible directories
      }
    }

    search(rootDir, 0);
    return { matches: matches.slice(0, 10) }; // return up to 10 results
  },
});
