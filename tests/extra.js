const fs=require('fs'),vm=require('vm'),assert=require('assert');
const ctx={Date,Number,String,Math,dateISO:d=>[d.getFullYear(),('0'+(d.getMonth()+1)).slice(-2),('0'+d.getDate()).slice(-2)].join('-')};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('scripts/extra.js','utf8'),ctx);
assert.equal(ctx.weatherTheme(0),'sunny');assert.equal(ctx.weatherTheme(2),'partly');assert.equal(ctx.weatherTheme(45),'fog');assert.equal(ctx.weatherTheme(61),'rain');assert.equal(ctx.weatherTheme(65),'heavy-rain');assert.equal(ctx.weatherTheme(95),'storm');assert.equal(ctx.weatherTheme(71),'snow');assert.equal(ctx.weatherTheme(75),'heavy-snow');
const forecast={daily:{sunrise:['2026-12-04T07:59'],sunset:['2026-12-04T16:51']}};assert.equal(ctx.weatherSun(forecast,'sunrise'),'07:59');assert.equal(ctx.weatherSun(forecast,'sunset'),'16:51');assert.equal(ctx.weatherSun({daily:{}},'sunrise'),'--:--');
const ics='BEGIN:VCALENDAR\nBEGIN:VEVENT\nSUMMARY:Rendez-vous médical\nDTSTART;TZID=Europe/Paris:20261204T090000\nLOCATION:Annecy\nEND:VEVENT\nBEGIN:VEVENT\nSUMMARY:Dîner familial\nDTSTART;VALUE=DATE:20261205\nEND:VEVENT\nEND:VCALENDAR';
const events=ctx.agendaIcsParse(ics);assert.equal(events.length,2);assert.equal(ctx.agendaIcsOnDay(events,'2026-12-04')[0].title,'Rendez-vous médical');assert.equal(ctx.agendaIcsOnDay(events,'2026-12-05')[0].title,'Dîner familial');assert.equal(ctx.agendaIcsOnDay(events,'2026-12-06').length,0);
console.log('PASS: eight weather conditions, sunrise and sunset, ICS import and day matching');
