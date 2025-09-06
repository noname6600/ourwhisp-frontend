"use client";

import { useRef, useEffect, useState } from "react";
import { useSidebar, KEYWORDS } from "@/hooks/useSidebar";
import { Message } from "@/types/message";
import { ActionButton } from "./ActionButton";

type Props = { sessionUUID: string };

export const Sidebar = ({ sessionUUID }: Props) => {
  const {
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
  } = useSidebar(sessionUUID);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [jumping, setJumping] = useState(false);
  const [jumpValue, setJumpValue] = useState("");

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowOptions(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [setShowOptions]);

  // Highlight overlay
const renderHighlightBackground = (text: string) => {
  // Match:
  // - collection: luôn highlight
  // - length: luôn highlight, optional value, value only highlighted if short|long
  // - minview: luôn highlight, optional value, value only highlighted if number
  const regex = /\b(collection:|length:(?:\s*(?:short|long))?|minview:(?:\s*\d+)?)/gi;

  let lastIndex = 0;
  const nodes: React.ReactNode[] = [];
  let match;

  while ((match = regex.exec(text)) !== null) {
    const start = match.index;
    const end = regex.lastIndex;
    if (start > lastIndex) nodes.push(<span key={lastIndex}>{text.slice(lastIndex, start)}</span>);
    nodes.push(<span key={start} className="kw-highlight-bg">{text.slice(start, end)}</span>);
    lastIndex = end;
  }

  if (lastIndex < text.length) nodes.push(<span key={lastIndex}>{text.slice(lastIndex)}</span>);
  return nodes;
};



  // Tokens
  const tokens = searchText.trim().split(/\s+/).filter(Boolean);
  const tokensLower = tokens.map((t) => t.toLowerCase());
  const hasCollection = tokensLower.some((t) => t.startsWith("collection:"));
  const hasLength = tokensLower.some((t) => t.startsWith("length:"));
  const hasMinview = tokensLower.some((t) => t.startsWith("minview:"));
  const lastToken = (searchText.trim().split(/\s+/).pop() || "").toLowerCase();

  const buildKeywordSuggestions = () => {
    let base: string[] = [];
    if (!lastToken) base = KEYWORDS.slice();
    else if (!lastToken.endsWith(":")) base = KEYWORDS.filter((k) => k.startsWith(lastToken));
    else base = [];
    if (hasCollection) base = base.filter((k) => k !== "length" && k !== "minview");
    if (hasLength || hasMinview) base = base.filter((k) => k !== "collection");
    return base;
  };

  const keywordSuggestions = buildKeywordSuggestions();
  const showLengthOptions = /(^|\s)length:\s*$/i.test(searchText);

  const handleKeywordClick = (k: string) => {
    const parts = searchText.trim().split(/\s+/);
    if (parts.length === 0) setSearchText(`${k}: `);
    else {
      parts[parts.length - 1] = `${k}:`;
      setSearchText(parts.join(" ") + " ");
    }
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleSetLengthValue = (value: "short" | "long") => {
    setSearchText(searchText.replace(/length:\s*$/i, `length: ${value} `));
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const clearSearch = () => {
    setSearchText("");
    fetchSidebarMessages(0);
    setShowOptions(true);
    inputRef.current?.focus();
  };

  const getVisiblePages = (current: number, total: number, delta = 2) => {
    const pages: (number | string)[] = [];
    pages.push(0);
    if (current - delta > 1) pages.push("left-ellipsis");
    for (let i = Math.max(1, current - delta); i <= Math.min(total - 2, current + delta); i++) pages.push(i);
    if (current + delta < total - 2) pages.push("right-ellipsis");
    if (total > 1) pages.push(total - 1);
    return pages;
  };

  return (
    <div className="chat-sidebar flex flex-col h-full border-l">

      {/* Search box */}
      <div className="sidebar-search">
        <div className="search-wrapper" ref={dropdownRef}>
          <div className="highlight-overlay">{renderHighlightBackground(searchText)}</div>
          <input
            ref={inputRef}
            value={searchText}
            onChange={(e) => { setSearchText(e.target.value); setShowOptions(true); }}
            onClick={() => setShowOptions(true)}
            onKeyDown={(e) => { if (e.key === "Enter") fetchSidebarMessages(0); }}
            placeholder="Search messages..."
          />
          <span
            className="search-icon"
            onClick={searchText ? clearSearch : () => fetchSidebarMessages(0)}
          >
            {searchText ? "×" : "🔍"}
          </span>

          {showOptions && (
            <div className="keyword-options">
              {searchText.trim() && (
                <div className="keyword-option search-for" onClick={() => fetchSidebarMessages(0)}>
                  <span>Search for "{searchText.trim()}"</span>
                  <span className="enter-hint">Enter</span>
                </div>
              )}
              {keywordSuggestions.includes("collection") && (
                <div className="keyword-group">
                  <div className="group-title">Collection</div>
                  <div className="keyword-option" onClick={() => handleKeywordClick("collection")}>collection</div>
                </div>
              )}
              {(keywordSuggestions.includes("length") || keywordSuggestions.includes("minview")) && (
                <div className="keyword-group">
                  <div className="group-title">Search</div>
                  {keywordSuggestions.filter(k => k === "length" || k === "minview").map(k => (
                    <div key={k} className="keyword-option" onClick={() => handleKeywordClick(k)}>
                      {k}
                    </div>
                  ))}
                </div>
              )}
              {showLengthOptions && (
                <div className="keyword-group">
                  <div className="group-title">Length Options</div>
                  {["short", "long"].map(v => (
                    <div key={v} className="keyword-option" onClick={() => handleSetLengthValue(v as "short" | "long")}>{v}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sidebar messages */}
      <div className="sidebar-window">
        {loadingSidebar ? (
          <p>Loading...</p>
        ) : sidebarMessages.length === 0 ? (
          <p>No messages</p>
        ) : (
          sidebarMessages.map((m: Message) => (
            <div key={m.id} className="sidebar-message">
              <div>
                <p>{m.content}</p>
                <p className="text-xs">👁 {m.view}</p>
              </div>
              <ActionButton
                isCollectionMode={getIsCollectionMode()}
                onClick={() => getIsCollectionMode() ? deleteMessage(m.id) : collectMessage(m.id)}
              />
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          {getVisiblePages(currentPage, totalPages).map(p =>
            p === "left-ellipsis" || p === "right-ellipsis" ? (
              jumping ? (
                <input
                  key={p}
                  type="number"
                  min={1}
                  max={totalPages}
                  value={jumpValue}
                  autoFocus
                  onChange={e => setJumpValue(e.target.value)}
                  onBlur={() => { setJumping(false); setJumpValue(""); }}
                  onKeyDown={e => {
                    if (e.key === "Enter") {
                      const num = parseInt(jumpValue, 10);
                      if (!isNaN(num) && num >= 1 && num <= totalPages) fetchSidebarMessages(num - 1);
                      setJumping(false);
                      setJumpValue("");
                    }
                  }}
                  className="w-12 px-1 border rounded text-center"
                />
              ) : (
                <button key={p} onClick={() => setJumping(true)}>…</button>
              )
            ) : (
              <button
                key={p}
                onClick={() => fetchSidebarMessages(p as number)}
                className={currentPage === p ? "bg-active" : ""}
              >
                {(p as number) + 1}
              </button>
            )
          )}
        </div>
      )}

    </div>
  );
};
