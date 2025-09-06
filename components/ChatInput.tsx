type Props = {
  text: string;
  setText: (text: string) => void;
  onSend: () => void;
};

export const ChatInput = ({ text, setText, onSend }: Props) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="chat-input">
      <input
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type a message..."
      />
      <button onClick={onSend}>Send</button>
    </div>
  );
};
