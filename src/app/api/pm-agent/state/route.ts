import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { requireActor } from '@/lib/session';
import { checkOrigin, respondError, WorkspaceError } from '@/lib/store';

// Per-user record of what the Product Research AI Agent made for this member:
// the thread (picked problem, picked approach, created answer), the generated solutions and any edits.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'private, no-store' };
const globals = globalThis as typeof globalThis & { pmAgentStateDb?: DatabaseSync };

function db() {
  if (globals.pmAgentStateDb) return globals.pmAgentStateDb;
  const workspaceFile = resolve(process.env.INTEL_DB || 'data/workspace.sqlite');
  const file = resolve(dirname(workspaceFile), 'pm-agent-state.sqlite');
  mkdirSync(dirname(file), { recursive: true });
  const connection = new DatabaseSync(file);
  connection.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS pm_agent_state (member TEXT PRIMARY KEY, value TEXT NOT NULL, updated TEXT NOT NULL);`);
  globals.pmAgentStateDb = connection;
  return connection;
}

const isRecord = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const cardKinds = ['problems', 'approaches', 'result', 'chat'];
const overrideKey = /^(en|ko):[a-z0-9-]{1,60}$/;
const MAX_STATE = 320000;
const bad = () => new WorkspaceError('invalidInput', 400);

function cleanState(input: unknown) {
  const body = isRecord(input) && isRecord(input.state) ? input.state : input;
  if (!isRecord(body) || body.v !== 1) throw bad();
  if (!Array.isArray(body.turns) || body.turns.length === 0 || body.turns.length > 80) throw bad();
  for (const turn of body.turns) {
    if (!isRecord(turn) || typeof turn.id !== 'string' || !turn.id || turn.id.length > 40 || !isRecord(turn.card)) throw bad();
    if (typeof turn.card.kind !== 'string' || !cardKinds.includes(turn.card.kind)) throw bad();
  }
  if (!Array.isArray(body.unlocked) || body.unlocked.length > 40 || body.unlocked.some((id) => typeof id !== 'string' || id.length > 60)) throw bad();
  if (!isRecord(body.overrides) || Object.keys(body.overrides).length > 40) throw bad();
  const overrides: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body.overrides)) {
    if (!overrideKey.test(key) || !isRecord(value) || typeof value.id !== 'string') throw bad();
    overrides[key] = value;
  }
  if (typeof body.selectedId !== 'string' || body.selectedId.length > 60) throw bad();
  const blueprintTab = body.blueprintTab === 'flow' || body.blueprintTab === 'brief' ? body.blueprintTab : 'work';
  const text = JSON.stringify({ v: 1, turns: body.turns, unlocked: body.unlocked, overrides, selectedId: body.selectedId, blueprintTab });
  if (text.length > MAX_STATE) throw new WorkspaceError('invalidInput', 413);
  return text;
}

export async function GET() {
  try {
    const actor = await requireActor();
    const row = db().prepare('SELECT value FROM pm_agent_state WHERE member=?').get(actor.id) as { value: string } | undefined;
    let state: unknown = null;
    if (row) { try { state = JSON.parse(row.value); } catch { state = null; } }
    return Response.json({ state }, { headers });
  } catch (error) { return respondError(error); }
}

export async function POST(request: Request) {
  try {
    checkOrigin(request);
    const actor = await requireActor();
    if (!['Owner', 'Editor', 'Reviewer'].includes(actor.role)) throw new WorkspaceError('forbidden', 403);
    const body = await request.json().catch(() => null);
    const text = cleanState(body);
    db().prepare(`INSERT INTO pm_agent_state (member, value, updated) VALUES (?, ?, ?)
 ON CONFLICT(member) DO UPDATE SET value=excluded.value, updated=excluded.updated`).run(actor.id, text, new Date().toISOString());
    return Response.json({ ok: true }, { headers });
  } catch (error) { return respondError(error); }
}
