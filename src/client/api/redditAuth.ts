// src/api/redditAuth.ts
export const REDDIT_CLIENT_ID = import.meta.env.VITE_REDDIT_CLIENT_ID;
export const REDIRECT_URI = "http://localhost:5173/auth";

export const redditAuthUrl = `https://www.reddit.com/api/v1/authorize?client_id=${REDDIT_CLIENT_ID}&response_type=code&state=random123&redirect_uri=${REDIRECT_URI}&duration=temporary&scope=identity`;

export function loginWithReddit() {
  window.location.href = redditAuthUrl;
}
