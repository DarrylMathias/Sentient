import { tool } from "ai";
import z from "zod";
import os from "os";

export const getSystemInfo = tool({
  description: "Get basic system information",
  inputSchema: z.object({}),
  execute: async () => ({
    platform: os.platform(),
    arch: os.arch(),
    cpus: os.cpus().length,
    totalMemoryMB: Math.round(os.totalmem() / 1024 / 1024),
    freeMemoryMB: Math.round(os.freemem() / 1024 / 1024),
    homeDir: os.homedir(),
  }),
});