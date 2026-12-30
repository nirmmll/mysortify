{
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
const nice=s=>{if(!s)return'';const d=new Date(s.length===10?s+'T00:00':s);if(isNaN(d))return'';return d.toLocaleDateString(undefined,{day:'numeric',month:'short',...(d.getFullYear()!==new Date().getFullYear()&&{year:'numeric'})})};

/* Edit STAGES to change the pipeline; p is the win chance used by the forecast. */
const STAGES=[{k:'Lead',p:.1},{k:'Qualified',p:.3},{k:'Proposal',p:.5},{k:'Negotiation',p:.75},{k:'Won',p:1},{k:'Lost',p:0}];
const CUR=['USD','EUR','GBP','INR','AED','AUD','BRL','CAD','CHF','CNY','JPY','MXN','NGN','SAR','SGD','ZAR'];
const KINDS=['contacts','companies','deals','tasks','activities'];
const VIEWS={pipeline:['Pipeline','deals','deal'],contacts:['Contacts','contacts','contact'],companies:['Companies','companies','company'],tasks:['Tasks','tasks','task']};
const FORMS={
 contacts:[['name','Full name','text',1,1],['company','Company','company'],['title','Job title','text'],['email','Email','email'],['phone','Phone','tel'],['status','Status',['Lead','Customer','Inactive']],['source','Source','text'],['about','Background','area',1]],
 companies:[['name','Company name','text',1,1],['website','Website','text'],['industry','Industry','text'],['phone','Phone','tel'],['city','City','text'],['about','Background','area',1]],
 deals:[['name','Deal name','text',1,1],['amount','Value','number'],['stage','Stage',STAGES.map(s=>s.k)],['company','Company','company'],['contactId','Contact','contact'],['close','Expected close','date'],['about','Details','area',1]],
 tasks:[['name','What needs doing','text',1,1],['due','Due date','date'],['contactId','Contact','contact'],['dealId','Deal','deal',1]]};
const D={contacts:{},companies:{},deals:{},tasks:{},activities:{}};
let sb=null,me='',role='',view='pipeline',cur='USD',loaded=new Set(),dead='',limit=200,drag=null,pending=false,form=null,rec=null,busy=false;

const all=k=>Object.values(D[k]);
const by=(f,dir=1)=>(a,b)=>{const x=f(a),y=f(b);return(x>y?1:x<y?-1:0)*dir};
const byName=by(x=>(x.name||'').toLowerCase());
const money=n=>{try{return new Intl.NumberFormat(undefined,{style:'currency',currency:cur,maximumFractionDigits:0}).format(n||0)}catch{return cur+' '+Math.round(n||0)}};
const coName=x=>D.companies[x?.companyId]?.name||'';
const sum=a=>a.reduce((t,d)=>t+(+d.amount||0),0);
const isOpen=d=>d.stage!=='Won'&&d.stage!=='Lost';
const ready=()=>sb&&me&&!dead&&KINDS.every(k=>loaded.has(k));
const newId=()=>crypto.randomUUID();
const errText=e=>e?.code==='42501'||e?.code==='gone'?'Not saved. The record was removed, or your access has changed.':e?.code?.startsWith?.('23')||e?.code?.startsWith?.('22')?'Not saved. One of the values is too long or not allowed.':'Not saved. Check your connection and try again.';
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- database: camelCase fields here, snake_case columns there ---------- */
const COL={companyId:'company_id',contactId:'contact_id',dealId:'deal_id',closedAt:'closed_at',doneAt:'done_at',at:'created_at',on:'record_id'};
const FIELD=Object.fromEntries(Object.entries(COL).map(([a,b])=>[b,a]));
const toRow=x=>Object.fromEntries(Object.entries(x).map(([k,v])=>[COL[k]||k,v===''||v===undefined?null:v]));
const fromRow=x=>{const o={};for(const k in x)if(k!=='deleted_at')o[FIELD[k]||k]=x[k]??'';return o};
const writes={};
const local=(k,row)=>{writes[k]=(writes[k]||0)+1;if(row.deleted_at)delete D[k][row.id];else D[k][row.id]=fromRow(row);redraw()};
async function io(fn){for(let i=0;;i++){let res;try{res=await fn()}catch(e){res={error:e}}
 if(!res.error)return res.data;if(i>=2||res.error.code)throw res.error;await wait(700*(i+1))}}
const one=rows=>{if(!rows?.length)throw{code:'gone'};return rows[0]};
const put=async(k,id,x)=>local(k,one(await io(()=>sb.from(k).upsert({...toRow(x),id,deleted_at:null}).select())));
const patch=async(k,id,x)=>local(k,one(await io(()=>sb.from(k).update(toRow(x)).eq('id',id).select())));
/* Deleting hides a record at once; it is erased for good after 30 days */
const del=async(k,id)=>local(k,one(await io(()=>sb.from(k).update({deleted_at:new Date().toISOString()}).eq('id',id).select())));
const raw=x=>{const{id,...r}=x;return r};

let tt;
function toast(msg,undo){clearTimeout(tt);const t=$('toast');t.textContent=msg;t.hidden=false;
 if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=async()=>{t.hidden=true;try{await undo()}catch(e){toast(errText(e))}};t.append(b)}
 tt=setTimeout(()=>t.hidden=true,undo?9000:4500)}

/* A record's own notes plus those of the contacts and deals under it */
function family(k,id){const s=new Set([id]);
 if(k==='companies'){all('contacts').forEach(c=>c.companyId===id&&s.add(c.id));all('deals').forEach(d=>d.companyId===id&&s.add(d.id))}
 if(k==='contacts')all('deals').forEach(d=>d.contactId===id&&s.add(d.id));return s}
const notes=(k,id)=>{const s=family(k,id);return all('activities').filter(a=>s.has(a.on)).sort(by(a=>a.at||'',-1))};
function lastMap(){const m={};for(const a of all('activities')){const ids=[a.on];const d=D.deals[a.on];if(d?.contactId)ids.push(d.contactId);for(const i of ids)if(!m[i]||a.at>m[i])m[i]=a.at}return m}
const hit=(q,...f)=>!q||f.join(' ').toLowerCase().includes(q);

