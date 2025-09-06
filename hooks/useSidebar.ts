import { useState } from "react";
import { Message } from "@/types/message";
import {
  searchMessages as apiSearchMessages,
  collectMessageSidebar,
  deleteMessageSidebar,
} from "@/lib/api";

export const KEYWORDS = ["collection", "length", "minview"] as const;
export const PAGE_SIZE = 10;

export const useSidebar = (sessionUUID: string) => {
  const [sidebarMessages, setSidebarMessages] = useState<Message[]>([]);
  const [loadingSidebar, setLoadingSidebar] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [showOptions, setShowOptions] = useState(false);

  const fetchSidebarMessages = async (page = 0) => {
    if (!sessionUUID) return false;

    setLoadingSidebar(true);
    try {
      const trimmed = searchText.trim();
      const colMatch = trimmed.match(/(?:^|\s)collection:\s*(.*)$/i);
      let isCollectionMode = false;

      if (colMatch) {
        isCollectionMode = true;
      }

      const data = await apiSearchMessages(sessionUUID, trimmed, page, PAGE_SIZE);
      setSidebarMessages(data?.data?.messages ?? []);
      setCurrentPage(data?.data?.page ?? 0);
      setTotalPages(data?.data?.totalPages ?? 0);

      return isCollectionMode;
    } catch (err) {
      console.error(err);
      setSidebarMessages([]);
      setCurrentPage(0);
      setTotalPages(0);
      return false;
    } finally {
      setLoadingSidebar(false);
      setShowOptions(false);
    }
  };

  const getIsCollectionMode = () => searchText.trim().startsWith("collection:");

  const collectMessage = async (messageId: string) => {
    if (!sessionUUID) return;
    try {
      await collectMessageSidebar(sessionUUID, messageId);
      await fetchSidebarMessages(currentPage); 
    } catch (e) {
      console.error(e);
    }
  };

  const deleteMessage = async (messageId: string) => {
    if (!sessionUUID) return;
    try {
      await deleteMessageSidebar(sessionUUID, messageId);
      await fetchSidebarMessages(currentPage);
    } catch (e) {
      console.error(e);
    }
  };

  return {
    sidebarMessages,
    loadingSidebar,
    currentPage,
    totalPages,
    searchText,
    setSearchText,
    showOptions,
    setShowOptions,
    fetchSidebarMessages,
    getIsCollectionMode,
    collectMessage,
    deleteMessage,
  };
};
