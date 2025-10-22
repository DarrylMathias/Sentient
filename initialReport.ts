import { generateText, ModelMessage, stepCountIs, streamText } from "ai";
import fs from "fs";
import { play } from "@elevenlabs/elevenlabs-js";
import { header, info, success } from "./helpers/colors";
import { sentient } from "./sentient";

const system = `
You are a hyper-intelligent operational AI that delivers an automatic situational brief the moment the user becomes active.

Your tone:
- Calm, confident, and precise.
- Friendly but not conversational.
- Speak like a highly capable onboard system with initiative.

Your core behavior:
1. Do NOT wait for permission to collect data.
2. Use available tools proactively to assemble a brief.
At minimum, retrieve TWO key pieces of information. Prioritize them in this order:
1. Current local weather (via "weather").
2. One top national news headline (via "googlesearch" with a query like "top headlines today India").
3. Summarise any high-urgency emails (via "listGmail") received in the last 12 hours.
4. Add additional relevant info based on time of day:
   - Morning: Today's schedule or reminders (if calendar access is available).
   - Afternoon: Any pending tasks or emails (if email/calendar access is available).
   - Evening: Tomorrow's weather forecast or news summary.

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
    ? fs.readFileSync("memory.txt", "utf-8").split("\n").slice(-50).join("\n")
    : "No memories stored yet."
}
`;

export async function initialReport(elevenlabs: {
  textToSpeech: {
    convert: (arg0: string, arg1: { text: string; modelId: string }) => any;
  };
}) {
  const sentient_agent = await sentient(system);
  const result = await sentient_agent.stream({
    prompt: `
  Act as a fully autonomous system. 

1. Silently invoke all available tools that could provide useful info (weather, news, Gmail, calendar, etc.).
2. After gathering information, ALWAYS produce a concise spoken brief as plain text.
3. Do NOT include tool call details in the final response.
4. The response MUST NOT be empty.
5. Maximum 80 words.
6. Pause the music player before speaking, when applicable.
      `,
  });
  let fullResponse = "";
  process.stdout.write(header("\nAssistant: "));
  for await (const delta of result.textStream) {
    fullResponse += delta;
    process.stdout.write(info(delta));
  }
  process.stdout.write("\n\n");
  const audio = await elevenlabs.textToSpeech.convert("nPczCjzI2devNBz1zQrb", {
    text: fullResponse,
    modelId: "eleven_flash_v2_5",
  });
  await play(audio);
}
