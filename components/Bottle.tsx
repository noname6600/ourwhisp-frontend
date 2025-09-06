
"use client";
import React from "react";
import { BottleProps } from "@/types/Ocean";
import { confirmReadMessage } from "@/lib/api";

export const Bottle = ({ message, onClick, left, top, size, angle, img }: BottleProps) => {
  const handleClick = async () => {
    console.log("Bottle clicked!", message.id);
    try {
      const res = await confirmReadMessage(message.sessionUUID, message.id);
      console.log("API response:", res);
    } catch (err) {
      console.error("Failed to confirm read", err);
    }
    onClick(message);
  };

  return (
    <img
      src={img}
      alt="bottle"
      onClick={handleClick}
      className="bottle bottle-mask"
      style={{
        position: "absolute",
        left: `${left}%`,
        top: `${top}%`,
        width: `${size}px`,
        height: `${size}px`,
        cursor: "pointer",
        transform: `rotate(${angle}deg)`,
        transition: "transform 0.3s",
        animation: `float ${Math.random() * 4 + 4}s ease-in-out infinite alternate`,
        zIndex: 10,
        pointerEvents: "auto",
      }}
    />
  );
};
