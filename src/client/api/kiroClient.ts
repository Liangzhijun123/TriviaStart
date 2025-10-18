// src/api/kiroClient.ts
import { KiroClient } from "kiro";

const kiro = new KiroClient({
  apiKey: import.meta.env.VITE_KIRO_API_KEY,
});

// Connect to Kiro
export async function connectToRoom(roomName: string) {
  await kiro.connect();
  const room = await kiro.joinRoom(roomName);
  return room;
}

// Listen for events
export function onMessage(event: string, callback: (data: any) => void) {
  kiro.on(event, callback);
}

// Send message
export function sendMessage(event: string, data: any) {
  kiro.emit(event, data);
}
