from pathlib import Path
import json
p=Path('ipad.html'); s=Path('tests/baseline.html').read_text()
# Keep a reference copy for regression checks and reproducible integration.
# Baseline is retained unchanged for non-clock regression checks.
css=Path('scripts/living.css').read_text()+'\n'+Path('scripts/photos.css').read_text()+'\n'+Path('scripts/extra.css').read_text(); js=Path('scripts/living.js').read_text()+'\n'+Path('scripts/photos.js').read_text()+'\n'+Path('scripts/extra.js').read_text()
s=s.replace('</style></head>',css+'\n</style></head>')
s=s.replace('V0.7.2','V0.9.2 · Living Clocks').replace('15 styles · Minuteur','8 ambiances · Prêtes à vivre')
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
s=s.replace("function exitStand(){livingStop();", "function exitStand(){var wasPhotos=standMode==='photos';livingStop();photoStopStand();")
s=s.replace("idleSince=Date.now();}function stopSlide(){", "idleSince=Date.now();if(wasPhotos)home();}function stopSlide(){")
s=s.replace("function stopSlide(){", "function stopSlide(){photoReleasePreview();")
s=s.replace("data={};try{localStorage.removeItem('legacy-home-v02');", "photoResetAll();data={};try{localStorage.removeItem('legacy-home-v02');")
# Weather: city cycle and local photographic condition backgrounds.
s=s.replace('daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code', 'daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,sunrise,sunset')
s=s.replace("function stopSlide(){photoReleasePreview();", "function stopSlide(){if(weatherCycleTimer!==null){clearInterval(weatherCycleTimer);weatherCycleTimer=null;}photoReleasePreview();")
s=s.replace("var b=box(p);var heading=add(b,'h2','Météo des trois villes');", "var b=box(p);var heading=add(b,'h2','Météo des trois villes');weatherCycleTimer=setInterval(function(){if(active!=='weather')return;cityIndex=(cityIndex+1)%weatherCities.length;data.weatherCity=weatherCities[cityIndex].id;save();var v=val(weatherCities[cityIndex].key,null);heading.textContent=weatherCities[cityIndex].name;render(v);setStatus(v,false);refreshTabs();},20000);")
s=s.replace("var c=v.current||{},lead=add(w,'div',undefined,'weatherlead');", "var c=v.current||{};w.className='weatherScene wx-'+weatherTheme(c.weather_code);var lead=add(w,'div',undefined,'weatherlead');")
s=s.replace("msg(lead,(local?'Heure locale : '+local+' · ':'')+'Données du '+shortStamp(v.saved)+' · estimation Open-Meteo');", "msg(lead,(local?'Heure locale : '+local+' · ':'')+'Données du '+shortStamp(v.saved)+' · estimation Open-Meteo');msg(lead,'Lever du soleil : '+weatherSun(v,'sunrise')+' · Coucher : '+weatherSun(v,'sunset'));")
s=s.replace("showWeatherHome();window.recycleStarted=true;", "showWeatherHome();weatherUpdateHome();setInterval(function(){weatherHomeIndex=(weatherHomeIndex+1)%weatherCities.length;weatherUpdateHome();},20000);window.recycleStarted=true;")
# A local ICS export permits large readable events on the selected day without exposing a calendar URL.
s=s.replace("var calendar=box(p);add(calendar,'h2','Choisir une date');", "var calendar=box(p);add(calendar,'h2','Choisir une date');var icsBox=box(p);add(icsBox,'h2','Événements iCloud exportés');msg(icsBox,'Choisis un fichier .ics exporté depuis ton calendrier. Il reste sur cet iPad ; importe-le de nouveau pour le mettre à jour.');var icsInput=add(icsBox,'input');icsInput.type='file';icsInput.accept='.ics,text/calendar';icsInput.setAttribute('aria-label','Importer un calendrier .ics');var icsStatus=report(icsBox,'');var icsDays=add(icsBox,'div',undefined,'agendaLargeEvents');icsInput.onchange=function(){if(!icsInput.files||!icsInput.files[0])return;var file=icsInput.files[0];if(file.size>3000000){icsStatus.textContent='Calendrier trop volumineux (3 Mo maximum).';return;}var reader=new FileReader();reader.onload=function(){var events=agendaIcsParse(reader.result),previous=data.agendaIcsEvents;data.agendaIcsEvents=events;if(!save()){data.agendaIcsEvents=previous;icsStatus.textContent='Espace insuffisant pour enregistrer le calendrier.';return;}icsStatus.textContent=events.length+' événements importés.';draw();};reader.onerror=function(){icsStatus.textContent='Lecture impossible.';};reader.readAsText(file);};")
s=s.replace("dayLabel.textContent='Date sélectionnée : '+dateFr(day);", "dayLabel.textContent='Date sélectionnée : '+dateFr(day);while(icsDays.firstChild)icsDays.removeChild(icsDays.firstChild);var listed=agendaIcsOnDay(val('agendaIcsEvents',[]),selected);if(!listed.length)msg(icsDays,'Aucun événement importé pour ce jour.');for(var e=0;e<listed.length;e++){var event=listed[e],card=add(icsDays,'div',undefined,'agendaLargeCard');add(card,'strong',event.title);var when=agendaIcsDate(event.start);msg(card,(when&&String(event.start).length>8?pad(when.getHours())+':'+pad(when.getMinutes()):'Toute la journée')+(event.place?' · '+event.place:''));}")
s=s.replace("read();update();setInterval(update,1000);", '/* LIVING_PHOTOGRAPHIC_COLLECTION */\n'+js+'\nread();update();setInterval(update,1000);')
s=s.replace("root.style.color=s.fg;", "root.style.setProperty('color',s.fg,'important');")
s=s.replace('function dial(parent,theme,d){', 'function dial(parent,theme,d){if(theme.photo){livingDial(parent,theme,d);return;}')
p.write_text(s);Path('index.html').write_text(s)
