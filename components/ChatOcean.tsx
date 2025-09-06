"use client";

import React, { useState, useEffect } from "react";
import { ChatOceanProps, Position } from "@/types/Ocean";
import { Message } from "@/types/message";
import { Bottle } from "./Bottle";
import { ActionButton } from "./ActionButton";

export const ChatOcean = ({ messages, onCollect, reloadFlag }: ChatOceanProps & { reloadFlag: number }) => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [selected, setSelected] = useState<Message | null>(null);

  const MIN_DISTANCE = 15;
  const BOTTLE_IMAGES = [
    "/bottle1-removebg-preview.png",
    "/bottle2-removebg-preview.png",
    "/bottle3-removebg-preview.png",
    "/bottle4-removebg-preview.png",
    "/bottle5-removebg-preview.png",
    "/bottle6-removebg-preview.png",
    "/bottle7-removebg-preview.png",
    "/bottle8-removebg-preview.png",
    "/bottle9-removebg-preview.png",
    "/bottle10-removebg-preview.png",
  ];


  useEffect(() => {
    setPositions(prevPositions => {
      const newPositions = [...prevPositions];

      messages.forEach((msg, idx) => {
        if (!newPositions[idx] || reloadFlag > 0) {
          let left: number, top: number, size: number, angle: number, tries = 0;
          do {
            left = Math.random() * 70 + 10;
            top = Math.random() * 60 + 10;
            size = Math.random() * 30 + 40;
            angle = Math.random() * 20 - 10;
            tries++;
          } while (
            newPositions.some(
              p => Math.abs(p.left - left) < MIN_DISTANCE && Math.abs(p.top - top) < MIN_DISTANCE
            ) && tries < 100
          );

          newPositions[idx] = {
            left,
            top,
            size,
            angle,
            img: BOTTLE_IMAGES[idx % BOTTLE_IMAGES.length],
          };
        }
      });

      return newPositions;
    });
  }, [messages, reloadFlag]);

  return (
    <div className="ocean-container">
      {messages.map((msg, i) => (
        <Bottle
          key={msg.id}
          message={msg}
          onClick={setSelected}
          left={positions[i]?.left || 10}
          top={positions[i]?.top || 10}
          size={positions[i]?.size || 50}
          angle={positions[i]?.angle || 0}
          img={positions[i]?.img || "/bottle.png"}
        />
      ))}

      {selected && (
        <div className="ocean-popup-backdrop">
          <div className="ocean-popup-content">
            <p>{selected.content}</p>
            <ActionButton
              isCollectionMode={false}
              onClick={() => {
                onCollect(selected.id);
              }}
            />
            <button className="ocean-popup-close" onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
