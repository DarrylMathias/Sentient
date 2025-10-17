import { calculator } from "@deepagent/calculator";
import { tool } from "ai";
import z from "zod";
import { warning } from "../helpers/colors";

export const calc = tool({
  description: "Calculate mathematical expressions",
  inputSchema: z.object({
    expr: z.string().describe("The expression to calculate"),
  }),
  execute: async ({ expr }) => {
    console.log(warning(`Executed calc tool to evaluate expression ${expr}`));
    const res = await calculator({ expr });
    return { result: res };
  },
});
