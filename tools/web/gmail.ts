import fs from "fs/promises";
import path from "node:path";
import process from "node:process";
import { authenticate } from "@google-cloud/local-auth";
import { google } from "googleapis";
import { tool } from "ai";
import z from "zod";
import { warning } from "../../helpers/colors.js";

const SCOPES = ["https://www.googleapis.com/auth/gmail.readonly"];

const CREDENTIALS_PATH = path.join(process.cwd(), "credentials.json");
const TOKEN_PATH = path.join(process.cwd(), "token.json");

async function loadSavedCredentialsIfExist() {
  try {
    const content = await fs.readFile(TOKEN_PATH, "utf-8");
    const credentials = JSON.parse(content);
    return google.auth.fromJSON(credentials);
  } catch {
    return null;
  }
}

async function saveCredentials(client: any) {
  const content = await fs.readFile(CREDENTIALS_PATH, "utf-8");
  const keys = JSON.parse(content);
  const key = keys.installed || keys.web;
  const payload = JSON.stringify({
    type: "authorized_user",
    client_id: key.client_id,
    client_secret: key.client_secret,
    refresh_token: client.credentials.refresh_token,
  });
  await fs.writeFile(TOKEN_PATH, payload);
}

async function authorize() {
  let client = await loadSavedCredentialsIfExist();
  if (client) return client;

  client = await authenticate({
    scopes: SCOPES,
    keyfilePath: CREDENTIALS_PATH,
  });

  if (client.credentials.refresh_token) {
    await saveCredentials(client);
  } else {
    console.error("❌ No refresh_token received — check OAuth client config");
  }

  return client;
}

async function listMailsHelper() {
  const auth = await authorize();
  const gmail = google.gmail({ version: "v1", auth });

  const result = await gmail.users.messages.list({
    userId: "me",
    maxResults: 10,
    includeSpamTrash: true,
  });
  const messages = [];
  console.log(warning("Accessed latest gmail messages"));
  for await (const msg of result.data.messages!) {
    const msgDetail = await gmail.users.messages.get({
      userId: "me",
      id: msg.id!,
    });
    messages.push(
      `\nMESSAGE : ${
        msgDetail.data.snippet
      } | CATEGORY : ${msgDetail.data.labelIds?.join(", ")} | TIME : ${new Date(
        Number(msgDetail.data.internalDate)
      ).toLocaleString()}`
    );
  }
  return messages;
}

async function searchMailsHelper(searchQuery: string) {
  const auth = await authorize();
  const gmail = google.gmail({ version: "v1", auth });

  const result = await gmail.users.messages.list({
    q: searchQuery,
    userId: "me",
    maxResults: 10,
    includeSpamTrash: true,
  });
  const messages = [];
  console.log(warning(`Accessed gmail messages with search query: ${searchQuery}`));
  for await (const msg of result.data.messages!) {
    const msgDetail = await gmail.users.messages.get({
      userId: "me",
      id: msg.id!,
    });
    messages.push(
      `\nMESSAGE : ${
        msgDetail.data.snippet
      } | CATEGORY : ${msgDetail.data.labelIds?.join(", ")} | TIME : ${new Date(
        Number(msgDetail.data.internalDate)
      ).toLocaleString()}`
    );
  }
  return messages;
}

export const listMails = tool({
  description:
    "List the latest emails from Gmail. Useful to see recent emails in your inbox.",
  inputSchema: z.object({}),
  execute: async () => {
    return listMailsHelper();
  },
});

export const searchMails = tool({
  description:
    "Search emails from Gmail based on a search query. Useful to find specific emails in your inbox.",
  inputSchema: z.object({
    searchQuery: z.string().describe("The gmail search query to filter emails by (google search in case to get format)"),
  }),
  execute: async ({searchQuery}) => {
    return searchMailsHelper(searchQuery);
  },
});
