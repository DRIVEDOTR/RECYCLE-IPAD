from pathlib import Path
import json
p=Path('ipad.html'); s=Path('tests/baseline.html').read_text()
# Keep a reference copy for regression checks and reproducible integration.
# Baseline is retained unchanged for non-clock regression checks.
css=Path('scripts/living.css').read_text()+'\n'+Path('scripts/photos.css').read_text(); js=Path('scripts/living.js').read_text()+'\n'+Path('scripts/photos.js').read_text()
s=s.replace('</style></head>',css+'\n</style></head>')
s=s.replace('V0.7.2','V0.9.1 · Living Clocks').replace('15 styles · Minuteur','8 ambiances · Prêtes à vivre')
s=s.replace("function clockSettings(p){var b=box(p);", "function classicClockSettings(p){var b=box(p);")
s=s.replace("data.clockTheme=t.id;if(!save()){data.clockTheme=old;", "var oldLiving=data.livingEnabled;data.clockTheme=t.id;data.livingEnabled=false;if(!save()){data.clockTheme=old;data.livingEnabled=oldLiving;")
s=s.replace("btn(b,'Voir en plein écran',function(){startStand('clock');});}", "btn(b,'Voir en plein écran',function(){data.livingEnabled=false;startStand('clock');});}")
s=s.replace("function update(){", "function clockSettings(p){livingSettings(p);var b=box(p),host=add(b,'div',undefined,'livingClassicHost'),built=false;host.style.display='none';var t=btn(b,'Retrouver mes 15 styles classiques',function(){var open=host.style.display==='none';if(open&&!built){classicClockSettings(host);built=true;}host.style.display=open?'block':'none';t.setAttribute('aria-expanded',String(open));},'livingClassicToggle');t.setAttribute('aria-expanded','false');b.appendChild(host);}"+"\nfunction update(){")
s=s.replace("data.clockTheme=t.id;if(!save())", "data.clockTheme=t.id;if(!save())")
s=s.replace("if(standMode==='clock'&&getTheme().analog)setHands", "if(standMode==='clock'&&livingTheme().analog)(livingTheme().photo?livingHands:setHands)")
s=s.replace("$('standClock').textContent=t;", "$('standClock').textContent=t+(livingOn()&&val('livingSeconds',false)?':'+pad(d.getSeconds()):'');")
s=s.replace("var theme=getTheme();$('standby')", "var theme=livingTheme();$('standby')")
s=s.replace("standIndex=0;drawStand();", "standIndex=0;drawStand();livingApply();")
s=s.replace("function startStand(mode){standMode=mode;", "function startStand(mode){if(!standMode){livingOverflow=D.body.style.overflow;D.body.style.overflow='hidden';}standMode=mode;")
s=s.replace("function exitStand(){standMode='';", "function exitStand(){livingStop();D.body.style.overflow=livingOverflow;standMode='';")
# Replace the old 12-photo module while retaining all unrelated module code.
a=s.index("else if(key==='photo')"); b=s.index("else if(key==='weather')",a)
s=s[:a]+"else if(key==='photo'){photoModule(p);}"+"\n"+s[b:]
s=s.replace("if(standMode==='photos'&&d.getTime()-standTick>10000){standIndex++;drawStand();}", "")
s=s.replace("function drawStand(){", "function drawStand(){if(standMode==='photos'){photoStartStand();return;}")
s=s.replace("function startStand(mode){", "function startStand(mode){photoStopStand();")
s=s.replace("function exitStand(){livingStop();", "function exitStand(){livingStop();photoStopStand();")
s=s.replace("function stopSlide(){", "function stopSlide(){photoReleasePreview();")
s=s.replace("data={};try{localStorage.removeItem('legacy-home-v02');", "photoResetAll();data={};try{localStorage.removeItem('legacy-home-v02');")
s=s.replace("read();update();setInterval(update,1000);", '/* LIVING_PHOTOGRAPHIC_COLLECTION */\n'+js+'\nread();update();setInterval(update,1000);')
s=s.replace("root.style.color=s.fg;", "root.style.setProperty('color',s.fg,'important');")
s=s.replace('function dial(parent,theme,d){', 'function dial(parent,theme,d){if(theme.photo){livingDial(parent,theme,d);return;}')
p.write_text(s);Path('index.html').write_text(s)
