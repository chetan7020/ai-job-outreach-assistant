export const stages = ['Not contacted','Request sent','Connected','Message sent','Replied','Interview','Closed'] as const;
export type Stage = typeof stages[number];
export interface Lead { id:string; name:string; company:string; role:string; relevance:string; evidence:string; url:string; source:string; priority:string; email:string; stage:Stage; notes:string; followUp:string; }
export interface Profile { name:string; employer:string; experience:string; skills:string; target:string; summary:string; }
export const defaultProfile:Profile = {name:'',employer:'',experience:'',skills:'TypeScript, Node.js, LangGraph, MCP, RAG, agent orchestration, evaluation, observability',target:'AI Engineer',summary:''};
export function parseCsv(text:string):string[][] {
  const rows:string[][]=[]; let row:string[]=[], field='', quoted=false;
  text=text.replace(/^\uFEFF/,'');
  for(let i=0;i<text.length;i++) { const c=text[i]; if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else quoted=false;}else field+=c;}else if(c==='"'&&field===''){quoted=true;}else if(c===','){row.push(field);field='';}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(Boolean))rows.push(row);row=[];field='';}else field+=c; }
  if(quoted)throw new Error('CSV contains an unclosed quoted field.'); row.push(field);if(row.some(Boolean))rows.push(row);return rows;
}
const clean=(v:string|undefined)=> (v??'').trim();
export function linkedinUrl(value:string):string { try { const u=new URL(value); return u.protocol==='https:' && (u.hostname==='linkedin.com'||u.hostname.endsWith('.linkedin.com')) && (/^\/in\/[^/]+/.test(u.pathname)||u.pathname.startsWith('/search/results/people')) ? u.href:''; }catch{return '';} }
export function keyOf(l:Lead):string { const u=linkedinUrl(l.url); if(u&&new URL(u).pathname.startsWith('/in/'))return new URL(u).pathname.replace(/\/$/,'').toLowerCase();return `${l.name.trim().toLowerCase()}|${l.company.trim().toLowerCase()}`; }
export function importLeads(text:string, existing:Lead[]=[]):{leads:Lead[];added:number;duplicates:number;skipped:number} {
  const [header,...rows]=parseCsv(text);if(!header)throw new Error('CSV is empty.'); const cols=header.map(x=>x.toLowerCase().trim());
  const leads=[...existing];const seen=new Set(leads.map(keyOf));const identities=new Set(leads.map(l=>`${l.name.toLowerCase()}|${l.company.toLowerCase()}`)); let added=0,duplicates=0,skipped=0;
  for(const r of rows){const get=(...names:string[])=>{for(const n of names){const i=cols.indexOf(n);if(i>=0&&clean(r[i]))return clean(r[i]);}return '';};
    const name=get('name','full name'),company=get('company');if(!name||!company){skipped++;continue;}
    const s=get('outreach status','stage','status');const lead:Lead={id:crypto.randomUUID(),name,company,role:get('role / relationship','role','title'),relevance:get('why relevant','relevance'),evidence:get('hiring evidence (not live confirmation)','evidence'),url:linkedinUrl(get('profile or people search','linkedin','url','profile url')),source:get('source url','source'),priority:get('priority'),email:get('email'),stage:stages.includes(s as Stage)?s as Stage:'Not contacted',notes:get('notes'),followUp:get('followup','follow up','follow-up')};
    const identity=`${name.toLowerCase()}|${company.toLowerCase()}`; const key=keyOf(lead);if(seen.has(key)||identities.has(identity)){duplicates++;continue;}seen.add(key);identities.add(identity);leads.push(lead);added++;
  }return {leads,added,duplicates,skipped};
}
export function match(l:Lead,p:Profile):{score:number;hits:string[]} {const corpus=[l.role,l.relevance,l.evidence].join(' ').toLowerCase(); const skills=[...new Set(p.skills.split(',').map(s=>s.trim()).filter(Boolean))]; const hits=skills.filter(s=>corpus.includes(s.toLowerCase()));return {score:skills.length?Math.round(hits.length/skills.length*100):0,hits};}
export type DraftKind='connection'|'message'|'follow-up'|'email';
export function draft(l:Lead,p:Profile,kind:DraftKind):string { const first=l.name.split(/\s+/)[0]??l.name;const role=p.target||'AI Engineer';const employer=p.employer?` at ${p.employer}`:'';const skills=match(l,p).hits.length?match(l,p).hits:p.skills.split(',').map(s=>s.trim()).filter(Boolean);const expertise=skills.slice(0,3).join(', ');const intro=`I’m a software engineer${employer}${expertise?` working with ${expertise}`:''}.`; const q=`Are there any ${role} openings on your team?`; if(kind==='connection'){const s=`Hi ${first}, ${intro} ${q} I’d love to connect.`;return s.length<=200?s:`Hi ${first}, I’m a software engineer${employer}. I’m interested in ${role} roles at ${l.company}. Would love to connect.`.slice(0,200);}
  if(kind==='follow-up')return `Hi ${first}, just following up on my earlier message about ${role} opportunities at ${l.company}. I’d be happy to share my CV if there’s a relevant opening. Thanks!`;
  return `Hi ${first},\n\n${intro}${p.experience?` I have ${p.experience} of experience.`:''}${p.summary?` ${p.summary}`:''} ${q} I’d be happy to share my CV.\n\nThanks${p.name?`,\n${p.name}`:'!'}`; }
export function exportCsv(leads:Lead[]):string {const fields=['Name','Company','Role','Relevance','Evidence','URL','Source','Priority','Email','Stage','Notes','FollowUp'];const safe=(s:string)=>'"'+(/^[\s]*[=+\-@\t\r]/.test(s)?"'"+s:s).replaceAll('"','""')+'"'; return [fields.join(','),...leads.map(l=>[l.name,l.company,l.role,l.relevance,l.evidence,l.url,l.source,l.priority,l.email,l.stage,l.notes,l.followUp].map(safe).join(','))].join('\r\n');}
export function gmailUrl(email:string,subject:string,body:string):string { const params=new URLSearchParams({view:'cm',fs:'1',su:subject,body});if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))params.set('to',email);return `https://mail.google.com/mail/?${params}`;}
