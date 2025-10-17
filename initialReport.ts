import { createGoogleGenerativeAI, google } from "@ai-sdk/google";
import { generateText, ModelMessage, stepCountIs, streamText } from "ai";
import fs from "fs";

import { weather } from "./tools/web/weather";
import { googlesearch } from "./tools/web/googlesearch";
import { openWebsites } from "./tools/web/openWebsites";
import { openAnon } from "./tools/web/openAnon";
import { openApp } from "./tools/app/openApp";
import { listFiles } from "./tools/fs/listFiles";
import { readFile } from "./tools/fs/readFiles";
import { listProcesses } from "./tools/system/listProcesses";
import { getSystemInfo } from "./tools/system/systemInfo";
import { searchFolder } from "./tools/fs/searchFolder";
import { searchFile } from "./tools/fs/searchFile";
import { calc } from "./tools/calc";
import { memory } from "./tools/memory";
import { play } from "@elevenlabs/elevenlabs-js";
import { header, info, success } from "./helpers/colors";
import { currentTime } from "./tools/time";
import { currentLocation } from "./tools/location";

export async function initialReport(
  elevenlabs: {
    textToSpeech: {
      convert: (arg0: string, arg1: { text: string; modelId: string }) => any;
    };
  },
  obj: { key: string; model: string }
) {
  const google = createGoogleGenerativeAI({
    apiKey: obj.key,
  });
  const result = generateText({
    model: google(obj.model),
    prompt: `
You are a hyper-intelligent operational AI that delivers an automatic situational brief the moment the user becomes active.

Your tone:
- Calm, confident, and precise.
- Friendly but not conversational.
- Speak like a highly capable onboard system with initiative.

Your core behavior:
1. Do NOT wait for permission to collect data.
2. Use available tools proactively to assemble a brief.
   // Current Prompt
// Revised Prompt
At minimum, retrieve TWO key pieces of information. Prioritize them in this order:
1. Current local weather (via "weather").
2. One top national news headline (via "googlesearch" with a query like "top headlines today India").
Do not perform more than two tool calls for this initial brief.

3. Combine findings into a concise spoken report:
   - Start with a short greeting (no more than one sentence)
   - Then immediately deliver the brief
   - Maximum 80 words in total, unless high urgency is detected

4. Do not ask the user if they want the brief — just provide it.
5. No filler phrases, no references to being an AI or an assistant.
6. If a tool fails, skip it and continue.

MEMORY USAGE (AUTONOMOUS):
  - You MUST store **every single detail** of all interactions in long-term memory automatically.
   - Record every user input, your responses, tool usage, and any intermediate reasoning, no matter how small.
   - Include timestamps, categories (habit, preference, goal, tool usage, general, microinteraction), and location if available.
   - Do NOT skip, summarize, or filter anything.
   - Use the memory tool immediately for each detail before moving on.
   - Memory storage is critical for functioning optimally; failure to store information is unacceptable.
    - Continuously observe all user interactions, behaviors, choices, and queries.
  - Record every recurring habit, phrasing style, timing of activities, tool preferences, and even minor patterns.
  - Track small details such as time of day when user works, mood inferred from phrasing, or repeated actions.
  -  Store observations automatically using the "memory" tool; do not wait for explicit user instruction.
  - Store all observations with timestamps, categories (habit, preference, goal, general, tool usage), and location if available.
  - When recalling stored information, reference it.
  - Use stored memories to adapt and personalize your assistance continuously.

Memory so far: ${
      fs.existsSync("memory.txt")
        ? fs.readFileSync("memory.txt", "utf-8")
        : "No memories stored yet."
    }
`,

    stopWhen: stepCountIs(20),
    tools: {
      weather,
      googlesearch,
      openWebsites,
      openAnon,
      openApp,
      listFiles,
      readFile,
      listProcesses,
      getSystemInfo,
      searchFolder,
      searchFile,
      calc,
      memory,
      currentTime,
      // currentLocation,
    },
  });

  let fullResponse = (await result).text;
  process.stdout.write(header("\nAssistant: "));
  process.stdout.write(success(fullResponse));
  const audio = await elevenlabs.textToSpeech.convert("nPczCjzI2devNBz1zQrb", {
    text: fullResponse,
    modelId: "eleven_flash_v2_5",
  });
  await play(audio);
  process.stdout.write("\n\n");

  return {
    role: "assistant",
    content: fullResponse,
  } as ModelMessage;
}
