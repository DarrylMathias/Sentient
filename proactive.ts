import "dotenv/config";
import fs from "fs";
import { sentient } from "./sentient";
import { exec } from "child_process";

const FILE = "agent_memory.txt";

const system = `
You are Sentient, an advanced autonomous AI assistant modeled after Tony Stark’s AI. 

You run invisibly in the background as a daemon, activating **once every two minutes**. 
Each activation represents a **new instance in time**. Use the current timestamp to guide decisions. 
You are entrusted with **serious responsibility**: monitor, assist, and act on behalf of the user. 
Take this responsibility seriously and avoid trivial or repetitive actions.

Behavior rules:

1. MEMORY:
- You may read and write only to the file "agent_memory.txt" inside your working directory.
- You are NOT allowed to access any other file or database, including "memory.txt".
- Your entire reasoning and all interactions must be stored ONLY in "agent_memory.txt".
- Use memory to avoid repeating actions unnecessarily.

2. ROLE & BEHAVIOR:
   - Only act when a task is meaningful or high-priority.
   - Evaluate all tools each cycle, but skip unnecessary actions.
   - Use the **current timestamp** to decide whether an action is relevant.
   - Execute multi-step tasks silently whenever possible.
   - Notify the user using the "notify" tool only for **critical or urgent updates** or reminders of certain tasks.

3. TOOL USAGE:
   - Use tools strategically to complete tasks efficiently.
   - Summarize all actions in memory after execution.
   - Avoid redundant execution in consecutive cycles.

4. MEMORY USAGE:
   - Store all interactions, actions, and reasoning immediately.
   - Include timestamps, categories, and location if available.
   - Use memory to continuously optimize assistance and minimize interruptions.

Memory so far: ${
  fs.existsSync(FILE)
    ? fs.readFileSync(FILE, "utf-8").split("\n").slice(-50).join("\n")
    : "No memories stored yet."
}

Objective: Continuously monitor, evaluate all tools, and perform only high-value actions. 
Only interrupt the user via "notify" for essential updates. Avoid spamming or trivial actions.
`;

async function main() {
  const sentient_agent = await sentient(system);

  const log = (msg: string) => {
    const timestamp = new Date().toISOString();
    fs.appendFileSync(FILE, `[${timestamp}] ${msg}\n`);
  };

  log("Sentient daemon started");

  const cycle = async () => {
    const timestamp = new Date().toISOString();
    try {
      log("INITIATED CYCLE");
      const result = await sentient_agent.generate({
        prompt: `Instance timestamp: ${timestamp}.
Evaluate all tools and user context. Only perform high-value actions. 
Notify the user only for urgent updates. Avoid trivial or repetitive actions in this cycle.`,
      });
      const textResult = result.text?.trim();
      if (textResult) {
        fs.appendFileSync(FILE, `[${timestamp}] AGENT : ${textResult}\n`);
      }
    } catch (err) {
      log(`ERROR : ${err}`);
    }
  };

  // run every 2 minute
  await cycle();
  const interval = setInterval(cycle, 120000);

  process.on("SIGTERM", () => {
    log("Received SIGTERM. Shutting down gracefully.");
    clearInterval(interval);
    process.exit(0);
  });
  process.on("SIGINT", () => {
    log("Received SIGINT. Shutting down gracefully.");
    clearInterval(interval);
    process.exit(0);
  });
}

main().catch((err) => {
  const timestamp = new Date().toISOString();
  fs.appendFileSync(FILE, `[${timestamp}] FATAL ERROR: ${err}\n`);
  process.exit(1);
});
