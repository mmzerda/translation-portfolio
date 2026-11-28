// Structural QA for the synthetic portfolio sample. Node.js, no dependencies.
const fs = require("node:fs");
const path = require("node:path");
function tokens(s){return {placeholders:(s.match(/%(?:\d+\$)?[sd]/g)||[]).sort(),tags:s.match(/<\/?[^>]+>/g)||[],breaks:(s.match(/\\n/g)||[]).length,brand:(s.match(/DemoCall/g)||[]).length}}
function check(source,target){const a=tokens(source),b=tokens(target);return Object.keys(a).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))}
function csv(rows){const keys=["id","context","source","initial","final","comment","status"];return [keys.join(","),...rows.map(r=>keys.map(k=>'"'+String(r[k]).replace(/"/g,'""')+'"').join(","))].join("\n")+"\n"}
function audit(rows){const statuses={OK:0,Corrected:0,Question:0};const before=[],after=[];const errors=[];const ids=new Set();for(const r of rows){if(ids.has(r.id))errors.push("duplicate "+r.id);ids.add(r.id);if(!(r.status in statuses))errors.push("unknown status "+r.id);else statuses[r.status]++;if(r.status==="OK"&&r.initial!==r.final)errors.push("changed OK "+r.id);if(r.status==="Corrected"&&r.initial===r.final)errors.push("unchanged correction "+r.id);if(!r.final.trim()||!r.comment.trim())errors.push("empty field "+r.id);const a=check(r.source,r.initial),b=check(r.source,r.final);if(a.length)before.push({id:r.id,issues:a});if(b.length)after.push({id:r.id,issues:b})}return {rows:rows.length,statuses,before,after,errors}}
const rows = JSON.parse(fs.readFileSync(path.join(__dirname,"strings.json"),"utf8"));
const report = audit(rows);
const controls = [["%1$s","%s","placeholders"],["<b>Text</b>","Text","tags"],["A\\nB","AB","breaks"],["DemoCall","ديموكول","brand"]].map(([s,t,k])=>({rule:k,passed:check(s,t).includes(k)}));
if (fs.readFileSync(path.join(__dirname,"strings.csv"),"utf8") !== csv(rows)) report.errors.push("CSV differs from source JSON");
const preview = fs.readFileSync(path.join(__dirname,"preview.html"),"utf8");
const shown = [...preview.matchAll(/data-string="(S\d+)"/g)].map(m => m[1]);
const expected = rows.filter(r => r.status !== "Question").map(r => r.id);
if (expected.some(id => !shown.includes(id)) || shown.some(id => !expected.includes(id))) report.errors.push("Preview coverage mismatch");
if (!preview.includes('lang="ar" dir="rtl"')) report.errors.push("Missing Arabic RTL document direction");
console.log(JSON.stringify({...report,negativeControls:controls,previewCoverage:{expected:expected.length,shown:new Set(shown).size}},null,2));
process.exitCode = report.after.length || report.errors.length || controls.some(c=>!c.passed) ? 1 : 0;
