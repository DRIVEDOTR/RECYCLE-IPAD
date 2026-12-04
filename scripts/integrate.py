from pathlib import Path
import json
p=Path('ipad.html'); s=Path('tests/baseline.html').read_text()
# Keep a reference copy for regression checks and reproducible integration.
# Baseline is retained unchanged for non-clock regression checks.
css=Path('scripts/living.css').read_text(); js=Path('scripts/living.js').read_text()
s=s.replace('</style></head>',css+'\n</style></head>')
s=s.replace('V0.7.2','V0.8.1 · Living Clocks').replace('15 styles · Minuteur','7 décors · 15 styles · Minuteur')
s=s.replace("function clockSettings(p){var b=box(p);", "function clockSettings(p){livingSettings(p);var b=box(p);")
s=s.replace("data.clockTheme=t.id;if(!save())", "data.clockTheme=t.id;if(!save())")
s=s.replace("if(standMode==='clock'&&getTheme().analog)setHands", "if(standMode==='clock'&&livingTheme().analog)setHands")
s=s.replace("$('standClock').textContent=t;", "$('standClock').textContent=t+(livingOn()&&val('livingSeconds',false)?':'+pad(d.getSeconds()):'');")
s=s.replace("var theme=getTheme();$('standby')", "var theme=livingTheme();$('standby')")
s=s.replace("standIndex=0;drawStand();", "standIndex=0;drawStand();livingApply();")
s=s.replace("function startStand(mode){standMode=mode;", "function startStand(mode){if(!standMode){livingOverflow=D.body.style.overflow;D.body.style.overflow='hidden';}standMode=mode;")
s=s.replace("function exitStand(){standMode='';", "function exitStand(){livingStop();D.body.style.overflow=livingOverflow;standMode='';")
s=s.replace("read();update();setInterval(update,1000);", '/* LIVING_PHOTOGRAPHIC_COLLECTION */\n'+js+'\nread();update();setInterval(update,1000);')
s=s.replace("root.style.color=s.fg;", "root.style.setProperty('color',s.fg,'important');")
s=s.replace('function dial(parent,theme,d){', 'function dial(parent,theme,d){if(theme.photo){livingDial(parent,theme,d);return;}')
p.write_text(s);Path('index.html').write_text(s)
