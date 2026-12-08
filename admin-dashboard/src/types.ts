export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  country: string;
  coins: number;
  gems: number;
  xp: number;
  level: number;
  elo_rating: number;
  is_banned: boolean;
  created_at: string;
}

export interface MatchRecord {
  id: number;
  home_club_id: number;
  away_club_name: string;
  mode: string;
  home_score: number;
  away_score: number;
  duration_seconds: number;
  coins_rewarded: number;
  elo_delta: number;
  created_at: string;
}

export interface AdminOverview {
  total_users: number;
  total_clubs: number;
  total_matches: number;
  active_tournaments: number;
  total_cards: number;
  total_coins_circulation: number;
  total_gems_circulation: number;
  recent_matches: MatchRecord[];
}

export interface Tournament {
  id: number;
  name: string;
  tournament_type: string;
  entry_fee_coins: number;
  prize_gems: number;
  prize_coins: number;
  max_participants: number;
  status: string;
  participant_count: number;
  created_at: string;
}

export interface PlayerCard {
  id: number;
  name: string;
  nationality: string;
  position: string;
  rating: number;
  rarity: string;
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
  style: string;
  special_ability: string;
  price_coins: number;
  price_gems: number;
}

export interface TransactionRecord {
  id: number;
  user_id: number;
  currency: string;
  amount: number;
  balance_after: number;
  reason: string;
  reference_id: string;
  created_at: string;
}
