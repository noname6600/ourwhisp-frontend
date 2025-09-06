import { useEffect, useRef, useState } from "react";
import { confirmReadMessage } from "@/lib/api";

export const useConfirmRead = (messageId: string, sessionUUID: string) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!ref.current || confirmed) return;

    let timer: NodeJS.Timeout | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !confirmed) {
          timer = setTimeout(async () => {
            try {
              await confirmReadMessage(sessionUUID, messageId);
              setConfirmed(true);
              console.log("Confirmed read:", messageId);
            } catch (e) {
              console.error("Confirm read failed", e);
            }
          }, 2000);
        } else {
          if (timer) {
            clearTimeout(timer);
            timer = null;
          }
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(ref.current);

    return () => {
      if (timer) clearTimeout(timer);
      observer.disconnect();
    };
  }, [messageId, sessionUUID, confirmed]);

  return { ref, confirmed };
};
