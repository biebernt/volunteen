export type Category = {
  id: number;
  slug: string;
  name: string;
  icon: string;
  accent: string;
  description: string;
};

export type Partner = {
  id: number;
  name: string;
  slug: string;
  description: string;
  logo_url: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  website: string | null;
  location: string | null;
  status: "active" | "pending" | "paused";
  created_at: string;
  quest_count?: number;
};

export type Quest = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  description: string;
  objectives: string;
  activities: string;
  requirements: string;
  bring: string;
  safety: string | null;
  category_id: number;
  partner_id: number | null;
  location: string;
  address: string | null;
  starts_at: string;
  ends_at: string;
  capacity: number;
  difficulty: "easy" | "medium" | "hard";
  type: "field" | "workshop" | "remote" | "event";
  hours: number;
  status: "draft" | "published" | "archived";
  cover_url: string | null;
  cover_accent: string;
  approval_required: number;
  min_age: number;
  created_by: number | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  /* joined */
  category_name: string;
  category_icon: string;
  category_slug: string;
  category_accent: string;
  partner_name: string | null;
  partner_slug: string | null;
  taken: number;
  pending_count: number;
};

export type Registration = {
  id: number;
  quest_id: number;
  user_id: number;
  status:
    | "pending"
    | "approved"
    | "waitlisted"
    | "rejected"
    | "cancelled"
    | "completed";
  attended: number;
  completed: number;
  hours_awarded: number;
  note: string | null;
  guardian_consent: number;
  created_at: string;
  updated_at: string;
  quest_title: string;
  quest_slug: string;
  starts_at: string;
  ends_at: string;
  difficulty: string;
  category_name: string;
  category_icon: string;
  partner_name: string | null;
  quest_hours: number;
  location: string;
};

export type Achievement = {
  id: number;
  slug: string;
  name: string;
  description: string;
  icon: string;
  tier: "bronze" | "silver" | "gold" | "legend";
  criteria_type: string;
  criteria_value: number;
  criteria_extra: string | null;
  earned_at?: string | null;
};

export type MemberRow = {
  id: number;
  name: string;
  username: string;
  email: string;
  status: string;
  role: string;
  location: string | null;
  birth_date: string | null;
  guardian_consent: number;
  created_at: string;
  last_login_at: string | null;
  completed: number;
  hours: number;
  upcoming: number;
};

export type MemberProfile = MemberRow & {
  bio: string | null;
  interests: string | null;
  categories: string | null;
  avatar_url: string | null;
  guardian_name: string | null;
  guardian_email: string | null;
};

export type ActivityRow = {
  id: number;
  user_id: number | null;
  type: string;
  message: string;
  created_at: string;
  member_name?: string | null;
  member_username?: string | null;
};
