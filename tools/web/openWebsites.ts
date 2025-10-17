import open from "open";
import { tool } from "ai";
import z from "zod";
import { exec } from "child_process";
import { warning } from "../../helpers/colors";

export const openWebsites = tool({
  description: "Open a specific website",
  inputSchema: z.object({
    websiteURL: z
      .string()
      .describe("The query to search for in the search engine"),
  }),
  execute: async ({ websiteURL }) => {
    exec(`google-chrome --new-window "${websiteURL}"`);
    console.log(warning(`\nInvoke open website tool for query: ${websiteURL}`));
    return { status: "opened", app: websiteURL };
  },
});
