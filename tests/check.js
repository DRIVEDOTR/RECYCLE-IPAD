/* Run: node tests/check.js [path-to-acorn]. No browser or iPad emulation. */
var fs=require('fs'),vm=require('vm'),assert=require('assert');
var html=fs.readFileSync('ipad.html','utf8'),baseline=fs.readFileSync('tests/baseline.html','utf8');
var scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),function(m){return m[1];});
if(process.argv[2]){var acorn=require(process.argv[2]);scripts.forEach(function(s){acorn.parse(s,{ecmaVersion:5});});console.log('PASS: all delivered scripts parse as ES5');}
assert.strictEqual(html,fs.readFileSync('index.html','utf8'));
// Existing module implementations and weather configuration must be byte-identical.
var start="var modules=",end='read();update();setInterval(update,1000);';
var oldModules=baseline.slice(baseline.indexOf(start),baseline.indexOf(end));
var newModules=html.slice(html.indexOf(start),html.indexOf('/* LIVING_PHOTOGRAPHIC_COLLECTION */'));
assert.strictEqual(newModules,oldModules);
assert.strictEqual(html.match(/var clockThemes=([^\n]+)/)[1],baseline.match(/var clockThemes=([^\n]+)/)[1]);
console.log('PASS: 15 themes, weather and all non-clock modules unchanged');
var timers={},next=1,events={},draws=0,nodes={};
var context2d={createLinearGradient:function(){return{addColorStop:function(){}};},createRadialGradient:function(){return{addColorStop:function(){}};}};
['drawImage','setTransform','fillRect','clearRect','beginPath','arc','fill','moveTo','lineTo','closePath','quadraticCurveTo','stroke','strokeRect','save','restore','translate','rotate','fillText','rect','clip'].forEach(function(k){context2d[k]=function(){draws++;};});
function Node(){this.style={setProperty:function(k,v){this[k]=v;}};this.children=[];this.className='';this.attrs={};this.textContent='';}
Node.prototype.appendChild=function(n){this.children.push(n);return n;};Node.prototype.insertBefore=Node.prototype.appendChild;
Node.prototype.setAttribute=function(k,v){this.attrs[k]=v;};Node.prototype.querySelector=function(s){return this.parts&&this.parts[s]||null;};Node.prototype.querySelectorAll=function(){return [];};Node.prototype.getContext=function(){return context2d;};
Object.defineProperty(Node.prototype,'innerHTML',{set:function(s){this.markup=s;this.parts={};if(s.indexOf('livingTree')>=0){this.parts['.livingTree']=new Node();this.parts['.livingSleigh']=new Node();}if(s.indexOf('secondhand')>=0){this.parts['.secondhand']=new Node();this.parts['.minutehand']=new Node();this.parts['.hourhand']=new Node();}},get:function(){return this.markup||'';}});
var doc={body:new Node(),hidden:false,getElementById:function(id){return nodes[id]||(nodes[id]=new Node());},createElement:function(){return new Node();},addEventListener:function(k,fn){events[k]=fn;}};
var seeded={photos:['local-photo'],agenda:[{title:'Local note'}],musicFavorites:[{name:'Music',url:'https://music.apple.com/fr/album/example/123'}],garden:[{title:'Plant'}],clockTheme:'neon',weather:{saved:1},f1url:'https://example.com',unknownFutureKey:'keep'};
var images=[],autoLoad=true,reduce={matches:false};function TestImage(){this.width=1280;this.height=960;images.push(this);}Object.defineProperty(TestImage.prototype,'src',{set:function(v){this.url=v;if(autoLoad&&this.onload)this.onload();}});
var stored=JSON.stringify(seeded),ctx={Image:TestImage,document:doc,console:console,screen:{},navigator:{},location:{},setTimeout:function(fn){var id=next++;timers[id]=fn;return id;},clearTimeout:function(id){delete timers[id];},localStorage:{getItem:function(){return stored;},setItem:function(k,v){stored=v;}},Date:Date,Math:Math};
ctx.window={addEventListener:function(k,fn){events[k]=fn;},matchMedia:function(){return reduce;}};
var app=scripts[1];app=app.slice(0,app.indexOf(end))+"read();window.api={start:startStand,exit:exitStand,apply:livingApply,draw:livingDraw,settings:livingSettings,save:save,data:data,scenes:livingScenes,timer:function(){return livingTimer;},time:function(){return livingTime;}};})();";
vm.createContext(ctx);vm.runInContext(app,ctx);var api=ctx.window.api;
api.data.livingScene='aurora';api.save();Object.keys(seeded).forEach(function(k){assert.deepStrictEqual(JSON.parse(stored)[k],seeded[k]);});console.log('PASS: saving preferences preserves existing and unknown local data');
api.scenes.forEach(function(s){api.data.livingScene=s.id;['digital','analog'].forEach(function(face){api.data.livingFace=face;api.start('clock');assert(nodes.standby.className.indexOf('lc-'+s.id)>=0);assert.strictEqual(nodes.standby.className.indexOf(' analog')>=0,face==='analog');assert(api.timer()!==null);var before=draws;['soft','normal','intense'].forEach(function(level){api.data.livingIntensity=level;api.draw(8);api.draw(45);});assert(draws>before);api.exit();assert.strictEqual(doc.body.style.overflow,undefined);assert.strictEqual(api.timer(),null);assert.strictEqual(Object.keys(timers).length,0);});});
console.log('PASS: 14 compositions render with all 3 intensities; every exit cancels animation');
api.start('clock');doc.hidden=true;events.visibilitychange();assert.strictEqual(api.timer(),null);doc.hidden=false;events.visibilitychange();assert(api.timer()!==null);events.pagehide();assert.strictEqual(api.timer(),null);api.exit();events.pageshow();assert.strictEqual(api.timer(),null);
api.start('photos');assert.strictEqual(api.timer(),null);api.exit();reduce.matches=true;api.start('clock');assert.strictEqual(api.timer(),null);api.exit();reduce.matches=false;
api.data.livingEnabled=false;api.start('clock');assert.strictEqual(api.timer(),null);assert(!nodes.standby.className.includes(' living'));api.exit();console.log('PASS: hidden page, pagehide, photos and classic clock stop animation');
api.data.livingEnabled=true;autoLoad=false;api.data.livingScene='cozy';api.start('clock');assert.strictEqual(api.timer(),null);var first=images[images.length-1];api.data.livingScene='village';api.start('clock');var second=images[images.length-1];first.onload();assert.strictEqual(api.timer(),null);api.exit();second.onload();assert.strictEqual(api.timer(),null);console.log('PASS: stale image loads and completion after exit never restart animation');
api.start('clock');api.exit();var broken=images[images.length-1];broken.onerror();assert.strictEqual(api.timer(),null);
var gallery=new Node();api.settings(gallery);var labels=[];function visit(n){if(n.attrs&&n.attrs['data-scene'])labels.push(n.attrs['data-scene']);n.children.forEach(visit);}visit(gallery);assert.strictEqual(labels.length,7);labels.forEach(function(id){assert(fs.existsSync('assets/wallpapers/'+id+'-v081.jpg'));assert(fs.existsSync('assets/wallpapers/'+id+'-thumb-v081.jpg'));});console.log('PASS: seven scenes each have a full JPEG and photographic thumbnail');
console.log('Automated checks passed. Physical iPad performance is not tested.');
