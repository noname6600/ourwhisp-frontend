export type Message = {
  id: string;
  content: string;
  createdAt: string;
  view: number;
};

export type MessagesCollection = {
  sessionUUID: string;
  messages: Message[];
};

export type PaginatedMessages = {
  messages: Message[];
  page: number;
  size: number;
  totalPages: number;
  totalMessages: number;
};