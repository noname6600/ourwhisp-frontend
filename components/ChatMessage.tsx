import { Message } from "@/types/message";
import { ActionButton } from "./ActionButton";

type Props = {
  message: Message & { sessionUUID: string };
  onAction: (messageId: string) => void;
};

export const ChatMessage = ({ message, onAction }: Props) => {
  return (
    <div className="chat-message">
      <span>{message.content}</span>
      <ActionButton
        isCollectionMode={false}
        onClick={() => onAction(message.id)}
      />
    </div>
  );
};
