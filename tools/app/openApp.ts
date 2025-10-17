import { tool } from "ai";
import z from "zod";
import { exec } from "child_process";
import { info, warning } from "../../helpers/colors";

export const openApp = tool({
  description:
    "Open a specific app on your computer (Zorin OS). Provide the command as input.",
  inputSchema: z.object({
    appLocation: z.string().describe("The command to open the app"),
  }),
  execute: async ({ appLocation }) => {
    exec(`${appLocation}`);
    console.log(warning(`\nInvoke open app tool for query: ${appLocation}`));
    return { status: "opened", app: appLocation };
  },
});
