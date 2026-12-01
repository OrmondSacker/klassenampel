// Lesson plans belong to the existing task module and travel with a saved view.
(() => {
  'use strict';
  const $=id=>document.getElementById(id), key='klassenampel-lesson-phases';
  const dialog=$('phaseDialog'), works=['silent','pair','group','plenum'];
  let plan={version:1,items:[],active:-1}, draft=[], selected=-1, applying=false;
  const fields={name:$('phaseName'),task:$('phaseTask'),work:$('phaseWork'),followUp:$('phaseFollowUp'),minutes:$('phaseMinutes')};
  const newId=()=>globalThis.crypto?.randomUUID?.()??'phase-'+Date.now()+'-'+Math.random().toString(36).slice(2);
  function sanitize(value) {
    const seen=new Set(), items=Array.isArray(value?.items)?value.items.slice(0,30).filter(p=>p&&typeof p==='object').map((p,i)=>{
      let id=typeof p.id==='string'?p.id.slice(0,100):newId();
      if(seen.has(id))id=newId();seen.add(id);
      return {id,name:typeof p.name==='string'?p.name.slice(0,80):'Phase '+(i+1),task:typeof p.task==='string'?p.task.slice(0,2000):'',work:works.includes(p.work)?p.work:'silent',followUp:typeof p.followUp==='string'?p.followUp.slice(0,2000):'',minutes:Number.isInteger(p.minutes)?Math.max(0,Math.min(180,p.minutes)):0};
    }):[];
    return {version:1,items,active:Number.isInteger(value?.active)&&value.active>=0&&value.active<items.length?value.active:-1};
  }
  function persist(){try{localStorage.setItem(key,JSON.stringify(plan));}catch{$('phaseEditorStatus').textContent='Speicherung im Browser nicht möglich. Bitte die Ansicht als HTML exportieren.';}}
  function render(){
    const current=plan.items[plan.active], hasPlan=plan.items.length>0;
    $('phaseCurrent').textContent=current?(plan.active+1)+' / '+plan.items.length+' · '+(current.name.trim()||'Phase '+(plan.active+1)):hasPlan?'Ablauf · '+plan.items.length+' Phasen':'Phasen vorbereiten';
    $('phaseCurrent').title='Phasenplan bearbeiten';
    $('phaseCurrent').setAttribute('aria-label',current?'Aktuelle Phase: '+current.name+'. Phasenplanung öffnen.':'Unterrichtsphasen vorbereiten');
    $('phasePrevious').hidden=$('phaseNext').hidden=!hasPlan;
    $('phasePrevious').disabled=plan.active<=0;
    $('phaseNext').disabled=plan.active===plan.items.length-1;
    $('phaseNext').title=plan.active<0?'Erste Phase starten':plan.active===plan.items.length-1?'Letzte Phase erreicht':'Nächste Phase';
  }
  function capture(){
    if(applying||!plan.items[plan.active])return;
    Object.assign(plan.items[plan.active],{task:$('taskText').value,work:$('work').value,followUp:$('followUpTask').value});
  }
  function applyContent(phase){
    applying=true;
    try{
      $('taskText').value=phase.task;$('taskText').dispatchEvent(new Event('input'));
      $('followUpTask').value=phase.followUp;$('followUpTask').dispatchEvent(new Event('input'));
      $('work').value=phase.work;$('work').dispatchEvent(new Event('change'));
    }finally{applying=false;}
  }
  function activate(index){
    if(!Number.isInteger(index)||!plan.items[index])return;
    capture();plan.active=index;const phase=plan.items[index];applyContent(phase);
    if(phase.minutes>0){$('countdownMinutes').value=phase.minutes;$('countdownMinutes').dispatchEvent(new Event('change'));}
    render();persist();
    $('announcement').textContent='Phase '+(index+1)+': '+(phase.name||'Phase')+'.';
  }
  function changed(){if(applying)return;capture();persist();}
  $('taskText').addEventListener('input',changed);$('followUpTask').addEventListener('input',changed);$('work').addEventListener('change',changed);
  function editor(){
    const item=draft[selected];
    $('phaseList').replaceChildren(...draft.map((p,i)=>new Option((i+1)+' · '+(p.name.trim()||'Phase '+(i+1)),String(i))));
    $('phaseList').value=String(selected);$('phaseFields').disabled=!item;
    for(const [name,field]of Object.entries(fields))field.value=item?item[name]:name==='work'?'silent':name==='minutes'?0:'';
    $('phaseAdd').disabled=draft.length>=30;
    for(const id of ['phaseDuplicate','phaseDelete','phaseStart'])$(id).disabled=!item||(id==='phaseDuplicate'&&draft.length>=30);
    $('phaseUp').disabled=selected<=0;$('phaseDown').disabled=selected<0||selected>=draft.length-1;
  }
  function open(){
    capture();draft=structuredClone(plan.items);selected=plan.active>=0?plan.active:draft.length?0:-1;
    $('workspaceMenu').hidden=true;$('menuToggle').setAttribute('aria-expanded','false');
    editor();dialog.showModal();(draft.length?$('phaseName'):$('phaseAdd')).focus();
  }
  $('phaseSetup').onclick=$('phaseCurrent').onclick=open;
  $('phasePrevious').onclick=()=>activate(plan.active-1);
  $('phaseNext').onclick=()=>activate(plan.active+1);
  $('phaseList').onchange=()=>{selected=Number($('phaseList').value);editor();};
  for(const [name,field]of Object.entries(fields))field.addEventListener('input',()=>{
    if(!draft[selected])return;
    if(name==='minutes'&&!field.checkValidity())return;
    draft[selected][name]=name==='minutes'?Number(field.value):field.value;
    if(name==='name')$('phaseList').options[selected].textContent=(selected+1)+' · '+(field.value.trim()||'Phase '+(selected+1));
  });
  $('phaseAdd').onclick=()=>{
    if(draft.length>=30)return;
    draft.push({id:newId(),name:draft.length?'Phase '+draft.length:'Einstieg',task:'',work:'silent',followUp:'',minutes:0});
    selected=draft.length-1;editor();$('phaseName').focus();$('phaseName').select();
  };
  $('phaseDuplicate').onclick=()=>{if(!draft[selected]||draft.length>=30)return;draft.splice(selected+1,0,{...draft[selected],id:newId(),name:(draft[selected].name+' – Kopie').slice(0,80)});selected++;editor();};
  $('phaseDelete').onclick=()=>{if(!draft[selected])return;draft.splice(selected,1);selected=Math.min(selected,draft.length-1);editor();};
  function move(direction){const next=selected+direction;if(next<0||next>=draft.length)return;[draft[selected],draft[next]]=[draft[next],draft[selected]];selected=next;editor();}
  $('phaseUp').onclick=()=>move(-1);$('phaseDown').onclick=()=>move(1);
  function commit(start){
    if(!$('phaseFields').disabled&&!fields.minutes.reportValidity())return;
    const activeId=plan.items[plan.active]?.id;
    plan=sanitize({items:draft,active:draft.findIndex(p=>p.id===activeId)});
    if(start){plan.active=-1;activate(selected);}
    else {if(plan.items[plan.active])applyContent(plan.items[plan.active]);render();persist();}
    dialog.close();
  }
  $('phaseSave').onclick=()=>commit(false);$('phaseStart').onclick=()=>commit(true);
  $('phaseClose').onclick=$('phaseCancel').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{$('phaseCurrent').focus();});
  dialog.removeAttribute('open');
  window.lessonPhases={
    snapshot:()=>{capture();return structuredClone(plan);},
    restore:value=>{plan=sanitize(value);render();persist();if(dialog.open)dialog.close();}
  };
  let initial=window.initialLessonPhases;
  if(initial===undefined)try{initial=JSON.parse(localStorage.getItem(key)||'null');}catch{}
  plan=sanitize(initial);render();
})();
