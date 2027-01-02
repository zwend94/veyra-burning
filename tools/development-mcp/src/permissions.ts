// This release exposes only read-only operations. Higher levels cannot be
// enabled through environment variables or client arguments.
export type PermissionLevel = 0 | 1 | 2 | 3 | 4;
export const maximumPermission: PermissionLevel = 0;
export function requirePermission(level:PermissionLevel):void {
  if (!Number.isInteger(level) || level < 0 || level > maximumPermission) throw new Error('Permission denied: this server supports L0 read-only operations only');
}
