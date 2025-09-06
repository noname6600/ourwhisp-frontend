
"use client";

import { useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { ChatMain } from "@/components/ChatMain";
import { Sidebar } from "@/components/Sidebar";
import "@/styles/ChatApp.css";

export default function ChatPage() {
  const [sessionUUID, setSessionUUID] = useState("");

  useEffect(() => {
    let stored = localStorage.getItem("sessionUUID");
    if (!stored) {
      stored = uuidv4();
      localStorage.setItem("sessionUUID", stored);
    }
    setSessionUUID(stored);
  }, []);

  if (!sessionUUID) return <p>Loading...</p>;

  return (
    <div className="chat-app">
      <ChatMain sessionUUID={sessionUUID} />
      <Sidebar sessionUUID={sessionUUID} />
    </div>
  );
}
