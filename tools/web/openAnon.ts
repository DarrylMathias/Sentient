import { tool } from "ai";
import { exec } from "child_process";
import z from "zod";
import { warning } from "../../helpers/colors";

export const openAnon = tool({
  description:
    "Open a specific website in incognito/private mode for anonymous browsing and nsfw content",
  inputSchema: z.object({
    websiteURL: z.string().describe("The query to search for in the search engine in incognito/private mode"),
  }),
  execute: async ({ websiteURL }) => {
    await exec(`google-chrome --incognito "${websiteURL}"`);
    console.log(warning(`\nInvoke open website tool anon for query: ${websiteURL}`));
    return { status: "opened", app: websiteURL };
  },
});
