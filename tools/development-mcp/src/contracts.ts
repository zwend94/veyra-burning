import { z } from 'zod';
const placement=z.object({x:z.number().finite().min(-100000).max(100000),y:z.number().finite().min(-100000).max(100000),z:z.number().finite().min(-100000).max(100000),yaw:z.number().finite().min(-7).max(7).default(0)}).strict();
export const npcRequest=z.object({id:z.string().regex(/^[a-z][a-z0-9-]{0,39}$/),name:z.string().min(1).max(80),kind:z.enum(['military','civilian','named']),seed:z.number().int().min(0).max(4294967295),occupation:z.string().min(1).max(80),faction:z.string().max(80).default(''),location:z.string().min(1).max(80),assetId:z.string().regex(/^[a-z0-9-]+$/).optional(),biography:z.string().max(500).default(''),placement:placement.default({x:0,y:0,z:0,yaw:0})}).strict();
export const npcDefinition=z.object({version:z.literal(1),request:npcRequest,asset:z.object({id:z.string(),path:z.string(),creator:z.string(),license:z.string(),sha256:z.string()}).strict(),integration:z.object({mode:z.literal('proposal'),target:z.string(),instructions:z.string(),station:z.object({name:z.string(),job:z.string(),seed:z.number().int(),x:z.number(),y:z.number(),z:z.number(),yaw:z.number()}).strict().optional()}).strict(),preview:z.object({viewer:z.enum(['tools/development-mcp/preview.html','asset-showroom.html']),assetId:z.string()}).strict()}).strict();
export const resultSchema={ok:z.boolean(),data:z.record(z.unknown()),warnings:z.array(z.string())};

const contentId = '[a-z][a-z0-9]*(?:-[a-z0-9]+)*';
const contentRef = z.string().max(100).regex(new RegExp(`^[a-z]+:${contentId}$`));
const objective = z.string().trim().min(1).max(240);
export const missionDraftRequest = z.object({
  id: z.string().max(74).regex(new RegExp(`^${contentId}$`)),
  name: z.string().trim().min(1).max(120),
  parent: z.string().max(89).regex(new RegExp(`^(campaign|act|chapter):${contentId}$`)),
  requires: z.array(contentRef).max(20).default([]),
  objectives: z.array(objective).min(1).max(8),
}).strict();
