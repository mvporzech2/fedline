/** Discord IDs with access to /admin. Add more with the ADMIN_IDS env variable (comma-separated). */
const BUILT_IN = ["1566098664013828279"];

export function adminIds(): string[] {
  const extra = (typeof process !== "undefined" ? process.env.ADMIN_IDS ?? "" : "").split(",").map((s) => s.trim());
  return [...new Set([...BUILT_IN, ...extra])].filter(Boolean);
}

export function isAdminId(id: string | null | undefined) {
  return !!id && adminIds().includes(id);
}
