(function(root){'use strict';
const norm=s=>String(s??'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
const taxNames={unknown:'表記不明',included:'税込',excluded:'税抜'};
function dateValid(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s;}
function valid(r){return !!r&&typeof r.id==='string'&&r.id.length>0&&r.id.length<=100&&typeof r.name==='string'&&norm(r.name).length>0&&r.name.length<=100&&Number.isInteger(r.price)&&r.price>=0&&r.price<=10000000&&dateValid(r.date)&&typeof r.store==='string'&&r.store.length<=80&&Object.hasOwn(taxNames,r.tax)&&Number.isFinite(r.created);}
function sorted(records){return [...records].sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created);}
function recent(records,name){return sorted(records.filter(r=>norm(r.name)===norm(name))).slice(0,5);}
function groups(records,query=''){const m=new Map();for(const r of sorted(records)){const k=norm(r.name);if(!k.includes(norm(query)))continue;if(!m.has(k))m.set(k,{name:r.name,latest:r,count:0});m.get(k).count++;}return [...m.values()];}
function stats(rows,tax){const prices=rows.filter(r=>r.tax===tax&&tax!=='unknown').map(r=>r.price).sort((a,b)=>a-b);if(!prices.length)return null;const n=prices.length;return {n,median:n%2?prices[(n-1)/2]:(prices[n/2-1]+prices[n/2])/2,min:prices[0],max:prices[n-1]};}
function parseReceipt(raw){const lines=String(raw).normalize('NFKC').split(/\r?\n/);const candidates=[];for(let line of lines){line=line.trim();if(!line||/^(?:合計|小計|総合計|お預り|お預かり|お釣|釣銭|現金|クレジット|カード|ポイント|消費税|税額|内税|外税|対象|値引|割引|お買上|レシート|電話|TEL|登録番号|領収|支払|キャッシュ|税込|税抜|税率|袋代無料|\d{4}[\/年.-])/i.test(line))continue;const m=line.match(/^(.+?)(?:\s+|[¥￥])\s*[¥￥]?\s*(\d[\d,]{0,9})\s*円?\s*[*※軽]?$/);if(!m)continue;const name=m[1].trim().replace(/^[*※軽]\s*/,'');const price=Number(m[2].replace(/,/g,''));if(!/[\p{L}]/u.test(name)||name.length>100||!Number.isInteger(price)||price>10000000)continue;candidates.push({name,price});if(candidates.length>=100)break;}return candidates;}
const api={norm,taxNames,dateValid,valid,sorted,recent,groups,stats,parseReceipt};if(typeof module!=='undefined')module.exports=api;else root.PriceCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
