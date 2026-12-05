/* node maison/test-sync.js /path/to/fake-indexeddb */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const indexedDB = require(process.argv[2] || 'fake-indexeddb').indexedDB;
const hashes = 'abcd'.split('').map(s=>s.repeat(64));
let a, reads = [], bad, failDisk = false;
function snapshot(version, indices, title) {
    return {version:String(version).repeat(64), photos:indices.map(i=>({hash:hashes[i],bytes:4})),events:[{start:'20261205',end:'20261207',title}]};
}
const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));
async function start() {
    const db = await new Promise(resolve=>{
        const req=indexedDB.open('maison-test',1);
        req.onupgradeneeded=()=>{req.result.createObjectStore('images');req.result.createObjectStore('state');};
        req.onsuccess=()=>resolve(req.result);
    });
    const ctx = {Array, Date, Error, D:{hidden:false}, localStorage:{setItem(){}}, active:'',standMode:'',photoRows:[]};
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync('maison/client.js','utf8'),ctx);
    Object.assign(ctx,{maisonDB:db,maisonSecret:'test',maisonPair:{style:{}},maisonStatus:{}});
    ctx.maisonRequest=(path,bin,cb)=>setTimeout(()=>{
        if(bad===path || !a) return cb(Error('Mac absent'));
        if(!bin) return cb(null,structuredClone(a));
        reads.push(path);
        cb(null,new Uint8Array([0xff,0xd8,0xff,0xd9]).buffer);
    },0);
    ctx.maisonCopy = await new Promise(resolve=>ctx.maisonRead('state','active',(_,s)=>resolve(s)));
    const write=ctx.maisonWrite;
    ctx.maisonWrite=(...args)=>failDisk?args[3](new DOMException('quota','QuotaExceededError')):write(...args);
    return ctx;
}
async function sync(ctx) { ctx.maisonSync(); for(let n=0;ctx.maisonBusy && n<3000;n++)await sleep(2); assert.equal(ctx.maisonBusy,false); }
(async()=>{
    let ctx=await start();
    a=snapshot(1,[0,1],'Avant');await sync(ctx);assert.equal(ctx.maisonRows().length,2);
    a=null;ctx.maisonDB.close();ctx=await start();await sync(ctx);
    assert.equal(ctx.maisonEvents('2026-12-06')[0].title,'Avant');
    assert.equal(ctx.maisonEvents('2026-12-07').length,0);
    await new Promise(resolve=>ctx.maisonLocalPhoto(ctx.maisonRows()[1],(e,b)=>{assert.ifError(e);assert.equal(b.buffer.byteLength,4);resolve();}));
    a=snapshot(2,[1,2,3],'Après');bad='/sync/photo/'+hashes[3];reads=[];await sync(ctx);
    assert.equal(ctx.maisonCopy.version,'1'.repeat(64));assert(!reads.includes('/sync/photo/'+hashes[1]));
    bad=null;failDisk=true;await sync(ctx);assert.equal(ctx.maisonCopy.version,'1'.repeat(64));
    failDisk=false;reads=[];await sync(ctx);assert.deepEqual(reads,['/sync/photo/'+hashes[3]]);
    assert.equal(ctx.maisonEvents('2026-12-05')[0].title,'Après');assert.equal(ctx.maisonRows().length,3);
    await new Promise(resolve=>ctx.maisonRead('images',hashes[0],(e,r)=>{assert.ifError(e);assert.equal(r,undefined);resolve();}));
    a=snapshot(3,[],'Agenda seul');await sync(ctx);assert.equal(ctx.maisonRows().length,0);
    console.log('OK: cold offline reopen, day view, local JPEG, interrupted sync, quota, restart, delta and removals.');
    ctx.maisonDB.close();
})().catch(err=>{console.error(err);process.exitCode=1;});
