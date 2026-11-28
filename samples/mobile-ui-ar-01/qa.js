// Reproducible checks for this independent localization sample.
const fs = require("node:fs");
const path = require("node:path");
const cols = ["id","key","locale","control","maxChars","source","initial","final","comment","status","category","severity","placeholderRoles","proposedOptions"];
const controls = [
  [
    "missing positional",
    "%1$s",
    "الرصيد",
    "placeholders"
  ],
  [
    "changed type",
    "%d",
    "%s",
    "placeholders"
  ],
  [
    "float",
    "%.2f",
    "السعر",
    "placeholders"
  ],
  [
    "message format",
    "{0}",
    "إرسال",
    "placeholders"
  ],
  [
    "iOS token",
    "%@",
    "اتصال",
    "placeholders"
  ],
  [
    "literal percent",
    "100%%",
    "100",
    "placeholders"
  ],
  [
    "tag",
    "<b>Low</b>",
    "منخفض",
    "tags"
  ],
  [
    "line break",
    "A\\nB",
    "أ ب",
    "breaks"
  ],
  [
    "brand",
    "DemoCall",
    "ديموكول",
    "brand"
  ],
  [
    "untranslated",
    "Continue",
    "Continue",
    "untranslated"
  ],
  [
    "whitespace",
    "Continue",
    "متابعة ",
    "whitespace"
  ],
  [
    "punctuation",
    "Send?",
    "إرسال?",
    "punctuation"
  ],
  [
    "clean positional",
    "Balance %1$s",
    "الرصيد %1$s",
    null
  ],
  [
    "legitimate reorder",
    "Send %1$s to %2$s?",
    "إلى %2$s أرسل %1$s؟",
    null
  ],
  [
    "clean text",
    "Continue",
    "متابعة",
    null
  ]
];
function csv(rows){return [cols.join(","),...rows.map(r=>cols.map(k=>'"'+String(r[k]==null?"":typeof r[k]==="object"?JSON.stringify(r[k]):r[k]).replace(/"/g,'""')+'"').join(","))].join("\n")+"\n"}

function tokenList(s){return s.match(/%%|%(?:\d+\$)?[-#+ 0,(<]*\d*(?:\.\d+)?(?:[tT][a-zA-Z]|[a-zA-Z@])|\{\d+\}|\{\{[\w.-]+\}\}/g)||[]}

function check(s,t){
 const a=tokenList(s),b=tokenList(t),issues=[];
 if(JSON.stringify([...a].sort())!==JSON.stringify([...b].sort()))issues.push("placeholders");
 if(JSON.stringify(s.match(/<\/?[^>]+>/g)||[])!==JSON.stringify(t.match(/<\/?[^>]+>/g)||[]))issues.push("tags");
 if((s.match(/\\n|\n/g)||[]).join("|")!==(t.match(/\\n|\n/g)||[]).join("|"))issues.push("breaks");
 if((s.match(/DemoCall/g)||[]).length!==(t.match(/DemoCall/g)||[]).length)issues.push("brand");
 const stripped=t.replace(/<\/?[^>]+>/g,"").replace(/DemoCall/g,"").replace(/%%|%(?:\d+\$)?[-#+ 0,(<]*\d*(?:\.\d+)?(?:[tT][a-zA-Z]|[a-zA-Z@])|\{\d+\}|\{\{[\w.-]+\}\}|\\n/g,"");
 if(/[A-Za-z]/.test(stripped))issues.push("unexpectedLatin");
 if(s===t&&/[A-Za-z]/.test(s.replace(/DemoCall/g,"")))issues.push("untranslated");
 if(t!==t.trim()||/ {2,}/.test(t))issues.push("whitespace");
 if(/[\u0600-\u06ff]/.test(stripped)&&/[?,]/.test(stripped))issues.push("punctuation");
 return issues;
}

function orderDiagnostic(s,t){const a=tokenList(s).filter(v=>/^%\d+\$/.test(v)),b=tokenList(t).filter(v=>/^%\d+\$/.test(v));return a.length>1&&JSON.stringify(a)!==JSON.stringify(b)&&JSON.stringify([...a].sort())===JSON.stringify([...b].sort())}

function xmlEscape(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,'&quot;').replace(/'/g,"\\'")}

function resourceValue(s){return xmlEscape(s).replace(/&lt;b&gt;/g,"<b>").replace(/&lt;\/b&gt;/g,"</b>")}

function android(rows,lang){return '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'+rows.filter(r=>r.status!=="Question").map(r=>'  <string name="'+r.key+'">'+resourceValue(lang==="ar"?r.final:r.source)+'</string>').join("\n")+'\n</resources>\n'}

function audit(rows,glossary,files){
 const statuses={OK:0,Corrected:0,Question:0},categories={},before=[],after=[],errors=[],reorders=[],unresolved=[],ids=new Set(),resourceKeys=new Set();
 for(const r of rows){
 if(ids.has(r.id)||resourceKeys.has(r.key))errors.push("Duplicate ID or resource key: "+r.id);ids.add(r.id);resourceKeys.add(r.key);
 if(!Object.hasOwn(statuses,r.status)){errors.push("Invalid status: "+r.id);continue}statuses[r.status]++;categories[r.category]=(categories[r.category]||0)+1;
 const a=check(r.source,r.initial);if(a.length)before.push({id:r.id,issues:a});
 if(r.status==="Question"){unresolved.push(r.id);if(r.final!==null||!r.proposedOptions.length)errors.push("Question schema: "+r.id);continue}
 if(typeof r.final!=="string"||!r.final.trim()||!r.comment.trim()){errors.push("Missing target or comment: "+r.id);continue}
 if(r.status==="OK"&&r.initial!==r.final||r.status==="Corrected"&&r.initial===r.final)errors.push("Status/revision mismatch: "+r.id);
 const b=check(r.source,r.final);if(b.length)after.push({id:r.id,issues:b});
 if(orderDiagnostic(r.source,r.final))reorders.push({id:r.id,source:tokenList(r.source),target:tokenList(r.final)});
 if(r.maxChars!==null&&[...r.final].length>r.maxChars)errors.push("Character budget exceeded: "+r.id);
 for(const token of Object.keys(r.placeholderRoles))if(!tokenList(r.final).includes(token))errors.push("Role token missing: "+r.id);
 }
 const termFindings=[];
 for(const g of glossary)for(const id of g.ids){const r=rows.find(x=>x.id===id);if(!r){errors.push("Unknown term mapping: "+id);continue}if(g.status==="selected"&&(!r.final?.includes(g.ar)||g.doNotUse.some(x=>r.final.includes(x))))termFindings.push({term:g.id,id});}
 const testResults=controls.map(([name,s,t,rule])=>({name,pass:rule?check(s,t).includes(rule):check(s,t).length===0}));
 testResults.push({name:"positional reorder diagnostic",pass:orderDiagnostic("Send %1$s to %2$s?","إلى %2$s أرسل %1$s؟")});
 const shown=[...files.preview.matchAll(/data-string="(S\d+)"/g)].map(m=>m[1]),expected=rows.filter(r=>r.status!=="Question").map(r=>r.id);
 if(expected.some(id=>!shown.includes(id))||shown.some(id=>!expected.includes(id)))errors.push("Preview coverage mismatch");
 const html=files.preview.match(/<html\b[^>]*>/i)?.[0]||"";
 if(!/\blang=["']ar["']/i.test(html)||!/\bdir=["']rtl["']/i.test(html))errors.push("Missing RTL root");
 if(csv(rows)!==files.csv)errors.push("CSV mismatch");
 if(android(rows,"ar")!==files.ar||android(rows,"en")!==files.en)errors.push("Resource drift");
 return {schemaVersion:2,generatedBy:"qa.js",rows:rows.length,statuses,categories,before,after,errors,termFindings,reorders,unresolved,controls:testResults,previewCoverage:{expected:expected.length,shown:new Set(shown).size},scope:"Structural, mapped terminology, resource generation and preview ID coverage only. Linguistic sign-off, semantic placeholder roles, Android build, device rendering and accessibility are not verified."};
}
const read = p => fs.readFileSync(path.join(__dirname,p),"utf8");
const rows = JSON.parse(read("strings.json"));
const glossary = JSON.parse(read("glossary.json"));
const report = audit(rows,glossary,{preview:read("preview.html"),csv:read("strings.csv"),ar:read("res/values-ar/strings.xml"),en:read("res/values/strings.xml")});
console.log(JSON.stringify(report,null,2));
process.exitCode = report.after.length || report.errors.length || report.termFindings.length || report.controls.some(c=>!c.pass) ? 1 : 0;
