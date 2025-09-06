"use client";

import React, { useState, useEffect } from "react";
import { ChatInput } from "./ChatInput";
import { ChatMessage } from "./ChatMessage";
import { ChatOcean } from "./ChatOcean";
import { useChat } from "@/hooks/useChat";

type Props = { sessionUUID: string };

export const ChatMain = ({ sessionUUID }: Props) => {
  const { messages, text, setText, handleSend, handleReload, handleAddCollection } = useChat(sessionUUID);

  const [viewMode, setViewMode] = useState<"list" | "ocean">("ocean");

  const [reloadFlag, setReloadFlag] = useState(0);

  const handleReloadWithRandom = async () => {
    await handleReload();
    setReloadFlag(prev => prev + 1);
  };

  return (
    <div className="chat-main">
      <div className="chat-controls">
        <button onClick={handleReloadWithRandom}>Read more</button>
        <button onClick={() => setViewMode(viewMode === "list" ? "ocean" : "list")}>
          Switch to {viewMode === "list" ? "Ocean" : "List"}
        </button>
      </div>

      <div className="chat-window" style={{ position: "relative", flex: 1, minHeight: "400px" }}>
        {viewMode === "list" ? (
          messages.map(m => (
            <ChatMessage
              key={m.id}
              message={{ ...m, sessionUUID }}
              onAction={handleAddCollection}
            />
          ))
        ) : (
          <ChatOcean
            messages={messages.slice(0, 10).map(m => ({ ...m, sessionUUID }))}
            onCollect={handleAddCollection}
            reloadFlag={reloadFlag}
          />
        )}
      </div>

      <ChatInput text={text} setText={setText} onSend={handleSend} />
    </div>
  );
};