function render(){
 const act=document.activeElement;
 if(drag||(act?.tagName==='SELECT'&&$('main').contains(act))){pending=true;return}
 pending=false;
 const late=all('tasks').filter(t=>!t.done&&t.due&&t.due<=today()).length;
 $('nav').innerHTML=Object.entries(VIEWS).map(([k,v])=>`<a href="#${k}"${k===view?' aria-current="page"':''}>${v[0]}${k==='tasks'&&late?` <b>${late}</b>`:''}</a>`).join('');
 const V=VIEWS[view];$('title').textContent=V[0];$('add').textContent='New '+V[2];
 $('q').placeholder='Search '+V[1];
 $('status').hidden=$('sort').hidden=$('imp').hidden=view!=='contacts';
 const ok=ready();$('add').disabled=$('imp').disabled=!ok;$('exp').hidden=!ok||!all(V[1]).length;
 if(dead){$('main').innerHTML=`<div class="empty"><h2>Something went wrong</h2><p>${esc(dead)}</p></div>`;return}
 if(!ok)return;
 const x=scrollX,b=$('main').querySelector('.board')?.scrollLeft;
 $('main').innerHTML=(all('contacts').some(c=>c.sample)||all('deals').some(c=>c.sample)?'<div class="note" style="margin:0 0 18px"><span>Some of these records are made-up samples.</span><button data-act="unsample">Remove samples</button></div>':'')+PAGES[view]($('q').value.trim().toLowerCase());
 if(b)$('main').querySelector('.board')?.scrollTo(b,0);
 labels();
}
function labels(){document.querySelectorAll('.stack td').forEach(c=>c.dataset.l=c.closest('table').rows[0].cells[c.cellIndex].textContent)}
const more=(n)=>n>limit?`<p style="padding:16px 0"><button data-act="more">Show more (${n-limit} left)</button></p>`:'';
const none=(t,p,btn='')=>`<div class="empty"><h2>${t}</h2><p>${p}</p><div class="row">${btn}</div></div>`;
const open=(k,x,label)=>`<button class="link" data-act="open" data-k="${k}" data-id="${esc(x.id)}">${esc(label||x.name||'Untitled')}</button>`;

const PAGES={
pipeline(q){
 const ds=all('deals');
 if(!ds.length&&!all('contacts').length)return none('Start with your first deal','Add a deal, or bring your existing contacts in from a CSV file. To look around first, load a few made-up records; one click removes them again.','<button class="go" data-act="add">New deal</button><button data-act="import">Import contacts</button><button data-act="sample">Load samples</button>');
 const op=ds.filter(isOpen),won=ds.filter(d=>d.stage==='Won'),lost=ds.filter(d=>d.stage==='Lost'),m=today().slice(0,7);
 const w=op.reduce((t,d)=>t+(+d.amount||0)*(STAGES.find(s=>s.k===d.stage)?.p||0),0);
 const st=[['Open pipeline',money(sum(op))],['Weighted forecast',money(w)],['Won this month',money(sum(won.filter(d=>(d.closedAt||'').startsWith(m))))],['Win rate',won.length+lost.length?Math.round(won.length/(won.length+lost.length)*100)+'%':'–']];
 return`<div class="stats">${st.map(s=>`<div><span>${s[0]}</span><strong>${esc(s[1])}</strong></div>`).join('')}</div><div class="board" tabindex="0" role="group" aria-label="Deals by stage">`+STAGES.map(s=>{
  const c=ds.filter(d=>d.stage===s.k&&hit(q,d.name,coName(d),D.contacts[d.contactId]?.name)).sort(isOpen(s={...s,stage:s.k})?by(d=>d.close||'9999'):by(d=>d.closedAt||'',-1));
  return`<div class="col ${s.k.toLowerCase()}" data-stage="${s.k}"><header><h3>${s.k} <span>${c.length}</span></h3><span>${esc(money(sum(c)))}</span></header>`+c.slice(0,limit).map(d=>{
   const who=[coName(d),D.contacts[d.contactId]?.name].filter(Boolean).join(', '),late=isOpen(d)&&d.close&&d.close<today();
   return`<div class="card" draggable="true" data-id="${esc(d.id)}">${open('deals',d)}<p class="amt">${esc(money(d.amount))}</p>${who?`<p>${esc(who)}</p>`:''}${isOpen(d)?d.close?`<p class="${late?'late':''}">${late?'Was due':'Closes'} ${esc(nice(d.close))}</p>`:'':d.closedAt?`<p>${s.k} ${esc(nice(d.closedAt))}</p>`:''}<select data-move="${esc(d.id)}" aria-label="Stage of ${esc(d.name)}">${STAGES.map(o=>`<option${o.k===d.stage?' selected':''}>${o.k}</option>`).join('')}</select></div>`}).join('')+'</div>'}).join('')+'</div>'},
contacts(q){
 if(!all('contacts').length)return none('No contacts yet','Add people one at a time, or import a CSV exported from a spreadsheet, Google Contacts or another CRM.','<button class="go" data-act="add">New contact</button><button data-act="import">Import CSV</button>');
 const L=lastMap(),s=$('status').value,o=$('sort').value;
 const r=all('contacts').filter(c=>(!s||c.status===s)&&hit(q,c.name,c.email,c.phone,c.title,c.source,coName(c))).sort(o==='recent'?by(c=>L[c.id]||'',-1):o==='stale'?by(c=>(c.status==='Inactive'?'z':'')+(L[c.id]||'')):o==='new'?by(c=>c.at||'',-1):byName);
 if(!r.length)return none('No matches','Try a different search or status.');
 return`<table class="stack"><thead><tr><th>Name</th><th>Company</th><th>Status</th><th>Email</th><th>Phone</th><th>Last activity</th></tr></thead><tbody>`+r.slice(0,limit).map(c=>`<tr><td>${open('contacts',c)}</td><td>${esc(coName(c))}</td><td><span class="tag ${esc(c.status)}">${esc(c.status||'Lead')}</span></td><td>${esc(c.email)}</td><td>${esc(c.phone)}</td><td>${L[c.id]?esc(nice(L[c.id])):'None yet'}</td></tr>`).join('')+'</tbody></table>'+more(r.length)},
companies(q){
 if(!all('companies').length)return none('No companies yet','Companies are added for you when you type a new one on a contact or deal. You can also add them here.','<button class="go" data-act="add">New company</button>');
 const r=all('companies').filter(c=>hit(q,c.name,c.industry,c.city,c.website)).sort(byName);
 if(!r.length)return none('No matches','Try a different search.');
 const n={},o={},w={};all('contacts').forEach(c=>n[c.companyId]=(n[c.companyId]||0)+1);
 all('deals').forEach(d=>{const t=isOpen(d)?o:d.stage==='Won'?w:null;if(t)t[d.companyId]=(t[d.companyId]||0)+(+d.amount||0)});
 return`<table class="stack"><thead><tr><th>Name</th><th>Industry</th><th>City</th><th>Contacts</th><th>Open deals</th><th>Won</th></tr></thead><tbody>`+r.slice(0,limit).map(c=>`<tr><td>${open('companies',c)}</td><td>${esc(c.industry)}</td><td>${esc(c.city)}</td><td>${n[c.id]||0}</td><td>${esc(money(o[c.id]))}</td><td>${esc(money(w[c.id]))}</td></tr>`).join('')+'</tbody></table>'+more(r.length)},
tasks(q){
 if(!all('tasks').length)return none('Nothing to follow up','Add a task with a due date, and it shows up here on the day.','<button class="go" data-act="add">New task</button>');
 const t=today(),r=all('tasks').filter(x=>hit(q,x.name,D.contacts[x.contactId]?.name,D.deals[x.dealId]?.name)).sort(by(x=>x.due||'9999'));
 const g=[['Overdue',x=>!x.done&&x.due&&x.due<t],['Today',x=>!x.done&&x.due===t],['Upcoming',x=>!x.done&&x.due>t],['No date',x=>!x.done&&!x.due],['Done',x=>x.done]];
 return g.map(([n,f])=>{let a=r.filter(f);if(n==='Done')a=a.sort(by(x=>x.doneAt||'',-1)).slice(0,30);return a.length?`<h3 style="margin-bottom:6px"${n==='Overdue'?' class="late"':''}>${n}</h3><ul class="tasks">${a.map(taskLi).join('')}</ul>`:''}).join('')||none('No matches','Try a different search.')}
};
const taskLi=x=>`<li class="${x.done?'done':''}"><label><input type="checkbox" data-done="${esc(x.id)}" aria-label="Done: ${esc(x.name)}"${x.done?' checked':''}></label><div><button class="link" data-act="edit" data-k="tasks" data-id="${esc(x.id)}">${esc(x.name)}</button><small>${esc([x.due&&nice(x.due),D.contacts[x.contactId]?.name,D.deals[x.dealId]?.name].filter(Boolean).join(', '))}</small></div></li>`;

