'use strict';
// Where rooms are kept. Redis when its keys are set (needed on Vercel), otherwise memory.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const TTL = 6 * 3600;   // a room is forgotten 6 hours after its last move

async function redis(command) {
  const r = await fetch(URL_, {method:'POST', headers:{Authorization:`Bearer ${TOKEN}`}, body:JSON.stringify(command)});
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

// write only if nobody else changed the room since we read it
const SAVE = `local cur = redis.call('GET', KEYS[1])
if ARGV[1] == '0' then if cur then return 0 end
elseif not cur or cjson.decode(cur).v ~= tonumber(ARGV[1]) then return 0 end
redis.call('SET', KEYS[1], ARGV[2], 'EX', ARGV[3])
return 1`;

const memory = new Map();
const local = {
  async get(code) {
    const e = memory.get(code);
    return e && e.until > Date.now() ? JSON.parse(e.json) : null;
  },
  async save(code, room, oldV) {
    const cur = await this.get(code);
    if (oldV === 0 ? cur : !cur || cur.v !== oldV) return false;
    memory.set(code, {json:JSON.stringify(room), until:Date.now() + TTL * 1000});
    return true;
  },
};
const remote = {
  async get(code) {
    const s = await redis(['GET', 'room:' + code]);
    return s ? JSON.parse(s) : null;
  },
  async save(code, room, oldV) {
    return await redis(['EVAL', SAVE, '1', 'room:' + code, String(oldV), JSON.stringify(room), String(TTL)]) === 1;
  },
};
const missing = async () => { throw new Error('No database. Connect Upstash Redis to this Vercel project, then redeploy.'); };

module.exports = URL_ && TOKEN ? remote : process.env.VERCEL ? {get:missing, save:missing} : local;
