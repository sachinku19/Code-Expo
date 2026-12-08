import {io} from "socket.io-client";

const socket = io(import.meta.env.VITE_BACKEND_URL || "http://localhost:5000", {
  transports: ["websocket", "polling"],
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  auth: (cb) => {
    try {
      cb({ token: localStorage.getItem("token") || "" });
    } catch {
      cb({});
    }
  },
});

let hasConnectedBefore = false;

socket.on("disconnect", () => {
  hasConnectedBefore = true;
});

socket.on("connect", () => {
  if (hasConnectedBefore && typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ce-network-resync"));
  }
});

export default socket;