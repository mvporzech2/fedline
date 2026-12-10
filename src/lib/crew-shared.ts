/** Crew (ekipa) types and validation shared by the server and the panel. */

export const CREW_LIMITS = {
  slugMin: 2,
  slugMax: 16,
  nameMin: 2,
  nameMax: 32,
  description: 300,
  title: 24,
  members: 50,
  invites: 25,
} as const;

export const CREW_SLUG_RE = /^[a-z0-9_-]{2,16}$/;
export const CREW_TAG_RE = /^[A-Z0-9]{2,5}$/;
export const CREW_COLORS = ["#ff2340", "#ff7a1a", "#f5b942", "#3ee6a8", "#2bb8ff", "#7c6bff", "#ff4fb8", "#e8e4e3"];

export type CrewRole = "owner" | "officer" | "member";

/** Small crew info shown next to a member's name on their page. */
export type CrewBadge = {
  slug: string;
  name: string;
  tag: string;
  color: string;
  logoUrl: string | null;
};

/** Crew section at the bottom of a member's page. */
export type CrewCard = CrewBadge & {
  description?: string;
  memberCount?: number;
  members?: { name: string; avatar: string; slug?: string | null; role?: CrewRole }[];
  bannerUrl?: string | null;
  discordInvite?: string;
};

export type CrewPublic = CrewBadge & {
  id: number;
  description: string;
  bannerUrl: string | null;
  discordInvite: string;
  createdAt: string;
  memberCount: number;
};

export type CrewMemberView = {
  userId: string;
  name: string;
  avatar: string;
  slug: string | null;
  role: CrewRole;
  title: string;
  joinedAt: string;
};

export type CrewInviteView = {
  crew: CrewBadge & { memberCount: number };
  crewId: number;
  invitedBy: string;
  createdAt: string;
};

export type SentInviteView = {
  userId: string;
  name: string;
  avatar: string;
  slug: string | null;
  createdAt: string;
};

export type CrewPanelState = {
  crew: (CrewPublic & { inviteCode: string | null }) | null;
  myRole: CrewRole | null;
  members: CrewMemberView[];
  sentInvites: SentInviteView[];
  myInvites: CrewInviteView[];
};

export const EMPTY_CREW_STATE: CrewPanelState = { crew: null, myRole: null, members: [], sentInvites: [], myInvites: [] };

export const RESERVED_CREW_SLUGS = new Set(["new", "nowa", "admin", "api", "panel", "fedline", "staff", "support", "help"]);

export function normalizeCrewSlug(s: string) {
  return s.trim().toLowerCase();
}

export function crewSlugProblem(s: string): "empty" | "invalid" | "reserved" | null {
  if (!s) return "empty";
  if (!CREW_SLUG_RE.test(s) || /^[-_]|[-_]$/.test(s)) return "invalid";
  if (RESERVED_CREW_SLUGS.has(s)) return "reserved";
  return null;
}

export function normalizeTag(s: string) {
  return s.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 5);
}

export const ROLE_ORDER: Record<CrewRole, number> = { owner: 0, officer: 1, member: 2 };

export const canManage = (r: CrewRole | null) => r === "owner" || r === "officer";
