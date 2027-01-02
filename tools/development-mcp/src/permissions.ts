// In-memory Forge sessions require an explicit local server startup opt-in.
// No client argument can enable permissions or permit writes or deployment.
export type PermissionLevel = 0 | 1 | 2 | 3 | 4;
export const maximumPermission: PermissionLevel = process.env.VEYRA_MCP_ENABLE_FORGE === '1' ? 1 : 0;
export function requirePermission(level:PermissionLevel):void {
  if (!Number.isInteger(level) || level < 0 || level > maximumPermission) throw new Error('Permission denied: operation exceeds the server permission level');
}
