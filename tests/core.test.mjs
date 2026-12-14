import test from 'node:test';import assert from 'node:assert/strict';import {parseCsv,importLeads,draft,match,exportCsv,linkedinUrl,defaultProfile,gmailUrl} from '../public/js/core.js';
const sample='Name,Company,Role,Relevance,URL,Priority\r\n"Alex, Jr",Example,Engineering Manager,"TypeScript, RAG",https://www.linkedin.com/in/example,A';
test('quoted and multiline CSV',()=>assert.deepEqual(parseCsv('a,b\r\n"x,y","z\nq"'),[['a','b'],['x,y','z\nq']]));
test('import and deduplication',()=>{const r=importLeads(sample);assert.equal(r.added,1);assert.equal(importLeads(sample,r.leads).duplicates,1);assert.equal(importLeads('Name,Company\nA,').skipped,1);});
test('profile URL allowlist',()=>{assert.equal(linkedinUrl('javascript:alert(1)'),'');assert.equal(linkedinUrl('https://linkedin.com.evil.org/in/a'),'');assert.ok(linkedinUrl('https://www.linkedin.com/in/example'));});
test('match is keyword overlap',()=>{const l=importLeads(sample).leads[0];assert.equal(match(l,{...defaultProfile,skills:'TypeScript, RAG, Python'}).score,67);});
test('draft lengths and honest wording',()=>{const l=importLeads(sample).leads[0];const s=draft(l,{...defaultProfile,employer:'Example Corp'},'connection');assert.ok(s.length<=200);assert.ok(s.includes('openings'));assert.ok(!s.includes('you are hiring'));});
test('export and re-import status and notes',()=>{const l=importLeads(sample).leads[0];l.stage='Connected';l.notes='=SUM(1,2)';const csv=exportCsv([l]);assert.ok(csv.includes("'=SUM"));assert.equal(importLeads(csv).leads[0].stage,'Connected');});
test('Gmail draft URL',()=>{const u=new URL(gmailUrl('name@example.com','Hello','Hi & bye'));assert.equal(u.searchParams.get('body'),'Hi & bye');assert.equal(u.searchParams.get('to'),'name@example.com');});
