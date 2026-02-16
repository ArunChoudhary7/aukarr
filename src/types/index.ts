// ============================================================
// SHARED TYPE DEFINITIONS — AUConnect
// ============================================================

export type UserRole = "user" | "admin" | "developer" | "moderator";

export interface ThemeConfig {
  background: string;
  [key: string]: unknown;
}

export interface Profile {
  user_id: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
  cover_url: string | null;
  bio: string | null;
  website: string | null;
  department: string | null;
  is_private: boolean;
  is_verified: boolean;
  verification_status: "none" | "pending" | "verified";
  verified_title: string | null;
  verification_expiry: string | null;
  verification_date: string | null;
  total_aura: number;
  show_activity: boolean;
  theme_config: ThemeConfig | null;
  role: UserRole;
  created_at: string;
}

export interface NotificationSettings {
  likes: boolean;
  comments: boolean;
  follows: boolean;
  messages: boolean;
  story_replies: boolean;
}

export interface SettingsContextType {
  settings: NotificationSettings;
  updateSetting: (key: keyof NotificationSettings, value: boolean) => Promise<void>;
}

export interface Post {
  id: string;
  user_id: string;
  content: string | null;
  images: string[] | null;
  video_url: string | null;
  hashtags: string[];
  expires_at: string | null;
  is_stealth: boolean;
  created_at: string;
  profiles?: Profile;
  aura_count?: number;
  comment_count?: number;
  has_aura?: boolean;
}

export interface Conversation {
  id: string;
  participant_1: string;
  participant_2: string;
  last_message: string;
  last_message_at: string;
}

export interface ConversationWithUser extends Conversation {
  unread_count: number;
  other_user: Pick<Profile, "user_id" | "username" | "full_name" | "avatar_url">;
}

export interface BlockedUser {
  id: string;
  blocked_id: string;
  created_at: string;
  profile: Pick<Profile, "user_id" | "username" | "full_name" | "avatar_url"> | null;
}

export type FollowStatus = "none" | "following" | "requested";

/**
 * Checks if a profile has admin or developer privileges.
 * Use this instead of hardcoding username checks like `=== 'arun'`.
 */
export function isAdminOrDeveloper(profile: Profile | null | undefined): boolean {
  if (!profile) return false;
  return profile.role === "admin" || profile.role === "developer";
}
