import { ApiError, GoogleGenAI } from "@google/genai";
import { success, warning } from "./colors";

const keys = [
  process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  process.env.GOOGLE_GENERATIVE_AI_API_KEY_1,
  process.env.GOOGLE_GENERATIVE_AI_API_KEY_2,
  process.env.GOOGLE_GENERATIVE_AI_API_KEY_3,
  process.env.GOOGLE_GENERATIVE_AI_API_KEY_4,
  process.env.GOOGLE_GENERATIVE_AI_API_KEY_5,
];

async function testKey(key: string) {
  const ai = new GoogleGenAI({ apiKey: key });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: "hi",
  });
  return response;
}


export async function bounceKey(): Promise<{key: string, model: string}> {
  for (const key of keys) {
    if (!key) continue;

    try {
      // console.log(
      //   warning(`Testing for key ....${key.slice(key.length - 5, key.length)}`)
      // );
      await testKey(key);
      // console.log(
      //   success(`Key works ....${key.slice(key.length - 5, key.length)}`)
      // );
      return {key, model : 'gemini-2.5-pro'};
    } catch (error: any) {
      if (error instanceof ApiError) {
        if ([403, 503].includes(error.status)) {
          console.log(
            warning(
              `Key disabled/invalid (status ${error.status}), trying next key...`
            )
          );
        } else if (error.status === 429) {
          // console.log(warning("Quota exceeded, trying next key..."));
        } else {
          console.log(
            warning(
              `Other API error (status ${error.status}), trying next key...`
            )
          );
        }
      } else {
        console.log(
          warning(`Unknown error, trying next key... ${JSON.stringify(error)}`)
        );
      }
    }
  }

  console.log("No valid API keys available.");
  return {key: process.env.GOOGLE_GENERATIVE_AI_API_KEY!, model: 'gemini-2.5-flash'};
}
