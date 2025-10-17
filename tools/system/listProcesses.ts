import { tool } from "ai";
import { exec } from "child_process";
import z from "zod";
import { warning } from "../../helpers/colors";

export const listProcesses = tool({
  description: "List currently running processes",
  inputSchema: z.object({}),
  execute: async () => {
    console.log(warning("Listed processes"));
    return new Promise((resolve) => {
      exec("ps -e -o pid,comm", (err, stdout) => {
        if (err) return resolve({ error: err.message });
        const lines = stdout.split("\n").slice(1).filter(Boolean);
        const processes = lines.map((line) => {
          const [pid, ...cmdParts] = line.trim().split(/\s+/);
          return { pid, command: cmdParts.join(" ") };
        });
        resolve({ processes });
      });
    });
  },
});