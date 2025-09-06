import { Message } from "@/types/message";

export type Position = {
  left: number;
  top: number;
  size: number;
  angle: number;
  img: string;
};

export type ChatOceanProps = {
  messages: (Message & { sessionUUID: string })[];
  onCollect: (messageId: string) => void;
};

export type BottleProps = {
  message: Message & { sessionUUID: string };
  onClick: (msg: Message) => void;
  left: number;
  top: number;
  size: number;
  angle: number;
  img: string;
};
