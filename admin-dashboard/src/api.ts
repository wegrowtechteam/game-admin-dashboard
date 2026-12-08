import { AdminOverview, PlayerCard, Tournament, TransactionRecord, User } from "./types";

const API_BASE = import.meta.env.VITE_API_URL || "/api/v1";

function getHeaders(): HeadersInit {
  const token = localStorage.getItem("fv_admin_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...getHeaders(), ...(options?.headers || {}) },
  });
  if (!res.ok) {
    const rawText = await res.text();
    let message = res.statusText || "API request failed";
    try {
      const err = JSON.parse(rawText);
      message = err.detail || message;
    } catch {
      if (rawText) message = rawText;
    }
    throw new Error(message);
  }
  return res.json();
}

export const api = {
  login: (username: string, password: string) =>
    request<{ access_token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  getOverview: () => request<AdminOverview>("/admin/overview"),
  getUsers: () => request<User[]>("/admin/users"),
  toggleBan: (userId: number) => request<User>(`/admin/users/${userId}/ban`, { method: "POST" }),
  grantRewards: (userId: number, coins: number, gems: number, xp: number, reason: string) =>
    request<User>(`/admin/users/${userId}/grant`, {
      method: "POST",
      body: JSON.stringify({ coins, gems, xp, reason }),
    }),
  getTournaments: () => request<Tournament[]>("/tournaments"),
  createTournament: (payload: {
    name: string;
    tournament_type: string;
    entry_fee_coins: number;
    prize_gems: number;
    prize_coins: number;
    max_participants: number;
  }) =>
    request<Tournament>("/admin/tournaments", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getCards: () => request<PlayerCard[]>("/players/catalog"),
  createCard: (payload: Omit<PlayerCard, "id">) =>
    request<PlayerCard>("/admin/cards", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getTransactions: () => request<TransactionRecord[]>("/admin/transactions"),
};