/* ---------- forms ---------- */
function openForm(k,id,preset={},vals){
 const x=id?D[k][id]:null;if(id&&!x)return;
 form={k,id,preset};const one=Object.values(VIEWS).find(v=>v[1]===k)[2];
 const v=vals||{...(k==='contacts'?{status:'Lead'}:k==='deals'?{stage:'Lead'}:{}),...preset,...x,...((x||preset).companyId&&{company:coName(x||preset)})};
 const opt=(list,val,lab)=>'<option value="">None</option>'+list.sort(byName).map(o=>`<option value="${esc(o.id)}"${o.id===val?' selected':''}>${esc(lab(o))}</option>`).join('');
 const F=FORMS[k].map(([n,l,t,wide,req])=>{const a=`id="f-${n}" name="${n}"${req?' required':''}`,val=esc(v[n]);
  const el=Array.isArray(t)?`<select ${a}>${t.map(o=>`<option${o===v[n]?' selected':''}>${o}</option>`).join('')}</select>`
  :t==='area'?`<textarea ${a}>${val}</textarea>`:t==='company'?`<input ${a} list="cos" value="${val}" autocomplete="off" placeholder="Pick or type a new one">`
  :t==='contact'?`<select ${a}>${opt(all('contacts'),v[n],o=>o.name+(coName(o)?', '+coName(o):''))}</select>`
  :t==='deal'?`<select ${a}>${opt(all('deals'),v[n],o=>o.name)}</select>`
  :`<input ${a} type="${t}" value="${val}" autocomplete="off"${t==='number'?' min="0" step="any" inputmode="decimal"':''}>`;
  return`<label${wide?' class="wide"':''}>${n==='amount'?`Value (${esc(cur)})`:l}${el}</label>`}).join('');
 $('dlg').innerHTML=`<form class="pane" id="form"><header><h2>${id?'Edit':'New'} ${one}</h2><button type="button" class="plain" data-act="close">Cancel</button></header><div class="fields">${F}</div><datalist id="cos">${all('companies').sort(byName).map(c=>`<option value="${esc(c.name)}">`).join('')}</datalist><p class="err" id="err" role="alert" hidden></p><div class="end"><button class="go" id="save">Save ${one}</button>${id?`<button type="button" data-act="delete" data-k="${k}" data-id="${esc(id)}">Delete</button>`:''}</div></form>`;
 if(!$('dlg').open)$('dlg').showModal();$('f-name').focus();
}
async function companyId(name){name=name.trim();if(!name)return'';
 const c=all('companies').find(c=>(c.name||'').trim().toLowerCase()===name.toLowerCase());if(c)return c.id;
 const id=newId(),data={name,at:new Date().toISOString()};await put('companies',id,data);D.companies[id]??={id,...data};return id}
