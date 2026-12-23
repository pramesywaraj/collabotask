import { api } from "@/lib/api";

// The cookie is the answer; the profile call that follows says who you are.
export async function login(body: { email: string; password: string }) {
  await api.post("/auth/login", body);
}

export async function register(body: {
  name: string;
  email: string;
  password: string;
}) {
  await api.post("/auth/register", body);
}

export async function logout() {
  await api.post("/auth/logout");
}
