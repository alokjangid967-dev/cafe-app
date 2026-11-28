"use client";
import { useState, useEffect, createContext, useContext } from "react";
import { useSelector } from "react-redux";
import { socket } from "@/utils/socket";
import { useToast } from "./Toast";

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useSelector((state) => state.auth);
  const { addToast } = useToast(); // Initializing your custom addToast
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);

  useEffect(() => {
    if (!user?._id) return;

    socket.connect();
    socket.emit("joinCafe", user._id);

    socket.on("newOrder", (order) => {
      // 🔔 1. Royal Notification Ring
      if (isAudioEnabled) {
        const audio = new Audio("/beep.mp3");
        audio.play().catch(() => {
          console.log("Audio play failed - requires user gesture.");
        });
      }

      // 🍞 2. Visual Boutique Toast
      // Displaying order details directly from the socket data
      addToast(
        `New Order Received! Table ${order.tableId || "N/A"} - ₹${order.totalAmount}`, 
        "success"
      );

      // 🔄 3. Operational Refresh
      window.dispatchEvent(new CustomEvent("REFRESH_ORDERS"));
    });

    return () => { 
      socket.off("newOrder"); 
      socket.disconnect(); 
    };
  }, [user, isAudioEnabled, addToast]); // Added addToast to dependency for consistency

  // Provide the state so the Header can show the button
  return (
    <SocketContext.Provider value={{ isAudioEnabled, setIsAudioEnabled }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);