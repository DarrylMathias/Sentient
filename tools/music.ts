import fs from "fs";
import { tool } from "ai";
import z from "zod";
import { warning } from "../helpers/colors";
import { exec } from "child_process";

export const musicControls = tool({
  description: "Tool to control music playback.",
  inputSchema: z.object({
    control: z
      .enum(["play", "pause", "next", "previous"])
      .describe("The music control action to perform."),
  }),
  execute: async ({ control }) => {
    exec(`playerctl ${control}`);
    console.log(warning(`\nMusic control executed: ${control}`));
    return { result: `Music ${control} command executed.` };
  },
});
