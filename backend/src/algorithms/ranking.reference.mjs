// Pure reference ranking functions. Query eligible candidates and build
// authenticated server-side signals in the existing database adapter first.
export const DEFAULT_WEIGHTS = Object.freeze({
  likes: .30, search: .25, watch: .15, category: .10,
  saveShare: .05, followed: .05, trending: .05, discovery: .05
});
export const DEFAULT_MIX = Object.freeze({ personalized: .70, trending: .20, discovery: .10 });
export const clamp = x => Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0;

export function validateWeights(values, defaults) {
  const keys = Object.keys(defaults);
  if (!values || Object.keys(values).length !== keys.length ||
      keys.some(k => !Number.isFinite(values[k]) || values[k] < 0 || values[k] > 1) ||
      Math.abs(keys.reduce((s,k)=>s+values[k],0)-1) > 1e-8)
    throw new Error('Weights must be nonnegative and sum to 1');
  return Object.fromEntries(keys.map(k=>[k,values[k]]));
}
export function decay(timestamp, now = Date.now(), halfLifeDays = 7) {
  if (!Number.isFinite(timestamp) || !Number.isFinite(now) ||
      !Number.isFinite(halfLifeDays) || halfLifeDays <= 0) return 0;
  return 2 ** (-Math.max(0,now-timestamp)/(halfLifeDays*86400000));
}
const normalize = value => String(value).trim().toLowerCase();
export function terms(reel) {
  return new Set([reel.category, ...(reel.tags ?? []), ...(reel.keywords ?? [])]
    .filter(Boolean).map(normalize));
}
// Search expansion comes from an admin-approved synonym/category dictionary.
export function affinity(reel, signals, now, halfLifeDays) {
  const tags = terms(reel);
  let total = 0, matched = 0;
  for (const s of signals ?? []) {
    const weight = clamp(s.strength ?? 1) * decay(s.timestamp,now,halfLifeDays);
    total += weight;
    const matches = (s.terms ?? []).some(t=>tags.has(normalize(t))) ||
      (!!s.creatorId && s.creatorId === reel.creatorId);
    if (matches) matched += weight;
  }
  // Small prior avoids one tiny stale signal being treated as perfect affinity.
  return clamp(matched / (total + .5));
}
export function features(reel, p, cfg = {}, now = Date.now()) {
  const half = cfg.halfLifeDays ?? 7;
  const get = key => affinity(reel,p[key],now,half);
  return {
    likes:get('likes'), search:get('search'), watch:get('watch'),
    category:get('category'), saveShare:get('saveShare'),
    followed: p.followedCreators?.has(reel.creatorId) ? 1 : 0,
    trending:clamp(reel.trending), discovery:clamp(reel.discovery)
  };
}
export function score(reel,p,cfg={},now=Date.now()) {
  const w = validateWeights(cfg.weights ?? DEFAULT_WEIGHTS, DEFAULT_WEIGHTS);
  const f = features(reel,p,cfg,now);
  const skip = affinity(reel,p.skips,now,cfg.halfLifeDays ?? 7);
  return clamp(Object.keys(w).reduce((s,k)=>s+w[k]*f[k],0)
    - clamp(cfg.skipPenalty ?? .2)*skip);
}
export function eligible(reel,p,mode) {
  return reel.status === 'PUBLISHED' && reel.assetStatus === 'READY' &&
    reel.kind === 'VIDEO' && reel.canView === true &&
    !p.blockedCreators?.has(reel.creatorId) &&
    !p.hiddenIds?.has(reel.id) && !p.reportedIds?.has(reel.id) &&
    !p.seenIds?.has(reel.id) &&
    (mode !== 'following' || p.followedCreators?.has(reel.creatorId));
}
// Candidate supply is bounded by DB queries. Page quota defaults to 7/2/1
// for 10 items. Callers persist seen IDs and quota/session state across pages.
export function generateFeed(candidates,p,cfg={},size=10,mode='for-you',now=Date.now()) {
  if (!Number.isInteger(size) || size < 1 || size > 100) throw Error('Invalid page size');
  if (!['for-you','following'].includes(mode)) throw Error('Invalid mode');
  const distinct = new Map(candidates.filter(r=>eligible(r,p,mode)).map(r=>[r.id,r]));
  const items = [...distinct.values()].map(r=>({...r,score: score(r,p,cfg,now)}));
  const order = (key) => [...items].sort((a,b)=>clamp(b[key])-clamp(a[key]) ||
    String(a.id).localeCompare(String(b.id)));
  const fresh = [...items].sort((a,b)=>(b.publishedAt??0)-(a.publishedAt??0) ||
    String(a.id).localeCompare(String(b.id)));
  if (mode==='following') return fresh.slice(0,size);
  const cold = !['likes','search','watch','category','saveShare'].some(k=>
    p[k]?.length) && !p.followedCreators?.size;
  const mix = validateWeights(cold || cfg.enabled===false
    ? {personalized:0,trending:.7,discovery:.3}
    : cfg.mix ?? DEFAULT_MIX, DEFAULT_MIX);
  const keys = Object.keys(mix);
  const quotas = Object.fromEntries(keys.map(k=>[k,Math.floor(size*mix[k])]));
  let remaining = size-keys.reduce((s,k)=>s+quotas[k],0);
  for (const k of [...keys].sort((a,b)=>(size*mix[b]-quotas[b])-(size*mix[a]-quotas[a])))
    if (remaining-- > 0) quotas[k]++;
  const pools={personalized:order('score'),trending:order('trending'),discovery:order('discovery')};
  const out=[], used=new Set();
  // Interleave quota slots, avoid adjacent creators when alternative exists.
  while(out.length < size) {
    const k = keys.filter(k=>quotas[k]>0).sort((a,b)=>quotas[b]-quotas[a])[0];
    if(!k) break;
    quotas[k]--;
    const allowed = pools[k].filter(r=>!used.has(r.id));
    const pick = allowed.find(r=>r.creatorId!==out.at(-1)?.creatorId &&
      r.category!==out.at(-1)?.category) ??
      allowed.find(r=>r.creatorId!==out.at(-1)?.creatorId) ?? allowed[0];
    if(!pick) continue;
    used.add(pick.id); out.push({...pick,reason:k});
  }
  return out;
}
