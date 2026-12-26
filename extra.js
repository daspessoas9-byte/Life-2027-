const H=(n,l,t='text',o)=>({n,l,t,o});
const DT=H('d','Data','date');
const MOD={
 counts:['Contagem regressiva',[H('t','Evento'),DT]],
 notas:['Notas da escola',[H('m','Matéria'),H('a','Avaliação'),H('v','Nota (0 a 10)','number','0:10')]],
 sessoes:['Sessões de estudo',[DT,H('a','Área','select',['Escola','SAT Math','SAT Reading and Writing','OBMEP','Speaking','Listening','Reading','Writing','Grammar','Vocabulary','Shadowing']),H('min','Minutos','number','1:600'),H('x','Atividade')]],
 simulados:['Simulados e erros',[DT,H('a','Prova','select',['SAT','OBMEP','Escola']),H('v','Pontuação ou acertos','number','0:1600'),H('x','Erros e o que revisar','area')]],
 treinos:['Treinos',[DT,H('e','Exercício'),H('s','Séries','number','1:50'),H('r','Repetições','number','1:500')]],
 saude:['Registro diário',[DT,H('ag','Copos de água','number','0:30'),H('so','Horas de sono','number','0:24'),H('en','Energia (1 a 5)','number','1:5'),H('x','Alimentação e observações','area')]],
 fe:['Vida espiritual',[DT,H('k','Tipo','select',['Culto (presença)','Compromisso na igreja','Escala','Leitura bíblica','Oração','Pedido de oração','Sermão','Reflexão']),H('x','Anotações','area')]],
 lanc:['Receitas e despesas',[DT,H('k','Tipo','select',['Despesa','Receita','Salário','Renda extra']),H('c','Categoria ou descrição'),H('v','Valor (R$)','number','0.01:9999999')]],
 cofres:['Metas de economia e compras',[H('t','Item'),H('alvo','Valor necessário (R$)','number','1:9999999'),H('tem','Já guardado (R$)','number','0:9999999'),DT]],
 freelas:['Renda extra: clientes',[H('t','Cliente'),H('x','Serviço'),H('v','Valor (R$)','number','0:9999999'),H('k','Pagamento','select',['Pendente','Recebido'])]],
 kanban:['Projetos',[H('p','Projeto','select',['Comunidade de inglês','App da comunidade','Atividades extracurriculares','Reforma do quarto','Renda extra']),H('t','Tarefa'),H('x','Notas ou link')]],
 diario:['Diário',[DT,H('hu','Humor','select',['Ótimo','Bom','Neutro','Difícil']),H('a','Como foi meu dia','area'),H('b','O que aprendi','area'),H('c','Pelo que sou grato','area'),H('e','O que posso melhorar','area')]]
};
const vazios=()=>Object.fromEntries(Object.keys(MOD).map(k=>[k,[]]));
const COL=['Ideias','A fazer','Em andamento','Em revisão','Concluído'];
const R=v=>(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function campo(f){const a=`name="${f.n}" aria-label="${f.l}"`;
 if(f.t=='select')return`<select ${a}>${f.o.map(o=>`<option>${o}</option>`).join('')}</select>`;
 if(f.t=='area')return`<textarea ${a} placeholder="${f.l}" rows="3" style="width:100%;font:inherit;background:var(--card);color:var(--tx)"></textarea>`;
 if(f.t=='number'){const[min,max]=f.o.split(':');return`<input ${a} type="number" step="any" min="${min}" max="${max}" placeholder="${f.l}" required>`}
 return`<input ${a} type="${f.t}" ${f.t=='date'?`value="${hoje()}"`:`placeholder="${f.l}"`} ${f.n=='x'?'':'required'}>`}
function linha(k,x){let t=MOD[k][1].filter(f=>x[f.n]).map(f=>f.t=='date'?br(x[f.n]):(f.t=='area'?f.l+': ':'')+esc(x[f.n])).join(' · '),m='';
 if(k=='counts'){const n=Math.round((Date.parse(x.d)-Date.parse(hoje()))/864e5);t+=`<br><b>${n>0?'Faltam '+n+' dias':n?'Já passou':'É hoje'}</b>`}
 if(k=='cofres'){t+=`<br><progress value="${+x.tem}" max="${+x.alvo}"></progress>`;m=btn('guardar',x.id,'Atualizar valor')}
 if(k=='kanban')m=btn('mover',x.id,'Avançar')+btn('voltar',x.id,'Voltar');
 return`<div class="row"><span>${t}</span>${m}${btn('del',k+':'+x.id,'Excluir')}</div>`}
function mod(k){const l=[...S[k]].sort((a,b)=>(b.d||'').localeCompare(a.d||''));let topo='',corpo=l.map(x=>linha(k,x)).join('');
 if(k=='notas')topo=[...new Set(l.map(x=>x.m))].map(m=>{const v=l.filter(x=>x.m==m);return`<p>${esc(m)}: média <b>${(v.reduce((a,x)=>a+ +x.v,0)/v.length).toFixed(1)}</b></p>`}).join('');
 if(k=='lanc'){const s=l.filter(x=>x.d.slice(0,7)==hoje().slice(0,7)).reduce((a,x)=>a+(x.k=='Despesa'?-x.v:+x.v),0);topo=`<p>Saldo do mês: <b>${R(s)}</b></p>`}
 if(k=='kanban')corpo=COL.map((c,i)=>`<h3>${c}</h3>`+l.filter(x=>(x.col||0)==i).map(x=>linha(k,x)).join('')).join('');
 return card(MOD[k][0],topo+(corpo||'<p>Nada registrado ainda.</p>')+`<form data-f="${k}">${MOD[k][1].map(campo).join('')}<button class="p">Adicionar</button></form>`)}
let fim=0;
const relogio=()=>{const s=Math.max(0,Math.ceil((fim-Date.now())/1000));return fim?String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0'):'25:00'};
const pomo=()=>card('Foco (Pomodoro)',`<div class="big" id="rel">${relogio()}</div><input id="pm" type="number" min="1" max="120" value="25" aria-label="Minutos"> ${btn('foco','',fim?'Cancelar':'Iniciar foco','p')}`);
let dur=25;
setInterval(()=>{if(!fim)return;const el=$('#rel');if(el)el.textContent=relogio();if(Date.now()>=fim){fim=0;S.sessoes.push({id:uid(),d:hoje(),a:'Escola',min:dur,x:'Foco',foco:1});commit();alert('Sessão concluída.')}},500);
function mes(){const m=sel.slice(0,7),ini=m+'-01',dias=new Date(+m.slice(0,4),+m.slice(5),0).getDate();
 let g=DIAS.map(d=>`<small>${d}</small>`).join('')+'<div></div>'.repeat(wd(ini));
 for(let i=0;i<dias;i++){const d=add(ini,i),n=S.events.filter(e=>e.d==d).length+S.tasks.filter(t=>t.d==d).length;g+=`<button type="button" data-a="dia" data-id="${d}" class="${d==sel?'p':''}" style="padding:4px">${i+1}<br><small>${n||'–'}</small></button>`}
 return card('Mês '+br(m),btn('mes',-1,'Mês anterior')+' '+btn('mes',1,'Próximo mês')+`<div class="week">${g}</div>`)}
function stats(){const min=S.sessoes.reduce((a,x)=>a+ +x.min,0),v=[...Array(14)].map((_,i)=>xp(add(hoje(),i-13))),top=Math.max(1,...v);
 const mapa=[...Array(365)].map((_,i)=>{const d=add('2027-01-01',i),n=S.habits.filter(h=>h.log[d]).length;return`<i title="${br(d)}: ${n}" style="width:9px;height:9px;background:${n?'var(--ac)':'var(--ln)'};opacity:${n?Math.min(1,.35+n/10):1}"></i>`}).join('');
 return card('Resumo',`<p>Horas estudadas: <b>${(min/60).toFixed(1)}</b></p><p>Tarefas concluídas: <b>${S.tasks.filter(t=>t.done).length}</b></p><p>Hábitos realizados: <b>${S.habits.reduce((a,h)=>a+Object.keys(h.log).length,0)}</b></p><p>Metas concluídas: <b>${S.goals.filter(g=>g.done).length}</b></p>`)+card('XP nos últimos 14 dias',`<div style="display:flex;gap:4px;height:120px;align-items:flex-end">${v.map(x=>`<div title="${x} XP" style="flex:1;height:${x/top*100}%;background:var(--ac)"></div>`).join('')}</div>`)+card('Hábitos em 2027',`<div style="display:grid;grid-template-rows:repeat(7,9px);grid-auto-flow:column;gap:2px;overflow-x:auto">${mapa}</div>`)}
const PAG={agenda:['Calendário',()=>mes()+agenda()+tarefas()],estudos:['Estudos',()=>pomo()+mod('sessoes')+mod('notas')+mod('simulados')],saude:['Saúde',()=>mod('saude')+mod('treinos')],fe:['Espiritualidade',()=>mod('fe')],financas:['Finanças',()=>mod('lanc')+mod('cofres')+mod('freelas')],projetos:['Projetos',()=>mod('kanban')],diario:['Diário',()=>mod('diario')],stats:['Estatísticas',stats]};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const{a,id}=b.dataset;
 if(a=='mes'){const[y,m]=sel.split('-');sel=new Date(Date.UTC(+y,+m-1+ +id,1)).toISOString().slice(0,10)}
 else if(a=='foco'){dur=Math.min(120,Math.max(1,+$('#pm').value||25));fim=fim?0:Date.now()+dur*6e4}
 else if(a=='mover'||a=='voltar'){const x=S.kanban.find(v=>v.id==id);x.col=Math.min(4,Math.max(0,(x.col||0)+(a=='mover'?1:-1)))}
 else if(a=='guardar'){const x=S.cofres.find(v=>v.id==id),v=prompt('Total guardado (R$)',x.tem);if(v===null)return;const n=Number(v.replace(',','.'));if(!(n>=0))return alert('Valor inválido.');x.tem=n}
 else return;commit()});
