import { useState, useEffect } from "react";
import { Message } from "@/types/message";
import { getRandomMessages, sendMessage, collectMessageSidebar } from "@/lib/api";

export const useChat = (sessionUUID: string) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");

  useEffect(() => {
    if (!sessionUUID) return;
    const fetchMessages = async () => {
      const msgs = await getRandomMessages(sessionUUID, 10);
      setMessages(msgs.data);
    };
    fetchMessages();
  }, [sessionUUID]);

  const handleSend = async () => {
    if (!text.trim()) return;
    const res = await sendMessage(text);
    setMessages(prev => [...prev, res.data]);
    setText("");
  };

  const handleReload = async () => {
    const msgs = await getRandomMessages(sessionUUID, 10);
    setMessages(msgs.data);
  };

  const handleAddCollection = async (messageId: string) => {
    if (!sessionUUID) return;
    try {
      await collectMessageSidebar(sessionUUID, messageId);
    } catch (e) {
      console.error(e);
    }
  };


  return { messages, text, setText, handleSend, handleReload, handleAddCollection };
};
