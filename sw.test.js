'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const scope = 'https://example.github.io/itsumo-price/';
const handlers = {}, entries = new Map(), stores = new Map();
let claimed = false;
const cache = {addAll: async requests => { for (const r of requests) { assert.equal(r.cache, 'reload'); entries.set(r.url, `cached:${r.url}`); } }, match: async url => entries.get(url)};
const caches = {open: async key => {stores.set(key,cache);return cache;}, keys:async()=>[...stores.keys()],delete:async key=>stores.delete(key)};
const self = {registration:{scope},location:{origin:new URL(scope).origin},clients:{claim:async()=>{claimed=true;}},addEventListener:(name,fn)=>handlers[name]=fn};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self,caches,URL,Request,fetch:async()=>{throw Error('offline');}});
const lifecycle = async name => {let result;handlers[name]({waitUntil:p=>result=p});await result;};
const get = (url, mode='cors',method='GET') => {let result;handlers.fetch({request:{url,mode,method},respondWith:p=>result=p});return result;};
(async()=>{
 await lifecycle('install');assert.equal(entries.size,9);for(const u of entries.keys())assert(fs.existsSync(new URL(u).pathname.split('/').pop()));
 stores.set('itsumo-price:'+scope+':v1',{});stores.set('other-app',{});await lifecycle('activate');assert(claimed);assert(!stores.has('itsumo-price:'+scope+':v1'));assert(stores.has('other-app'));
 assert.equal(await get(scope,'navigate'),'cached:'+scope+'index.html');assert.equal(await get(scope+'index.html?source=icon','navigate'),'cached:'+scope+'index.html');assert.equal(await get(scope+'app.js'),'cached:'+scope+'app.js');assert.equal(get(scope+'unknown.html','navigate'),undefined);assert.equal(get('https://cdn.jsdelivr.net/example.js'),undefined);assert.equal(get(scope+'app.js','cors','POST'),undefined);
 const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');for(const icon of manifest.icons)assert(fs.existsSync(icon.src));console.log('PWA service worker and manifest mock tests passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
