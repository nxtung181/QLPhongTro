import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useAppSelector } from "../hooks/hooks";

interface SocketContextType {
  socket: Socket | null;
}

const SocketContext = createContext<SocketContextType>({ socket: null });

export const useSocket = () => useContext(SocketContext);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [socket, setSocket] = useState<Socket | null>(null);

  const token = useAppSelector((state) => state.user.token);

  useEffect(() => {
    if (token) {
      const newSocket = io("http://localhost:3000/notifications", {
        auth: { token },
        transports: ["websocket"],
        reconnection: true,
      });

      newSocket.on("connect", () => {
        console.log("Connected to Socket.IO Server:", newSocket.id);
      });

      newSocket.onAny((event, ...args) => {
        console.log("SOCKET EVENT:", event, args);
      });

      newSocket.on("connect_error", (err) => {
        console.error("Socket Connection Error:", err);
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [token]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};
