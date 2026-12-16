import type { AxiosAdapter } from "axios";

// A hand-written adapter: answers with status and data, and records the request headers.
export let seen: Record<string, unknown>;
export function answer(status: number, data: unknown = {}): AxiosAdapter {
  return (config) => {
    seen = config.headers as unknown as Record<string, unknown>;
    const response = { data, status, statusText: "", headers: {}, config };
    return status < 400
      ? Promise.resolve(response)
      : Promise.reject({ isAxiosError: true, config, response });
  };
}
