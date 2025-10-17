import { tool } from "ai";
import path from "path";
import z from "zod";
import fs from "fs";
import { warning } from "../../helpers/colors";

export const searchFolder = tool({
  description:
    "Search for a folder by name recursively within a safe directory",
  inputSchema: z.object({
    folderName: z.string().describe("Name of the folder to search for"),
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
  execute: async ({ folderName, startDir, maxDepth }) => {
    console.log(
      warning(`Searching for folder ${folderName} at ${startDir} with maxDepth ${maxDepth}`)
    );
    const homeDir = require("os").homedir();
    const rootDir = startDir ? path.resolve(startDir) : homeDir;
    const matches: string[] = [];

    function search(dir: string, depth: number) {
      if (!dir.startsWith(homeDir)) return;
      if (depth > maxDepth) return;
      try {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            if (entry.name.toLowerCase() === folderName.toLowerCase()) {
              matches.push(fullPath);
            }
            search(fullPath, depth + 1);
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
