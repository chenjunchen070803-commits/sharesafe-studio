const rules = [
  ['EMAIL', /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi],
  ['CN_ID', /(?<!\d)[1-9]\d{5}(?:18|19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dXx](?!\d)/g],
  ['PHONE', /(?<!\d)(?:\+?86[ -]?)?1[3-9]\d{9}(?!\d)/g],
  ['IP', /(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?![\d.])/g],
  ['SECRET', /\b(?:sk-[a-zA-Z0-9_-]{16,}|gh[pousr]_[a-zA-Z0-9]{20,}|AKIA[A-Z0-9]{16})\b/g]
];
/** UTF-16 offsets; longer/high-priority overlapping candidates win. */
export function detect(text, custom = []) {
  const hits=[];
  for (let priority=0; priority<rules.length; priority++) {
    const [type, regex] = rules[priority];
    for (const m of text.matchAll(new RegExp(regex))) {
      if (type === 'IP' && m[0].split('.').some(p=>Number(p)>255)) continue;
      hits.push({type,start:m.index,end:m.index+m[0].length,value:m[0],priority});
    }
  }
  for (const raw of custom) {
    const term=raw.trim(); if (!term) continue;
    for (let start=text.indexOf(term); start>=0; start=text.indexOf(term,start+term.length)) hits.push({type:'CUSTOM',start,end:start+term.length,value:term,priority:-1});
  }
  hits.sort((a,b)=>a.priority-b.priority || b.end-b.start-(a.end-a.start) || a.start-b.start);
  const chosen=[];
  for (const h of hits) if (!chosen.some(x=>h.start<x.end && h.end>x.start)) chosen.push(h);
  return chosen.sort((a,b)=>a.start-b.start).map((h,i)=>({...h,id:`hit-${i+1}`}));
}
export function redact(text, hits, mode='token') {
  if (!['token','mask'].includes(mode)) throw Error('未知脱敏模式');
  const mappings = new Map(), counts = {}; let out='', cursor=0;
  for (const h of [...hits].sort((a,b)=>a.start-b.start)) {
    if (!Number.isInteger(h.start) || !Number.isInteger(h.end) || h.start<cursor || h.end<=h.start || text.slice(h.start,h.end)!==h.value) throw Error('检测结果已过期，请重新扫描');
    const key=`${h.type}:${h.value}`;
    if (!mappings.has(key)) { counts[h.type]=(counts[h.type]||0)+1; mappings.set(key,`[${h.type}_${counts[h.type]}]`); }
    out += text.slice(cursor,h.start)+(mode==='mask'?'[REDACTED]':mappings.get(key)); cursor=h.end;
  }
  out+=text.slice(cursor);
  return {text:out, audit:{version:1,mode,replacements:hits.length,uniqueValues:mappings.size,byType:counts}};
}
