/* Living Clocks V0.8. ES5, Canvas 2D; SVG geometry adapted from the user's DOTR kit. */
var livingScenes=[
{id:'cozy',name:'Noël chaleureux',bg:'#1b1115',fg:'#ffe0aa',font:'Georgia,serif',label:'Au coin du feu',dial:'pocket'},
{id:'village',name:'Village de Noël',bg:'#101e38',fg:'#eaf4ff',font:'Baskerville,Georgia,serif',label:'Un village sous la neige',dial:'rail'},
{id:'fairy',name:'Noël féerique',bg:'#111630',fg:'#ffde88',font:'Georgia,serif',label:'La forêt des étoiles',dial:'night'},
{id:'elegant',name:'Noël élégant',bg:'#072c29',fg:'#eaca89',font:'Didot,Baskerville,Georgia,serif',label:'Émeraude & or',dial:'pocket'},
{id:'aurora',name:'Aurores boréales',bg:'#071a2c',fg:'#b7f9ec',font:'Helvetica Neue,Helvetica,sans-serif',label:'Sous le ciel du Nord',dial:'night'},
{id:'waves',name:'Ondulations modernes',bg:'#111a35',fg:'#dddfff',font:'Helvetica Neue,Helvetica,sans-serif',label:'Le temps en mouvement',dial:'rail'},
{id:'newyear',name:'Nouvel An 2027',bg:'#0a1429',fg:'#f9d689',font:'Didot,Georgia,serif',label:'Une nouvelle lumière',dial:'pocket'}];
function sceneById(id){for(var i=0;i<livingScenes.length;i++)if(livingScenes[i].id===id)return livingScenes[i];return livingScenes[0];}
function livingScene(){var id=val('livingScene','cozy');if(val('livingSeason',false)){var m=new Date().getMonth();id=m===11?'cozy':m===0?'newyear':m<3?'aurora':'waves';}return sceneById(id);}
function livingOn(){return standMode==='clock'&&val('livingEnabled',true);}
function livingTheme(){if(!livingOn()||val('livingFace','digital')==='legacy')return getTheme();var s=livingScene();return {id:s.dial,analog:val('livingFace','digital')==='analog',bg:s.bg,fg:s.fg};}
var livingTimer=null,livingTime=0,livingLast=0,livingCanvas=null,livingCtx=null,livingArt=null,livingShade=null,livingCaption=null,livingTree=null,livingSleigh=null,livingLeds=[],livingReduce=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
function livingStop(){if(livingTimer!==null){clearTimeout(livingTimer);livingTimer=null;}livingLast=0;}
function livingEnsure(){if(livingCanvas)return;var root=$('standby');livingCanvas=D.createElement('canvas');livingCanvas.id='livingCanvas';livingCanvas.width=1024;livingCanvas.height=768;livingCanvas.setAttribute('aria-hidden','true');root.insertBefore(livingCanvas,root.firstChild);livingCtx=livingCanvas.getContext('2d');livingArt=add(root,'div',undefined,'livingArt');livingArt.setAttribute('aria-hidden','true');livingArt.innerHTML=LIVING_KIT.defs+'<div class="livingTree">'+LIVING_KIT.tree+'</div><div class="livingSleigh">'+LIVING_KIT.sleigh+'</div>';livingTree=livingArt.querySelector('.livingTree');livingSleigh=livingArt.querySelector('.livingSleigh');livingLeds=livingTree.querySelectorAll('.nl-l');livingShade=add(root,'div',undefined,'livingShade');livingCaption=add(root,'div','','livingCaption');}
function livingApply(){livingStop();livingEnsure();var on=livingOn(),root=$('standby'),s=livingScene(),face=val('livingFace','digital'),i;
if(on){root.className+=' living lc-'+s.id+(face==='none'?' livingNoClock':'');if(face!=='legacy'){root.style.color=s.fg;$('standClock').style.color=s.fg;$('standClock').style.fontFamily=s.font;}else{root.style.color='';$('standClock').style.color='';$('standClock').style.fontFamily='';}}
else{root.style.color='';$('standClock').style.color='';$('standClock').style.fontFamily='';}
var visible=on?'block':'none';livingCanvas.style.display=visible;livingArt.style.display=visible;livingShade.style.display=visible;livingCaption.style.display=visible;livingCaption.textContent=s.label;livingShade.style.opacity=String(1-Math.max(20,Math.min(100,Number(val('livingBrightness',85))||85))/100);
livingTree.style.display=on&&(s.id==='cozy'||s.id==='fairy')?'block':'none';livingSleigh.style.display=on&&(s.id==='village'||s.id==='fairy')?'block':'none';
$('standDate').style.display=on&&!val('livingDate',true)?'none':'';$('standWeather').style.display=on&&!val('livingWeather',true)?'none':'';var second=$('standDial').querySelector('.secondhand');if(second)second.style.display=on&&!val('livingSeconds',false)?'none':'';
if(on){livingDraw(livingTime);livingStart();}}
function livingStart(){if(!livingOn()||D.hidden||livingTimer!==null||(livingReduce&&livingReduce.matches))return;livingLast=Date.now();livingTimer=setTimeout(livingFrame,66);}
function livingFrame(){livingTimer=null;if(!livingOn()||D.hidden)return;var now=Date.now(),dt=Math.min(.2,(now-livingLast)/1000);livingLast=now;livingTime+=dt;livingDraw(livingTime);livingTimer=setTimeout(livingFrame,val('livingIntensity','normal')==='soft'?100:66);}
function livingDraw(t){var c=livingCtx;if(!c)return;var s=livingScene(),id=s.id,intensity=val('livingIntensity','normal'),power=intensity==='soft'?.55:intensity==='intense'?1.5:1,i,x,y,a,g,n;
t*=power;
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}function dot(x,y,r,col,alpha){c.globalAlpha=alpha===undefined?1:alpha;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.globalAlpha=1;}
function path(points,col){c.fillStyle=col;c.beginPath();c.moveTo(points[0][0],points[0][1]);for(var j=1;j<points.length;j++)c.lineTo(points[j][0],points[j][1]);c.closePath();c.fill();}
function glow(x,y,r,col){var h=c.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,col);h.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=h;c.fillRect(x-r,y-r,r*2,r*2);}
c.clearRect(0,0,1024,768);g=c.createLinearGradient(0,0,0,768);g.addColorStop(0,s.bg);g.addColorStop(1,id==='cozy'?'#422626':id==='elegant'?'#0c4038':'#060e20');c.fillStyle=g;c.fillRect(0,0,1024,768);
if(id!=='cozy'&&id!=='elegant'&&id!=='waves'){for(i=0;i<65;i++)dot((i*137.51)%1024,(i*71.3)%490,i%4===0?1.7:.8,s.fg,.2+.6*(.5+.5*Math.sin(t*.5+i)));}
if(id==='cozy'){
rect(0,647,1024,121,'#25151a');for(i=0;i<8;i++)rect(0,647+i*20,1024,1,'#563032');
rect(72,88,242,325,'#6a4336');rect(84,100,218,301,'#111f35');for(i=0;i<28*power;i++)dot(89+(i*37.7+t*6)%207,105+(i*43.1+t*19)%290,1.8,'#d7e8f4',.7);rect(188,100,9,301,'#85513c');rect(84,240,218,8,'#85513c');
glow(785,538,260,'rgba(255,136,35,.18)');rect(655,379,300,260,'#603e37');for(i=0;i<5;i++){rect(655,400+i*47,300,2,'#432b2e');rect(700+(i%2)*60,380+i*47,2,47,'#432b2e');}rect(684,428,240,212,'#0e0c12');rect(636,363,337,22,'#946a4c');rect(638,637,331,21,'#8e6245');
for(i=0;i<8;i++){x=706+i*27;y=623;g=c.createLinearGradient(0,484,0,630);g.addColorStop(0,'rgba(255,142,38,0)');g.addColorStop(.4,'#e66d2a');g.addColorStop(1,'#ffcb71');c.fillStyle=g;c.beginPath();c.moveTo(x-15,y);c.quadraticCurveTo(x-34,567,x+Math.sin(t*3+i)*20,510+35*Math.sin(t*2+i));c.quadraticCurveTo(x+31,584,x+15,y);c.fill();}rect(706,623,192,9,'#432a22');
for(i=0;i<17;i++){x=642+i*20;y=377+Math.sin(i*.22)*13;dot(x,y,3,'#ffda88',.55+.45*Math.sin(t*2+i));}
}
if(id==='village'){
path([[0,560],[140,480],[265,540],[470,451],[697,534],[872,465],[1024,545],[1024,768],[0,768]],'#46576c');
for(i=0;i<9;i++){x=-30+i*131;y=566+(i%3)*31;rect(x,y,110,110,'#293849');path([[x-12,y],[x+55,y-68],[x+121,y]],'#dce8ed');rect(x+74,y-58,13,35,'#9b9190');for(n=0;n<4;n++){var wx=x+19+(n%2)*46,wy=y+28+Math.floor(n/2)*39;rect(wx,wy,19,25,'#ffc471');rect(wx+8,wy,2,25,'#775347');}for(n=0;n<4;n++)dot(x+80+Math.sin(t*.6+i+n)*10,y-73-n*15-(t*8%15),9+n*3,'#c7c9cd',.06*(4-n));}
path([[0,689],[190,665],[420,716],[780,671],[1024,694],[1024,768],[0,768]],'#cbdce7');
}
if(id==='fairy'){
for(i=0;i<14;i++){x=i*83-25;y=495+(i%3)*39;path([[x,y-260],[x-65,y],[x+65,y]],i%2?'#122e3c':'#183747');rect(x-5,y,10,110,'#1d303b');}glow(193,460,260,'rgba(80,167,134,.14)');path([[0,680],[300,646],[675,712],[1024,663],[1024,768],[0,768]],'#213f51');
for(i=0;i<35*power;i++)dot((i*103.7+Math.sin(t*.25+i)*24)%1024,80+(i*51.7-t*9+768)%625,1.6,s.fg,.3+.6*(.5+.5*Math.sin(t+i)));
}
if(id==='elegant'){
for(n=0;n<2;n++){c.save();if(n)c.translate(1024,768);if(n)c.rotate(Math.PI);for(i=0;i<13;i++){x=i*29;y=44+i*8;c.strokeStyle='#62917b';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(x+65,y+100);c.stroke();for(a=0;a<7;a++){c.beginPath();c.moveTo(x+a*4,y+a*7);c.lineTo(x+a*4+33,y+a*7-7);c.stroke();}}c.restore();}
for(i=0;i<8;i++){x=i<4?85+i*71:930-(i-4)*71;y=i<4?150+(i%3)*72:610-(i%3)*72;c.strokeStyle='#af9256';c.lineWidth=1;c.beginPath();c.moveTo(x,i<4?0:768);c.lineTo(x,y);c.stroke();g=c.createRadialGradient(x-9,y-12,1,x,y,32);g.addColorStop(0,'#ffebb1');g.addColorStop(.4,'#be934f');g.addColorStop(1,'#655034');c.fillStyle=g;c.beginPath();c.arc(x,y,30,0,Math.PI*2);c.fill();dot(x-10,y-12,4,'#fff2c3',.5+.3*Math.sin(t*.8+i));}c.strokeStyle='#9c824c';c.strokeRect(32,32,960,704);c.strokeRect(39,39,946,690);
}
if(id==='aurora'||id==='waves'){
for(n=0;n<6;n++){c.beginPath();c.moveTo(0,768);for(x=0;x<=1024;x+=16){y=(id==='aurora'?190:340)+n*31+Math.sin(x*.004+t*.13+n*.5)*85+Math.sin(x*.009-t*.19+n)*30;c.lineTo(x,y);}c.lineTo(1024,768);c.closePath();g=c.createLinearGradient(0,130,0,730);g.addColorStop(0,n%2?'rgba(130,92,214,0)':'rgba(59,221,179,0)');g.addColorStop(.4,n%2?'rgba(130,92,214,.13)':'rgba(59,221,179,.16)');g.addColorStop(1,'rgba(28,53,102,0)');c.fillStyle=g;c.fill();}
if(id==='aurora'){path([[0,592],[117,473],[202,562],[337,475],[464,588],[660,496],[823,587],[942,479],[1024,560],[1024,653],[0,653]],'#213849');path([[86,508],[117,473],[164,527],[123,510]],'#a7cdd5');rect(0,653,1024,115,'#0c2638');for(i=0;i<22;i++)rect(170+Math.sin(i+t*.12)*80,665+i*4,600-i*19,1,'rgba(108,210,195,.13)');}
}
if(id==='newyear'){
c.save();c.textAlign='center';c.font='bold 110px Georgia';c.fillStyle='#77552b';c.fillText('2027',517,676);c.fillStyle='#edc879';c.fillText('2027',512,669);c.font='16px Helvetica';c.fillStyle='#e3c895';c.fillText('B O N N E   A N N É E',512,705);c.restore();
for(n=0;n<Math.ceil(3*power);n++){var phase=(t*.22+n*.39)%1,ox=140+(n*251)%760,oy=120+(n*83)%270,r=phase*145;for(i=0;i<30;i++){a=i*Math.PI*2/30;dot(ox+Math.cos(a)*r,oy+Math.sin(a)*r+phase*phase*100,1.5,n%2?'#f8ce77':'#a9dce7',Math.max(0,1-phase));}}
}
if(id==='cozy'||id==='village'||id==='fairy'){c.save();if(id==='cozy'){c.beginPath();c.rect(84,100,218,301);c.clip();}else for(i=0;i<45*power;i++)dot((i*73.9+t*(5+i%4))%1040-8,(i*47.2+t*(11+i%8))%785-8,1+i%3*.45,'#e5f4ff',.55);c.restore();}
for(i=0;i<livingLeds.length;i++)livingLeds[i].setAttribute('opacity',String(.5+.5*(.5+.5*Math.sin(t*(power+1)+i))));
var pass=(t%75)/11;livingSleigh.style.left=(-40+pass*145)+'%';livingSleigh.style.top=(10+Math.sin(pass)*4)+'%';livingSleigh.style.display=(id==='village'||id==='fairy')&&pass<1.2?'block':'none';
}
function livingSettings(p){var b=box(p);add(b,'h2','Living Clocks · 7 décors vivants');msg(b,'Choisis une ambiance, puis son cadran assorti. Les animations fonctionnent uniquement dans l’horloge plein écran.');var status=report(b,'');
function persist(key,value){var old=data[key];data[key]=value;if(!save()){if(old===undefined)delete data[key];else data[key]=old;status.textContent='Impossible de mémoriser : stockage indisponible ou saturé.';return false;}status.textContent='Préférences enregistrées sur cet iPad.';return true;}
function select(label,key,choices,def){var lab=add(b,'label',label),sel=add(lab,'select');sel.setAttribute('aria-label',label);for(var i=0;i<choices.length;i++){var o=add(sel,'option',choices[i][1]);o.value=choices[i][0];}sel.value=val(key,def);sel.onchange=function(){var old=val(key,def);if(!persist(key,sel.value))sel.value=old;};return sel;}
function check(label,key,def){var lab=add(b,'label',undefined,'livingCheck'),input=add(lab,'input');input.type='checkbox';input.checked=val(key,def);add(lab,'span',label);input.onchange=function(){if(!persist(key,input.checked))input.checked=!input.checked;};}
check('Activer les décors Living Clocks','livingEnabled',true);var grid=add(b,'div',undefined,'livingGallery'),buttons=[];
for(var i=0;i<livingScenes.length;i++){(function(s){var button=btn(grid,'',function(){if(persist('livingScene',s.id)){for(var j=0;j<buttons.length;j++)buttons[j].className=livingScenes[j].id===s.id?'livingChoice selected':'livingChoice';}} ,'livingChoice'+(val('livingScene','cozy')===s.id?' selected':''));button.setAttribute('data-scene',s.id);var swatch=add(button,'span',undefined,'livingSwatch swatch-'+s.id);swatch.style.backgroundColor=s.bg;swatch.style.color=s.fg;add(swatch,'span',s.id==='newyear'?'2027':'10:08');add(button,'strong',s.name);buttons.push(button);})(livingScenes[i]);}
select('Cadran', 'livingFace',[['digital','Digital assorti'],['analog','Analogique assorti'],['legacy','Mon style parmi les 15 modèles'],['none','Décor seul']], 'digital');
select('Intensité des animations','livingIntensity',[['soft','Douce · économique'],['normal','Normale'],['intense','Intense']], 'normal');
var lab=add(b,'label','Luminosité du décor · '),out=add(lab,'span',val('livingBrightness',85)+' %'),range=add(lab,'input');range.type='range';range.min='20';range.max='100';range.step='5';range.value=val('livingBrightness',85);range.oninput=function(){out.textContent=range.value+' %';};range.onchange=function(){var old=val('livingBrightness',85);if(!persist('livingBrightness',Number(range.value)))range.value=old;out.textContent=range.value+' %';};
check('Afficher la date','livingDate',true);check('Afficher la météo','livingWeather',true);check('Afficher les secondes','livingSeconds',false);check('Changer automatiquement selon la saison','livingSeason',false);msg(b,'Mode saisonnier : Noël en décembre, Nouvel An en janvier, aurores en février et mars, ondulations le reste de l’année. Désactive-le pour choisir librement. La luminosité règle le décor, pas le rétroéclairage de l’iPad.');btn(b,'Ouvrir cette ambiance en plein écran',function(){startStand('clock');});}
D.addEventListener('visibilitychange',function(){if(D.hidden)livingStop();else livingStart();},false);window.addEventListener('pagehide',livingStop,false);window.addEventListener('pageshow',livingStart,false);
