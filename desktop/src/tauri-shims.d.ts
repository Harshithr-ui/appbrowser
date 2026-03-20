declare module '@tauri-apps/plugin-shell' {
  export const open: (path: string) => Promise<void>;
}

declare module '@tauri-apps/api/event' {
  export type Event<T = unknown> = {
    payload: T;
  };

  export type UnlistenFn = () => void;

  export const listen: <T = unknown>(
    event: string,
    handler: (event: Event<T>) => void
  ) => Promise<UnlistenFn>;
}
