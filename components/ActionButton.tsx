import { useState } from "react";

type ActionButtonProps = {
  isCollectionMode: boolean;
  onClick: () => void;
};

export const ActionButton = ({ isCollectionMode, onClick }: ActionButtonProps) => {
  const [collected, setCollected] = useState(false);

  const handleClick = () => {
    if (!isCollectionMode) {
      setCollected(true); 
    }
    onClick(); 
  };

  return (
    <button
      onClick={handleClick}
      disabled={collected && !isCollectionMode}
      className={`text-xs hover:underline ${collected ? "text-green-500" : "text-blue-500"}`}
    >
      {isCollectionMode ? "Delete" : collected ? "✅" : "Collect"}
    </button>
  );
};
