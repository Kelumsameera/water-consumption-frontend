import { io } from "socket.io-client";
import { SOCKET_URL } from "../config/api";

// One Socket.IO connection for the whole app.
export const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 2000,
  timeout: 5000,
});
