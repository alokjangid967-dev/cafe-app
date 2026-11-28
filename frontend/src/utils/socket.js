import { io } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "https://cafe-app-ve2z.onrender.com"; // Backend URL

export const socket = io(SOCKET_URL, {
  autoConnect: false, // We will connect manually after login
  withCredentials: true
});