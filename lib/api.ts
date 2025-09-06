import { ApiResponse } from "@/types/ApiResponse";
import { Message, PaginatedMessages, MessagesCollection } from "@/types/message";

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

// -------------------
// Random messages
// -------------------
export const getRandomMessages = async (sessionUUID: string, size: number): Promise<ApiResponse<Message[]>> => {
  const url = `${API_BASE}/api/message/random?sessionUUID=${encodeURIComponent(sessionUUID)}&size=${size}`;
  const res = await fetch(url);
  return res.json();
};

// -------------------
// Send a new message
// -------------------
export const sendMessage = async (content: string): Promise<ApiResponse<Message>> => {
  const res = await fetch(`${API_BASE}/api/message`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  return res.json();
};

// -------------------
// Confirm message read
// -------------------

export const confirmReadMessage = async (sessionUUID: string, messageId: string): Promise<ApiResponse<Message>> => {
  const res = await fetch(`${API_BASE}/api/message/${messageId}?sessionUUID=${sessionUUID}`, {
    method: "GET",
  });
  return await res.json();
};

// -------------------
// Collect a message to collection
// -------------------
export const collectMessageSidebar = async (sessionUUID: string, messageId: string): Promise<ApiResponse<MessagesCollection>> => {
  const res = await fetch(`${API_BASE}/api/collection/${sessionUUID}/messages?messageId=${encodeURIComponent(messageId)}`, {
    method: "POST",
  });
    return await res.json();
};

// -------------------
// Delete a collected message
// -------------------
export const deleteMessageSidebar = async (sessionUUID: string, messageId: string):Promise<ApiResponse<MessagesCollection>> => {
  const res = await fetch(`${API_BASE}/api/collection/${sessionUUID}/messages/${messageId}`, {
    method: "DELETE",
  });
  return res.json();
};

// -------------------
// Search messages or collection
// -------------------
export const searchMessages = async (
  sessionUUID: string,
  input: string,
  page = 0,
  size = 10
): Promise<ApiResponse<PaginatedMessages>> => {
  if (!sessionUUID) throw new Error("sessionUUID is required");

  const trimmed = input.trim();
  const params: string[] = [`page=${page}`, `size=${size}`];
  let url = "";

  // Detect collection
  const colMatch = trimmed.match(/(?:^|\s)collection:\s*(.*)$/i);

  if (colMatch) {
    // ---- Collection API ----
    const after = colMatch[1].trim();
    url = `${API_BASE}/api/collection/${sessionUUID}`;
    if (after) params.push(`keyword=${encodeURIComponent(after)}`);
  } else {
    // ---- Search API ----
    url = `${API_BASE}/api/message/search`;
    params.push(`sessionUUID=${sessionUUID}`);

    const tokens = trimmed.split(/\s+/);

    let keywordParts: string[] = [];
    let lengthValue: string | null = null;
    let minViewsValue: string | null = null;

    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i].toLowerCase();

      if (t === "length:" && tokens[i + 1]) {
        lengthValue = tokens[i + 1];
        i++;
        continue;
      }

      if (t.startsWith("length:")) {
        lengthValue = t.split(":")[1];
        continue;
      }

      if (t === "minview:" && tokens[i + 1]) {
        minViewsValue = tokens[i + 1];
        i++;
        continue;
      }

      if (t.startsWith("minview:")) {
        minViewsValue = t.split(":")[1];
        continue;
      }

      keywordParts.push(tokens[i]);
    }

    if (keywordParts.length > 0) params.push(`keyword=${encodeURIComponent(keywordParts.join(" "))}`);
    if (lengthValue) params.push(`length=${encodeURIComponent(lengthValue)}`);
    if (minViewsValue) params.push(`minViews=${encodeURIComponent(minViewsValue)}`);
  }

  const finalUrl = `${url}?${params.join("&")}`;

  const res = await fetch(finalUrl);
  return res.json();
};
