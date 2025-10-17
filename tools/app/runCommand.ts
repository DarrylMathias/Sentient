import { tool } from "ai";
import z from "zod";
import { spawn } from "child_process";
import { info, warning } from "../../helpers/colors";

const allowedCommands = ["code", "ls", "pwd", "npm", "history", "grep", "find"];

export const runCommand = tool({
  description: "Run a terminal command safely",
  inputSchema: z.object({
    command: z.string().describe("Command to run, must start with allowed keyword"),
  }),
  execute: async ({ command }) => {
    const cmdParts = command.split(" ");
    if (!allowedCommands.includes(cmdParts[0])) {
      throw new Error(`Command "${cmdParts[0]}" not allowed`);
    }

    spawn(cmdParts[0], cmdParts.slice(1), { stdio: "inherit" });
    console.log(warning(`Ran command ${command}`));

    return { status: "running", command };
  },
});