const closeInfo=(stage,old)=>stage==='Won'||stage==='Lost'?(old?.stage===stage&&old.closedAt)||today():'';
async function save(e){
 e.preventDefault();if(busy)return;const{k,id,preset}=form,v=Object.fromEntries(new FormData(e.target));
 for(const n in v)v[n]=String(v[n]).trim();
 const fail=m=>{const p=$('err');if(p){p.textContent=m;p.hidden=false}};
 if(!v.name)return fail('Enter a name first.');
 busy=true;$('save').disabled=true;
 try{
  if('company'in v){v.companyId=await companyId(v.company);delete v.company}
  if(k==='deals'){v.amount=+v.amount||0;v.closedAt=closeInfo(v.stage,D.deals[id]);
   if(!v.companyId&&v.contactId)v.companyId=D.contacts[v.contactId]?.companyId||''}
  if(id)await patch(k,id,v);
  else await put(k,newId(),{...(preset.companyId&&!FORMS[k].some(f=>f[2]==='company')?{companyId:preset.companyId}:{}),...v,...(k==='tasks'&&{done:false}),at:new Date().toISOString()});
  form=null;$('dlg').close();toast('Saved');
 }catch(x){fail(errText(x))}finally{busy=false;if($('save'))$('save').disabled=false}
}

