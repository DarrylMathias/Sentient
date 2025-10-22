import { stepCountIs, Experimental_Agent as Agent, ModelMessage } from "ai";
import "dotenv/config";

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
import { currentTime } from "./tools/time";
import { currentLocation } from "./tools/location";
import { google } from "@ai-sdk/google";
import { ollama } from "ollama-ai-provider-v2";
import { listMails, searchMails } from "./tools/web/gmail";
import { notify } from "./tools/system/notify";
import { musicControls } from "./tools/music";

export const sentient = async (system : string) => {
  const sentient_agent = new Agent({
    model: google('gemini-2.5-flash'),
    // model: ollama('llama3.2:3b'),
    system,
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
      listMails,
      searchMails,
      notify,
      musicControls
    },
    stopWhen: stepCountIs(20),
  });
  return sentient_agent;
};
