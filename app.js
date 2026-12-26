const $=document.querySelector.bind(document);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const hoje=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bahia'}).format(new Date());
const add=(d,n)=>new Date(Date.parse(d+'T12:00Z')+n*864e5).toISOString().slice(0,10);
const wd=d=>new Date(d+'T12:00Z').getUTCDay(), br=d=>d?d.split('-').reverse().join('/'):'';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const DIAS=['D','S','T','Q','Q','S','S'];
function inicial(){
 const habits=['Acordar às 5h','Dormir cedo e o suficiente','Ler a Bíblia','Orar','Treinar','Alimentar-me bem','Beber água','Estudar inglês','Estudar para o SAT','Estudar para a OBMEP','Revisar conteúdos escolares','Ler livros','Arrumar o quarto','Reduzir redes sociais','Projetos pessoais','Planejar o próximo dia'].map(n=>({id:uid(),n,days:[0,1,2,3,4,5,6],log:{}}));
 const M={'Acadêmica':'Passar de ano com média 10|Medalha de ouro na OBMEP|1600 no SAT|Atividades extracurriculares|Melhorar o desempenho escolar|Materiais e equipamentos de estudo','Inglês e projetos':'Melhorar a fluência em inglês|Criar comunidade de estudantes de inglês|App para a comunidade|Projetos de Ciência da Computação','Saúde':'Ganhar massa muscular com saúde|Melhorar o condicionamento|Rotina de exercícios|Melhorar a alimentação|Cuidar do sono','Espiritualidade':'Continuar ajudando na igreja|Frequentar os cultos|Ler a Bíblia regularmente|Rotina de oração|Cumprir compromissos na igreja','Finanças':'Fonte de renda extra|Economizar dinheiro|Comprar equipamentos de estudo|Reformar meu quarto','Pessoal':'Ser mais disciplinado|Ser mais comprometido|Melhorar a organização|Ser gentil e confiável|Cultivar boas amizades|Relacionamentos saudáveis e recíprocos|Rotina matinal'};
 const goals=Object.entries(M).flatMap(([c,s])=>s.split('|').map(n=>({id:uid(),n,c,cur:0,max:n=='1600 no SAT'?1600:100,u:n=='1600 no SAT'?'pontos':'%'})));
 return{...vazios(),nome:'',tema:'beige',acordar:'05:00',dormir:'20:30',tasks:[],events:[],habits,goals}
}
let S,DB,sel=hoje();
const idb=(mode,fn)=>new Promise((ok,no)=>{const t=DB.transaction('s',mode),r=fn(t.objectStore('s'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)});
const save=()=>idb('readwrite',s=>s.put(S,'d')).catch(()=>alert('Não foi possível salvar. Exporte um backup.'));
function xp(dia){const ok=d=>d&&(!dia||d==dia);
 return S.tasks.filter(t=>ok(t.done)).length*10+S.habits.reduce((a,h)=>a+Object.keys(h.log).filter(ok).length*5,0)+S.goals.filter(g=>ok(g.done)).length*100+S.sessoes.filter(x=>x.foco&&ok(x.d)).length*15}
function seq(h){let d=hoje(),n=0;if(!h.log[d])d=add(d,-1);for(let i=0;i<730;i++,d=add(d,-1)){if(!h.days.includes(wd(d)))continue;if(!h.log[d])break;n++}return n}
const btn=(a,id,txt,c='')=>`<button type="button" data-a="${a}" data-id="${id}" class="${c}">${txt}</button>`;
const card=(t,b)=>`<section><h2>${t}</h2>${b}</section>`;
function tarefas(){const l=S.tasks.filter(t=>t.d==sel||(!t.done&&t.d<sel&&sel==hoje())).sort((a,b)=>(a.h||'99').localeCompare(b.h||'99')),f=l.filter(t=>t.done).length;
 return card(sel==hoje()?'Meu dia':'Dia '+br(sel),`<progress value="${f}" max="${l.length||1}"></progress><small>${f} de ${l.length} concluídas</small>`+(l.map(t=>`<div class="row">${btn('task',t.id,t.done?'✓':'','dot '+(t.done?'on':''))}<span>${esc(t.t)}<br><small>${br(t.d)} ${t.h||''} ${t.p}</small></span>${btn('edit','tasks:'+t.id,'Editar')}${btn('del','tasks:'+t.id,'Excluir')}</div>`).join('')||'<p>Nenhuma tarefa. Adicione a primeira abaixo.</p>')+`<form data-f="tasks"><input name="t" placeholder="Nova tarefa" required><input name="d" type="date" value="${sel}" required><input name="h" type="time"><select name="p"><option>Normal</option><option>Alta</option><option>Baixa</option></select><button class="p">Adicionar tarefa</button></form>`)}
function semana(){const ini=add(sel,-wd(sel));return[0,1,2,3,4,5,6].map(i=>add(ini,i))}
function habitos(){const w=semana();return card('Meus hábitos',`<p><small>Semana de ${br(w[0])}</small></p>`+S.habits.map(h=>{const plan=w.filter(d=>h.days.includes(wd(d))),f=plan.filter(d=>h.log[d]).length;
 return`<div style="padding:8px 0;border-bottom:1px solid var(--ln)"><div class="row" style="border:0"><span>${esc(h.n)}<br><small>${f}/${plan.length} na semana, sequência: ${seq(h)}</small></span>${btn('days',h.id,'Dias')}${btn('edit','habits:'+h.id,'Editar')}${btn('del','habits:'+h.id,'Excluir')}</div><div class="week">${w.map(d=>`<div><small>${DIAS[wd(d)]}</small><br><button data-a="hab" data-id="${h.id}" data-d="${d}" aria-label="${br(d)}" class="dot ${h.log[d]?'on':''}" ${d>hoje()?'disabled':''} style="opacity:${h.days.includes(wd(d))?1:.35}">${h.log[d]?'✓':''}</button></div>`).join('')}</div></div>`}).join('')+`<form data-f="habits"><input name="n" placeholder="Novo hábito" required><button class="p">Adicionar hábito</button></form>`)}
function metas(){return card('Metas de 2027',S.goals.map(g=>`<div class="row"><span>${esc(g.n)}<br><small>${esc(g.c)}: ${g.cur} de ${g.max} ${esc(g.u)}</small><progress value="${g.cur}" max="${g.max}"></progress></span>${btn('prog',g.id,'Atualizar')}${btn('edit','goals:'+g.id,'Editar')}${btn('del','goals:'+g.id,'Excluir')}</div>`).join('')+`<form data-f="goals"><input name="n" placeholder="Nova meta" required><input name="c" placeholder="Categoria" required><input name="max" type="number" min="1" placeholder="Valor desejado" required><input name="u" placeholder="Unidade"><button class="p">Adicionar meta</button></form>`)}
function agenda(){const w=semana(),C=['Escola','Trabalho','Igreja','Inglês','SAT','OBMEP','Saúde e treino','Projetos pessoais','Lazer','Descanso'];
 return card('Semana',btn('nav',-7,'Semana anterior')+' '+btn('nav',7,'Próxima semana')+w.map(d=>{const ev=[...S.events.filter(e=>e.d==d),...S.tasks.filter(t=>t.d==d&&t.h).map(t=>({t:t.t,i:t.h,c:'Tarefa'}))].sort((a,b)=>a.i.localeCompare(b.i));
 return`<div class="row">${btn('dia',d,DIAS[wd(d)]+' '+br(d).slice(0,5),d==sel?'p':'')}<span>${ev.map(e=>`${e.i}${e.f?'–'+e.f:''} ${esc(e.t)} <small>${e.c}${e.f&&ev.some(o=>o!==e&&o.f&&o.i<e.f&&e.i<o.f)?', conflito de horário':''}</small> ${e.id?btn('del','events:'+e.id,'Excluir'):''}`).join('<br>')||'<small>Livre</small>'}</span></div>`}).join('')+`<form data-f="events"><input name="t" placeholder="Compromisso" required><input name="d" type="date" value="${sel}" required><label>Início <input name="i" type="time" required></label><label>Fim <input name="f" type="time" required></label><select name="c">${C.map(c=>`<option>${c}</option>`).join('')}</select><button class="p">Adicionar compromisso</button></form>`)}
function ajustes(){const min=s=>{const[h,m]=s.split(':');return h*60+ +m},sono=(min(S.acordar)-min(S.dormir)+1440)%1440/60;
 return card('Preferências',`<p><label>Nome <input data-s="nome" value="${esc(S.nome)}"></label></p><p><label>Tema <select data-s="tema">${[['beige','Bege'],['sage','Sálvia'],['ocean','Oceano'],['dark','Escuro']].map(([v,n])=>`<option value="${v}" ${S.tema==v?'selected':''}>${n}</option>`).join('')}</select></label></p><p><label>Acordar <input type="time" data-s="acordar" value="${S.acordar}"></label> <label>Dormir <input type="time" data-s="dormir" value="${S.dormir}"></label></p><p>${sono.toFixed(1)} h de sono.${sono<8?' <b>Atenção: menos de 8 horas. Tente dormir mais cedo.</b>':''}</p>`)+card('Seus dados',`<p>Ficam só neste aparelho. Faça backups com frequência.</p>${btn('exp','','Exportar backup','p')} <p><label>Importar backup <input type="file" id="imp" accept=".json"></label></p>`)}
function render(){const p=location.hash.slice(1)||'inicio',T=hoje(),ano=T.slice(0,4),n=Math.round((Date.parse(T)-Date.parse(ano+'-01-01'))/864e5)+1,X=xp(),H=+new Intl.DateTimeFormat('en-GB',{timeZone:'America/Bahia',hour:'2-digit',hourCycle:'h23'}).format(new Date());
 document.documentElement.dataset.t=S.tema;
 const tempo=ano<'2027'?`Faltam ${Math.round((Date.parse('2027-01-01')-Date.parse(T))/864e5)} dias para 2027`:ano=='2027'?`Dia ${n} de 365, ${(n/365*100).toFixed(1)}% do ano`:'2027 concluído';
 const pts=card('Pontuação',`<div class="big">${xp(T)}</div>XP hoje<p>${X} XP no total, nível ${Math.floor(X/500)+1}</p><progress value="${X%500}" max="500"></progress><div class="week">${semana().map(d=>`<div><small>${DIAS[wd(d)]}</small><br>${xp(d)}</div>`).join('')}</div>`);
 const V={inicio:()=>tarefas()+pts+mod('counts')+habitos(),agenda:()=>agenda()+tarefas(),habitos,metas,ajustes,...Object.fromEntries(Object.entries(PAG).map(([k,v])=>[k,v[1]]))};
 $('#app').innerHTML=`<h1>Life 2027</h1><p>${H<12?'Bom dia':H<18?'Boa tarde':'Boa noite'}${S.nome?', '+esc(S.nome):''}. ${br(T)}. ${tempo}.</p><nav>${[['inicio','Visão geral'],['habitos','Hábitos'],['metas','Metas'],...Object.entries(PAG).map(([k,v])=>[k,v[0]]),['ajustes','Ajustes']].map(([k,v])=>`<a href="#${k}" class="${p==k?'on':''}">${v}</a>`).join('')}</nav><div class="grid">${(V[p]||V.inicio)()}</div>`}
const commit=()=>{save();render()};
document.addEventListener('submit',e=>{e.preventDefault();const k=e.target.dataset.f,o=Object.fromEntries(new FormData(e.target));o.id=uid();
 if(k=='events'&&o.f<=o.i)return alert('O fim precisa ser depois do início.');
 if(k=='habits')Object.assign(o,{days:[0,1,2,3,4,5,6],log:{}});if(k=='goals')Object.assign(o,{cur:0,max:+o.max});S[k].push(o);commit()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const{a,id,d}=b.dataset,f=k=>S[k].find(x=>x.id==id);
 if(a=='task'){const t=f('tasks');t.done=t.done?null:hoje()}
 else if(a=='hab'){const l=f('habits').log;l[d]?delete l[d]:l[d]=1}
 else if(a=='nav')sel=add(sel,+id);else if(a=='dia')sel=id;
 else if(a=='del'||a=='edit'){const[k,i]=id.split(':'),x=S[k].find(v=>v.id==i);
  if(a=='del'){if(!confirm('Excluir este item?'))return;S[k]=S[k].filter(v=>v!==x)}
  else{const c=k=='tasks'?'t':'n',v=prompt('Novo nome',x[c]);if(!v?.trim())return;x[c]=v.trim()}}
 else if(a=='prog'){const g=f('goals'),v=prompt(`Valor atual (0 a ${g.max})`,g.cur);if(v===null)return;const n=Number(v.replace(',','.'));if(!(n>=0&&n<=g.max))return alert('Valor inválido.');g.cur=n;g.done=n==g.max?g.done||hoje():null}
 else if(a=='days'){const h=f('habits'),v=prompt('Dias da semana: 0=dom, 1=seg … 6=sáb',h.days.join(''));if(v===null)return;const ds=[...new Set(v.match(/[0-6]/g))].map(Number);if(!ds.length)return alert('Escolha ao menos um dia.');h.days=ds}
 else if(a=='exp'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));l.download=`life2027-${hoje()}.json`;l.click();return}
 commit()});
document.addEventListener('change',async e=>{const t=e.target;if(t.dataset.s){S[t.dataset.s]=t.value||S[t.dataset.s];commit()}
 if(t.id=='imp'){try{const n=JSON.parse(await t.files[0].text());if(!['tasks','events','habits','goals'].every(k=>Array.isArray(n[k])))throw 0;
  if(confirm('Substituir os dados atuais pelo backup?')){S={...inicial(),...n};commit()}}catch{alert('Arquivo de backup inválido.')}}});
addEventListener('hashchange',render);
const r=indexedDB.open('life2027',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');
r.onerror=()=>$('#app').textContent='Não foi possível abrir o armazenamento. Saia da navegação privada e tente de novo.';
r.onsuccess=async()=>{DB=r.result;try{S=await idb('readonly',s=>s.get('d'))}catch{return r.onerror()}S={...inicial(),...S};save();render();navigator.storage?.persist?.()};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
