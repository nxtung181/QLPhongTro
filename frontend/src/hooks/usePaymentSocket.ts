import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://26.155.6.42:3000";
export interface PaymentSocketPayload {
  message: string;
  status?: "paid" | "canceled" | "failed" | "pending";
  amount?: number;
}

export const usePaymentSocket = (
  paymentId: number | null,
  token: string | null,
  onMessage: (data: PaymentSocketPayload) => void
) => {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!paymentId || !token) return;

    const socket = io(SOCKET_URL, {
      transports: ["websocket"],
      auth: { token, paymentId },
    });

    socketRef.current = socket;

    socket.on("PAYMENT", (data: PaymentSocketPayload) => {
      console.log("PAYMENT EVENT:", data);
      onMessage(data);
    });

    return () => {
      socket.disconnect();
    };
  }, [paymentId, token, onMessage]);
};
