declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.jpg' {
  const content: string;
  export default content;
}

// Kiro client types
declare module 'kiro' {
  export class KiroClient {
    constructor(config: { apiKey: string });
    connect(): Promise<void>;
    joinRoom(roomName: string): Promise<any>;
    on(event: string, callback: (data: any) => void): void;
    emit(event: string, data: any): void;
  }
}

// Vite environment variables
interface ImportMetaEnv {
  VITE_REDDIT_CLIENT_ID: any;
  readonly VITE_KIRO_API_KEY: string;
  // add more env variables as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