/* ---------- record panel ---------- */
const site=u=>{const h=/^https?:\/\//i.test(u)?u.replace(/^http:/i,'https:'):'https://'+u;try{new URL(h);return`<a href="${esc(h)}" target="_blank" rel="noopener">${esc(u)}</a>`}catch{return esc(u)}};
function openRec(k,id,draft=''){
 if(!D[k][id])return;rec={k,id};
 $('rec').innerHTML=`<div class="pane"><header><div id="r-head"></div><button class="plain" data-act="closerec">Close</button></header><div id="r-info"></div>
 <section><header><h3>Activity</h3></header><form class="log" id="log"><textarea id="n-text" aria-label="What happened" placeholder="What happened?"></textarea><div class="row"><select id="n-type" aria-label="Type"><option>Note</option><option>Call</option><option>Email</option><option>Meeting</option></select><button class="go">Log it</button></div><p class="err" id="n-err" role="alert" hidden></p></form><ul class="items" id="r-notes"></ul></section><div id="r-links"></div></div>`;
 $('n-text').value=draft;drawRec();if(!$('rec').open)$('rec').showModal();$('rec').scrollTop=0}
function drawRec(){
 if(!rec||!$('r-head'))return;const{k,id}=rec,x=D[k][id];if(!x){rec=null;$('rec').close();return}
 $('r-head').innerHTML=`<h2>${esc(x.name)}</h2>`+(k==='deals'?`<p>${esc(money(x.amount))}, ${esc(x.stage)}</p>`:x.title?`<p>${esc(x.title)}</p>`:'');
 const co=D.companies[x.companyId],p=D.contacts[x.contactId];
 const rows=[['Company',co&&open('companies',co)],['Contact',p&&open('contacts',p)],['Status',esc(x.status)],['Email',x.email&&`<a href="mailto:${esc(x.email)}">${esc(x.email)}</a>`],['Phone',x.phone&&`<a href="tel:${esc(x.phone.replace(/[^\d+]/g,''))}">${esc(x.phone)}</a>`],['Website',x.website&&site(x.website)],['Industry',esc(x.industry)],['City',esc(x.city)],['Source',esc(x.source)],['Expected close',esc(nice(x.close))],[esc(x.stage),x.closedAt&&esc(nice(x.closedAt))],['Background',esc(x.about)]].filter(r=>r[1]);
 $('r-info').innerHTML=`<dl>${rows.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl><div class="end" style="margin:0 0 20px"><button data-act="edit" data-k="${k}" data-id="${esc(id)}">Edit</button><button data-act="delete" data-k="${k}" data-id="${esc(id)}">Delete</button></div>`;
 const ns=notes(k,id);
 $('r-notes').innerHTML=ns.slice(0,200).map(a=>{const o=a.on!==id&&(D.contacts[a.on]||D.deals[a.on]);return`<li><small>${esc(a.type)}, ${esc(nice(a.at))}${o?', '+esc(o.name):''} <button class="link" style="font-weight:400;text-decoration:underline;padding:4px 8px" data-act="delnote" data-id="${esc(a.id)}">Remove</button></small><p>${esc(a.text)}</p></li>`}).join('')||'<li><small>Nothing logged yet.</small></li>';
 const f=family(k,id),pre=k==='companies'?{companyId:id}:k==='contacts'?{contactId:id,companyId:x.companyId||''}:{dealId:id,contactId:x.contactId||''};
 const sec=(t,kind,html)=>`<section><header><h3>${t}</h3><button class="plain" data-act="addto" data-k="${kind}" data-pre="${esc(JSON.stringify(pre))}">Add</button></header>${html}</section>`;
 let h='';
 if(k==='companies')h+=sec('Contacts','contacts',`<ul class="items">${all('contacts').filter(c=>c.companyId===id).sort(byName).map(c=>`<li>${open('contacts',c)}<small>${esc(c.title)}</small></li>`).join('')}</ul>`);
 if(k!=='deals')h+=sec('Deals','deals',`<ul class="items">${all('deals').filter(d=>f.has(d.id)).sort(by(d=>d.close||'9999')).map(d=>`<li>${open('deals',d)}<small>${esc(money(d.amount))}, ${esc(d.stage)}</small></li>`).join('')}</ul>`);
 if(k!=='companies'||all('tasks').some(t=>f.has(t.contactId)||f.has(t.dealId))){const ts=all('tasks').filter(t=>f.has(t.contactId)||f.has(t.dealId)).sort(by(t=>(t.done?'z':'')+(t.due||'9999')));
  h+=k==='companies'?`<section><h3>Tasks</h3><ul class="tasks" style="border:0;margin:0">${ts.map(taskLi).join('')}</ul></section>`:sec('Tasks','tasks',`<ul class="tasks" style="border:0;margin:0">${ts.map(taskLi).join('')}</ul>`)}
 $('r-links').innerHTML=h}
async function log(e){e.preventDefault();const t=$('n-text'),v=t.value.trim();if(!v||busy)return;busy=true;const p=$('n-err');p.hidden=true;
 try{await put('activities',newId(),{type:$('n-type').value,text:v,on:rec.id,at:new Date().toISOString()});if(t.isConnected)t.value=''}catch(x){p.textContent=errText(x);p.hidden=false}finally{busy=false}}

async function remove(k,id){const x=D[k][id];if(!x)return;const ns=all('activities').filter(a=>a.on===id);
 try{await del(k,id);for(const a of ns)await del('activities',a.id);form=null;$('dlg').close();if(rec?.id===id||k!=='tasks'){rec=null;$('rec').close()}
  toast('Deleted '+x.name,async()=>{await put(k,id,raw(x));for(const a of ns)await put('activities',a.id,raw(a))})}catch(e){form=null;$('dlg').close();rec=null;$('rec').close();toast(errText(e))}}
async function move(id,stage){const d=D.deals[id];if(!d||d.stage===stage)return;const old={stage:d.stage,closedAt:d.closedAt||''};
 try{await patch('deals',id,{stage,closedAt:closeInfo(stage,d)});toast(`${d.name} moved to ${stage}`,()=>patch('deals',id,old))}catch(e){toast(errText(e));render()}}

/* ---------- csv ---------- */
function parse(s){s=s.replace(/^\uFEFF/,'');const first=s.split(/\r?\n/,1)[0],sep=[',',';','\t'].sort((a,b)=>first.split(b).length-first.split(a).length)[0];
 const R=[];let r=[],c='',q=false;for(let i=0;i<s.length;i++){const h=s[i];if(q){if(h==='"'){if(s[i+1]==='"'){c+='"';i++}else q=false}else c+=h}else if(h==='"'&&!c)q=true;else if(h===sep){r.push(c);c=''}else if(h==='\n'||h==='\r'){if(h==='\r'&&s[i+1]==='\n')i++;r.push(c);R.push(r);r=[];c=''}else c+=h}
 if(c||r.length){r.push(c);R.push(r)}return R.filter(r=>r.some(c=>c.trim()))}
const ALIAS={name:['name','full name','contact name','contact','display name'],first:['first name','firstname','given name'],last:['last name','lastname','surname','family name'],email:['email','email address','e-mail','e-mail 1 - value','mail'],phone:['phone','phone number','mobile','mobile phone','telephone','phone 1 - value'],company:['company','company name','organization','organisation','organization name','organization 1 - name','account','account name'],title:['title','job title','position','role','organization title','organization 1 - title'],status:['status','lifecycle stage'],source:['source','lead source'],about:['notes','background','description','about']};
let batch=null;
function openImport(){batch=null;$('dlg').innerHTML=`<div class="pane"><header><h2>Import contacts</h2><button class="plain" data-act="close">Close</button></header><p>Choose a CSV file with a header row. Columns such as Name, Email, Phone, Company and Job title are recognised. Anyone whose email is already in your CRM is skipped.</p><p style="margin:16px 0"><input type="file" id="file" accept=".csv,.tsv,.txt,text/csv" aria-label="CSV file"></p><div id="i-out" role="status"></div></div>`;form=null;if(!$('dlg').open)$('dlg').showModal()}
async function readFile(f){const R=parse(await f.text()),H=(R.shift()||[]).map(h=>h.trim().toLowerCase()),ix={};for(const k in ALIAS){const a=ALIAS[k].find(a=>H.includes(a));if(a)ix[k]=H.indexOf(a)}
 const o=$('i-out');if(!('name'in ix)&&!('first'in ix)&&!('email'in ix)){batch=null;o.innerHTML='<p class="err">No Name or Email column found. Check that the first row holds column names.</p>';return}
 const seen=new Set(all('contacts').map(c=>(c.email||'').toLowerCase()).filter(Boolean));let skip=0;batch=[];
 for(const r of R){const g=k=>k in ix?(r[ix[k]]||'').trim():'';const c={name:g('name')||[g('first'),g('last')].filter(Boolean).join(' ')||g('email'),email:g('email'),phone:g('phone'),company:g('company'),title:g('title'),source:g('source'),about:g('about')};
  const s=g('status').toLowerCase();c.status={customer:'Customer',inactive:'Inactive'}[s]||'Lead';const e=c.email.toLowerCase();if(!c.name||(e&&seen.has(e))){skip++;continue}if(e)seen.add(e);batch.push(c)}
 o.innerHTML=`<p><b>${batch.length}</b> to add${skip?`, ${skip} skipped as duplicates or blank`:''}.</p>${batch.length?`<ul class="items" style="margin:10px 0">${batch.slice(0,4).map(c=>`<li><b>${esc(c.name)}</b><small>${esc([c.company,c.email,c.phone].filter(Boolean).join(', '))}</small></li>`).join('')}</ul><button class="go" data-act="doimport">Import ${batch.length} contact${batch.length===1?'':'s'}</button>`:''}`}
async function doImport(){const o=$('i-out'),list=batch;if(!list||busy)return;busy=true;$('file').disabled=true;let n=0;
 try{while(list.length){if(n%5===0)o.textContent=`Imported ${n} of ${n+list.length}. Keep this page open.`;const{company,...c}=list[0];const cid=await companyId(company);await put('contacts',newId(),{...c,companyId:cid,at:new Date().toISOString()});list.shift();n++}
  batch=null;if($('i-out')===o)$('dlg').close();toast(`Imported ${n} contact${n===1?'':'s'}`)}catch(e){o.innerHTML=`<p class="err">Stopped after ${n} contacts. ${esc(errText(e))}</p><button data-act="doimport">Continue with the other ${list.length}</button>`}finally{busy=false;if($('file'))$('file').disabled=false}}
const cell=v=>{v=String(v??'');if(/^[=@\t\r]|^[+-](?![\d(])/.test(v))v="'"+v;return/[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
async function exportCsv(){const k=VIEWS[view][1],E={contacts:[['Name',c=>c.name],['Company',coName],['Job title',c=>c.title],['Email',c=>c.email],['Phone',c=>c.phone],['Status',c=>c.status],['Source',c=>c.source],['Notes',c=>c.about]],companies:[['Name',c=>c.name],['Website',c=>c.website],['Industry',c=>c.industry],['Phone',c=>c.phone],['City',c=>c.city],['Notes',c=>c.about]],deals:[['Name',d=>d.name],['Value',d=>d.amount],['Currency',()=>cur],['Stage',d=>d.stage],['Company',coName],['Contact',d=>D.contacts[d.contactId]?.name],['Expected close',d=>d.close],['Closed',d=>d.closedAt],['Notes',d=>d.about]],tasks:[['Task',t=>t.name],['Due',t=>t.due],['Done',t=>t.done?'Yes':'No'],['Contact',t=>D.contacts[t.contactId]?.name],['Deal',t=>D.deals[t.dealId]?.name]]}[k];
 const s='\uFEFF'+[E.map(c=>c[0]),...all(k).sort(byName).map(x=>E.map(c=>c[1](x)))].map(r=>r.map(cell).join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/csv'}));a.download=`crm-${k}-${today()}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}

/* ---------- samples and settings ---------- */
async function loadSample(b){if(busy)return;busy=true;b.disabled=true;b.textContent='Loading…';const now=new Date().toISOString(),ago=n=>new Date(Date.now()-n*864e5).toISOString(),sid=i=>'00000000-0000-4000-8000-00000000'+i.charCodeAt(0).toString(16)+'0'+i[1],S=(k,i,o)=>[k,sid(i),{sample:true,at:now,...o}];
 const L=[S('companies','c1',{name:'Harbour Coffee Roasters',industry:'Food and drink',city:'Bristol'}),S('companies','c2',{name:'Lindqvist Dental',industry:'Healthcare',city:'Malmö'}),S('companies','c3',{name:'Tern Logistics',industry:'Freight',city:'Rotterdam'}),
 S('contacts','p1',{name:'Amara Osei',title:'Head of operations',companyId:sid('c1'),email:'amara@example.com',phone:'555 0142',status:'Customer',source:'Referral'}),S('contacts','p2',{name:'Jonas Lindqvist',title:'Practice owner',companyId:sid('c2'),email:'jonas@example.com',phone:'555 0117',status:'Lead',source:'Website'}),S('contacts','p3',{name:'Mei Tanaka',title:'Procurement manager',companyId:sid('c3'),email:'mei@example.com',phone:'555 0163',status:'Lead',source:'Trade fair'}),
 S('deals','d1',{name:'Wholesale site rebuild',amount:18500,stage:'Negotiation',companyId:sid('c1'),contactId:sid('p1'),close:plus(6),closedAt:''}),S('deals','d2',{name:'Booking system',amount:9200,stage:'Proposal',companyId:sid('c2'),contactId:sid('p2'),close:plus(-2),closedAt:''}),S('deals','d3',{name:'Fleet dashboard',amount:42000,stage:'Qualified',companyId:sid('c3'),contactId:sid('p3'),close:plus(35),closedAt:''}),S('deals','d4',{name:'Support retainer',amount:6000,stage:'Won',companyId:sid('c1'),contactId:sid('p1'),close:today(),closedAt:today()}),S('deals','d5',{name:'Warehouse signage',amount:3400,stage:'Lead',companyId:sid('c3'),contactId:sid('p3'),close:plus(50),closedAt:''}),
 S('tasks','t1',{name:'Send revised contract',due:today(),contactId:sid('p1'),dealId:sid('d1'),done:false}),S('tasks','t2',{name:'Chase proposal feedback',due:plus(-1),contactId:sid('p2'),dealId:sid('d2'),done:false}),S('tasks','t3',{name:'Book site visit',due:plus(4),contactId:sid('p3'),dealId:sid('d3'),done:false}),
 S('activities','a1',{type:'Call',text:'Happy with the scope. Wants payment split over two invoices.',on:sid('d1'),at:ago(1)}),S('activities','a2',{type:'Meeting',text:'Walked through the proposal. Needs sign-off from a business partner.',on:sid('d2'),at:ago(9)}),S('activities','a3',{type:'Note',text:'Met at the trade fair, asked for a demo.',on:sid('p3'),at:ago(16)})];
 try{for(const[k,i,o]of L)await put(k,i,o)}catch(e){toast(errText(e))}finally{busy=false;render()}}
async function unsample(b){if(busy)return;busy=true;b.disabled=true;b.textContent='Removing…';try{for(const k of KINDS)for(const x of all(k).filter(x=>x.sample))await del(k,x.id);toast('Samples removed')}catch(e){toast(errText(e))}finally{busy=false;render()}}
function settings(){form=null;$('dlg').innerHTML=`<div class="pane"><header><h2>Settings</h2><button class="plain" data-act="close">Close</button></header><div class="fields"><label class="wide">Currency for deal values<select id="cur"${ready()?'':' disabled'}>${CUR.map(c=>`<option${c===cur?' selected':''}>${c}</option>`).join('')}</select></label></div><p style="margin-top:12px;color:var(--mute)">Changes the symbol only. Amounts are not converted.</p><section style="margin-top:24px"><h3>How the forecast works</h3><p>Each open deal counts for its value times the chance at its stage: ${STAGES.slice(0,4).map(s=>`${s.k} ${s.p*100}%`).join(', ')}.</p></section><section><h3>Website form</h3><p>Paste this into your website’s contact page. Each enquiry becomes a contact with a task to reply.</p><pre id="snip" tabindex="0"></pre><button data-act="copy">Copy form code</button></section><section><h3>Team</h3><ul class="items" id="team"></ul>${role==='owner'?'<form id="invite" class="row" style="margin-top:10px"><input id="inv" type="email" required aria-label="Email of new team member" placeholder="name@company.com" style="flex:1"><button>Add</button></form><p style="color:var(--mute);margin-top:8px">They see and edit everything. After you add them, they create an account here with that email.</p>':''}<p class="err" id="t-err" role="alert" hidden></p></section><section><p>Signed in as ${esc(me)}</p><button data-act="signout" style="margin-top:10px">Sign out</button></section></div>`;$('snip').textContent=snippet();$('dlg').showModal();drawTeam()}

const snippet=()=>`<form id="crm-form">
  <p><label>Name<br><input name="name" required maxlength="200" autocomplete="name"></label></p>
  <p><label>Email<br><input name="email" type="email" required maxlength="254" autocomplete="email"></label></p>
  <p><label>Phone<br><input name="phone" type="tel" maxlength="50" autocomplete="tel"></label></p>
  <p><label>Company<br><input name="company" maxlength="200" autocomplete="organization"></label></p>
  <p><label>How can we help?<br><textarea name="message" rows="5" maxlength="5000"></textarea></label></p>
  <p style="position:absolute;left:-9999px" aria-hidden="true"><input name="fax" tabindex="-1" autocomplete="off"></p>
  <button>Send</button>
  <p id="crm-form-status" role="status"></p>
</form>
<script>
document.getElementById("crm-form").addEventListener("submit", async function (e) {
  e.preventDefault();
  var form = e.target, button = form.querySelector("button"), status = document.getElementById("crm-form-status");
  var data = Object.fromEntries(new FormData(form));
  data.page = location.origin + location.pathname;
  button.disabled = true; status.textContent = "Sending...";
  try {
    var res = await fetch("${CFG.url}/functions/v1/lead", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
    });
    var out = await res.json();
    if (!res.ok) throw new Error(out.error);
    form.reset(); status.textContent = "Thank you. We will be in touch soon.";
  } catch (err) {
    status.textContent = err instanceof TypeError || !err.message ? "Your message was not sent. Please try again." : err.message;
  }
  button.disabled = false;
});
<\/script>`;
async function drawTeam(){const{data,error}=await sb.from('members').select('email,role').order('email');const u=$('team');if(!u)return;
 u.innerHTML=error?'<li>The team list could not be loaded.</li>':data.map(m=>`<li>${esc(m.email)} <small style="display:inline">${esc(m.role)}</small>${role==='owner'&&m.email!==me?` <button class="link" style="text-decoration:underline;padding:4px 8px" data-act="unmember" data-id="${esc(m.email)}">Remove</button>`:''}</li>`).join('')}
const teamDo=async p=>{const{error}=await p,e=$('t-err');if(e){e.hidden=!error;e.textContent=error?(error.code==='23505'?'They are already on the team.':errText(error)):''}drawTeam();return!error};

/* ---------- events ---------- */
const ACT={copy:()=>navigator.clipboard.writeText(snippet()).then(()=>{document.querySelector('[data-act=copy]').textContent='Copied'},()=>getSelection().selectAllChildren($('snip'))),signout:async()=>{await sb.auth.signOut({scope:'local'});location.reload()},unmember:b=>teamDo(sb.from('members').delete().eq('email',b.dataset.id)),mode:b=>drawAuth(b.dataset.id),add:()=>openForm(VIEWS[view][1]),open:b=>openRec(b.dataset.k,b.dataset.id),edit:b=>openForm(b.dataset.k,b.dataset.id),addto:b=>openForm(b.dataset.k,null,JSON.parse(b.dataset.pre)),close:()=>$('dlg').close(),closerec:()=>$('rec').close(),delete:b=>remove(b.dataset.k,b.dataset.id),import:openImport,doimport:doImport,export:exportCsv,sample:loadSample,unsample,settings,more:()=>{limit+=200;render()},
 delnote:async b=>{try{await del('activities',b.dataset.id)}catch(e){$('n-err').textContent=errText(e);$('n-err').hidden=false}}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)ACT[b.dataset.act](b);else if(e.target.tagName==='DIALOG'&&e.target.id==='rec')e.target.close()});
document.addEventListener('submit',e=>e.target.id==='form'?save(e):e.target.id==='log'?log(e):e.target.id==='auth'?auth(e):e.target.id==='invite'&&(e.preventDefault(),teamDo(sb.from('members').insert({email:$('inv').value.trim().toLowerCase()})).then(ok=>{if(ok&&$('inv'))$('inv').value=''})));
document.addEventListener('change',async e=>{const t=e.target;
 if(t.dataset.move){const id=t.dataset.move,v=t.value;t.blur();move(id,v)}
 else if(t.dataset.done){const id=t.dataset.done,on=t.checked;try{await patch('tasks',id,{done:on,doneAt:on?new Date().toISOString():''})}catch(x){t.checked=!on;toast(errText(x))}}
 else if(t.id==='file'&&t.files[0])readFile(t.files[0]).catch(()=>$('i-out').textContent='That file could not be read.');
 else if(t.id==='cur'){try{one(await io(()=>sb.from('settings').update({currency:t.value}).eq('id',true).select()));cur=t.value;redraw()}catch(x){t.value=cur;toast(errText(x))}}
 else if(t.id==='status'||t.id==='sort')render()});
$('q').addEventListener('input',()=>{limit=200;render()});
document.addEventListener('focusout',()=>setTimeout(()=>pending&&render()));
$('dlg').addEventListener('close',()=>{form=null});$('rec').addEventListener('close',()=>{rec=null});
const M=$('main');
M.addEventListener('dragstart',e=>{const c=e.target.closest?.('.card');if(c){drag=c.dataset.id;e.dataTransfer.setData('text/plain',drag);e.dataTransfer.effectAllowed='move'}});
const over=c=>M.querySelectorAll('.col').forEach(x=>x.classList.toggle('over',x===c));
M.addEventListener('dragover',e=>{const c=drag&&e.target.closest('.col');if(c)e.preventDefault();over(c)});
M.addEventListener('drop',e=>{const c=e.target.closest('.col'),id=drag;if(!c||!id)return;e.preventDefault();drag=null;over();move(id,c.dataset.stage);render()});
M.addEventListener('dragend',()=>{drag=null;over();if(pending)render()});
const route=()=>{if(!me)return;const h=location.hash.slice(1);view=VIEWS[h]?h:'pipeline';limit=200;$('q').value='';render()};
addEventListener('hashchange',route);

/* ---------- data ---------- */
const net=t=>{$('net').textContent=t||'';$('net').hidden=!t};
let queued=false;function redraw(){if(queued)return;queued=true;setTimeout(()=>{queued=false;if(!me)return;render();drawRec()},30)}
const CFG=window.CRM_CONFIG||{};
async function load(k){
 for(;;){const w=writes[k]||0,m={};
  for(let from='';;){const rows=await io(()=>{let q=sb.from(k).select('*').is('deleted_at',null).order('id').limit(1000);if(from)q=q.gt('id',from);return q});
   for(const r of rows)m[r.id]=fromRow(r);if(rows.length<1000)break;from=rows[rows.length-1].id}
  if((writes[k]||0)===w){D[k]=m;loaded.add(k);redraw();return}}}
let live=false,loading=null;
const loadAll=()=>loading??=(async()=>{try{await Promise.all(KINDS.map(load));net('')}catch{net('Your records can’t be reached right now. Trying again shortly.')}finally{loading=null}})();
async function enter(user){
 const email=(user.email||'').toLowerCase();
 let m,st;try{m=await io(()=>sb.from('members').select('email,role').eq('email',email));st=m.length&&await io(()=>sb.from('settings').select('*'))}catch{return drawAuth('offline')}
 if(!m.length)return drawAuth('stranger',email);
 me=email;role=m[0].role;document.body.className='';
 if(CUR.includes(st[0]?.currency))cur=st[0].currency;
 if(!st[0]?.timezone)sb.from('settings').update({timezone:Intl.DateTimeFormat().resolvedOptions().timeZone}).eq('id',true).then(()=>{});
 route();await loadAll();
 const ch=sb.channel('crm');
 for(const k of KINDS)ch.on('postgres_changes',{event:'*',schema:'public',table:k},p=>{if(!p.new?.id)return;
  if(k==='activities'&&p.eventType==='INSERT'&&p.new.type==='Website')toast('New website enquiry');local(k,p.new)});
 ch.subscribe(s=>{const was=live;live=s==='SUBSCRIBED';if(live&&!was)loadAll()});
 setInterval(()=>{if(!live&&!document.hidden)loadAll()},30000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadAll()});
 const old=new Date(Date.now()-30*864e5).toISOString();for(const k of KINDS)sb.from(k).delete().lt('deleted_at',old).then(()=>{});
}

/* ---------- sign in ---------- */
let mode='in';
function drawAuth(m,extra=''){mode=m;document.body.className='out';
 const T={in:'Sign in',up:'Create account',forgot:'Reset password',new:'Choose a new password',stranger:'No access yet',offline:'Can’t connect'};
 const mail='<label>Email<input id="a-mail" type="email" required autocomplete="username"></label>',pw=n=>`<label>Password<input id="a-pw" type="password" required minlength="${n?10:1}" autocomplete="${n?'new':'current'}-password"></label>`;
 const link=(id,t)=>`<button type="button" class="link" style="text-decoration:underline" data-act="mode" data-id="${id}">${t}</button>`;
 $('main').innerHTML=`<div class="auth"><h1>${T[m]}</h1>`+(m==='stranger'?`<p>${esc(extra)} is not on this CRM’s team list. Ask the owner to add you, then reload this page.</p><p class="row"><button data-act="signout">Sign out</button></p>`:m==='offline'?'<p>The CRM could not be reached. Check your connection and reload the page.</p>':
 `<form id="auth">${m!=='new'?mail:''}${m!=='forgot'?pw(m!=='in'):''}${m==='up'||m==='new'?'<small>At least 10 characters.</small>':''}<button class="go" id="a-go">${m==='forgot'?'Email me a link':m==='new'?'Save password':T[m]}</button><p id="a-msg" role="alert"></p></form><p class="row" style="gap:20px">${m==='in'?link('up','Create account')+link('forgot','Forgot password?'):m==='new'?'':link('in','Back to sign in')}</p>`)+'</div>'}
async function auth(e){e.preventDefault();const msg=$('a-msg'),b=$('a-go'),email=$('a-mail')?.value.trim(),password=$('a-pw')?.value,back={redirectTo:location.origin+location.pathname};b.disabled=true;msg.textContent='';
 try{const A=sb.auth,m=mode,{data,error}=m==='in'?await A.signInWithPassword({email,password}):m==='up'?await A.signUp({email,password,options:{emailRedirectTo:back.redirectTo}}):m==='forgot'?await A.resetPasswordForEmail(email,back):await A.updateUser({password});
  if(error)msg.textContent=error.code==='invalid_credentials'?'That email and password don’t match.':error.code==='email_not_confirmed'?'Confirm your email first. Check your inbox for the link.':error.message||'That did not work. Please try again.';
  else if(m==='forgot')msg.textContent='If that email has an account, a reset link is on its way.';
  else if(m==='up'&&!data.session)msg.textContent='Check your inbox and click the link to confirm your email.';
  else enter(data.user||data.session.user);
 }catch{msg.textContent='The CRM could not be reached. Please try again.'}finally{b.disabled=false}}
async function start(){
 if(!CFG.url||!CFG.key){$('main').innerHTML='<div class="auth"><h1>Not connected</h1><p>Add your Supabase URL and publishable key to config.js.</p></div>';return}
 const recovering=/type=recovery/.test(location.hash);
 sb=supabase.createClient(CFG.url,CFG.key);
 const{data}=await sb.auth.getSession();
 if(recovering&&data.session)drawAuth('new');else if(data.session)enter(data.session.user);else drawAuth('in');
}
start();
}
