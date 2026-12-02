// Lesson plans belong to the existing task module and travel with a saved view.
(() => {
  'use strict';
  const $=id=>document.getElementById(id), key='klassenampel-lesson-phases';
  const dialog=$('phaseDialog'), works=['silent','pair','group','plenum'];
  let plan={version:1,name:'',items:[],active:-1}, draft=[], selected=-1, applying=false,draftOverview={enabled:true,text:''};
  const libraryKey='klassenampel-plan-library';let library=[],currentSavedId=null,undoLesson=null;
  const fields={name:$('phaseName'),task:$('phaseTask'),work:$('phaseWork'),followUp:$('phaseFollowUp'),minutes:$('phaseMinutes')};
  const newId=()=>globalThis.crypto?.randomUUID?.()??'phase-'+Date.now()+'-'+Math.random().toString(36).slice(2);
  function sanitize(value) {
    const seen=new Set(), items=Array.isArray(value?.items)?value.items.slice(0,30).filter(p=>p&&typeof p==='object').map((p,i)=>{
      let id=typeof p.id==='string'?p.id.slice(0,100):newId();
      if(seen.has(id))id=newId();seen.add(id);
      return {id,name:typeof p.name==='string'?p.name.slice(0,80):'Phase '+(i+1),task:typeof p.task==='string'?p.task.slice(0,2000):'',work:works.includes(p.work)?p.work:'silent',followUp:typeof p.followUp==='string'?p.followUp.slice(0,2000):'',autoNext:p.autoNext===true,minutes:Number.isInteger(p.minutes)?Math.max(0,Math.min(180,p.minutes)):0};
    }):[];
    return {version:1,name:typeof value?.name==='string'?value.name.slice(0,80):'',overview:{enabled:value?.overview?.enabled!==false,text:typeof value?.overview?.text==='string'?value.overview.text.slice(0,2000):''},items,active:Number.isInteger(value?.active)&&value.active>=0&&value.active<items.length?value.active:-1};
  }
  function persist(){try{localStorage.setItem(key,JSON.stringify({...plan,libraryId:currentSavedId}));}catch{$('phaseEditorStatus').textContent='Speicherung im Browser nicht möglich. Bitte die Ansicht als HTML exportieren.';}}
  function render(){
    const current=plan.items[plan.active], hasPlan=plan.items.length>0;
    $('phaseJump').replaceChildren(new Option('Ablauf · '+plan.items.length+' Phasen','-1'),...plan.items.map((p,i)=>new Option((i+1)+' / '+plan.items.length+' · '+(p.name.trim()||'Phase '+(i+1)),String(i))));$('phaseJump').value=String(plan.active);$('phaseJump').hidden=!hasPlan;$('phaseBar').dataset.planned=String(hasPlan);
    $('phaseCurrent').textContent=hasPlan?'Bearbeiten':'Phasen anlegen';
    $('phaseBar').hidden=!hasPlan;
    $('phaseCurrent').title='Phasenplan bearbeiten';
    $('phaseCurrent').setAttribute('aria-label',current?'Aktuelle Phase: '+current.name+'. Phasenplanung öffnen.':'Unterrichtsphasen vorbereiten');
    $('phasePrevious').hidden=$('phaseNext').hidden=!hasPlan;
    $('phasePrevious').disabled=plan.active<=(plan.overview.enabled?-1:0);
    $('phaseNext').disabled=plan.active===plan.items.length-1;
    $('lessonPlanReset').disabled=!hasPlan;
    $('lessonPlanSelect').replaceChildren(new Option('Plan laden …',''),...library.map(entry=>new Option(entry.name,entry.id)));$('lessonPlanSelect').value=currentSavedId||'';
    const overview=hasPlan&&plan.active===-1&&plan.overview.enabled;
    $('taskModule').dataset.overview=String(overview);$('taskLabel').textContent=overview?'Ablauf':'Eure Aufgabe';
    for(const [edge,normal]of [['phaseEdgePrevious','phasePrevious'],['phaseEdgeNext','phaseNext']]){$(edge).hidden=!hasPlan||$(normal).disabled;$(edge).disabled=$(normal).disabled;}
    $('timerAutoNext').disabled=!current||plan.active===plan.items.length-1;$('timerAutoNext').checked=current?.autoNext===true;
    $('phaseNext').title=plan.active<0?'Erste Phase starten':plan.active===plan.items.length-1?'Letzte Phase erreicht':'Nächste Phase';
  }
  function capture(){
    if(applying)return;
    if(plan.active===-1&&plan.items.length&&plan.overview.enabled){const value=$('taskText').value;if(value!==overviewText())plan.overview.text=value.slice(0,2000);return;}
    if(!plan.items[plan.active])return;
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
  function overviewText(){return plan.overview.text||plan.items.map((p,i)=>(i+1)+'. '+(p.name.trim()||'Phase '+(i+1))).join('\n');}
  function showOverview(){applyContent({task:overviewText(),followUp:'',work:$('work').value});}
  function activate(index,automatic=false,skipCapture=false){
    if(index===-1&&plan.overview.enabled&&plan.items.length){if(!skipCapture)capture();plan.active=-1;showOverview();render();persist();return;}
    if(!Number.isInteger(index)||!plan.items[index])return;
    if(!skipCapture)capture();plan.active=index;const phase=plan.items[index];applyContent(phase);
    if(!automatic&&phase.minutes>0){$('countdownMinutes').value=phase.minutes;$('countdownMinutes').dispatchEvent(new Event('change'));}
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
    $('phaseAutoNext').checked=item?.autoNext===true;$('phaseAutoNext').disabled=!item||selected===draft.length-1;
    $('phaseAutoAll').checked=draft.length>1&&draft.slice(0,-1).every(p=>p.autoNext);
    $('phaseAdd').disabled=draft.length>=30;
    for(const id of ['phaseDuplicate','phaseDelete','phaseStart'])$(id).disabled=!item||(id==='phaseDuplicate'&&draft.length>=30);
    $('phaseUp').disabled=selected<=0;$('phaseDown').disabled=selected<0||selected>=draft.length-1;
  }
  function open(){
    $('phasePreparation').open=true;
    capture();draft=structuredClone(plan.items);draftOverview=structuredClone(plan.overview);$('phaseOverviewEnabled').checked=draftOverview.enabled;$('phaseOverviewText').value=draftOverview.text;selected=plan.active>=0?plan.active:draft.length?0:-1;
    $('workspaceMenu').hidden=true;$('menuToggle').setAttribute('aria-expanded','false');
    editor();dialog.showModal();(draft.length?$('phaseName'):$('phaseAdd')).focus();
  }
  $('phaseCurrent').onclick=open;
  $('phaseJump').onchange=()=>{activate(Number($('phaseJump').value));render();};
  $('phasePrevious').onclick=()=>activate(plan.active-1);
  $('phaseEdgePrevious').onclick=()=>activate(plan.active-1);$('phaseEdgeNext').onclick=()=>activate(plan.active+1);
  $('taskText').addEventListener('pointermove',event=>{const r=$('taskText').getBoundingClientRect();$('taskText').classList.toggle('edge-left',event.clientX-r.left<40);$('taskText').classList.toggle('edge-right',r.right-event.clientX<40);});
  $('taskText').addEventListener('pointerleave',()=>{$('taskText').classList.remove('edge-left','edge-right');});
  $('timerAutoNext').onchange=()=>{const p=plan.items[plan.active];if(p){p.autoNext=$('timerAutoNext').checked;persist();render();}};
  $('phaseOverviewEnabled').onchange=()=>draftOverview.enabled=$('phaseOverviewEnabled').checked;
  $('phaseOverviewText').oninput=()=>draftOverview.text=$('phaseOverviewText').value;
  $('phaseOverviewReset').onclick=()=>{draftOverview.text='';$('phaseOverviewText').value='';};
  $('phaseAutoNext').onchange=()=>{if(draft[selected])draft[selected].autoNext=$('phaseAutoNext').checked;editor();};
  $('phaseAutoAll').onchange=()=>{draft.forEach(p=>p.autoNext=$('phaseAutoAll').checked);editor();};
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
    draft.push({id:newId(),name:draft.length?'Phase '+draft.length:'Einstieg',task:'',work:'silent',followUp:'',minutes:0,autoNext:false});
    selected=draft.length-1;editor();$('phaseName').focus();$('phaseName').select();
  };
  $('phaseDuplicate').onclick=()=>{if(!draft[selected]||draft.length>=30)return;draft.splice(selected+1,0,{...draft[selected],id:newId(),name:(draft[selected].name+' – Kopie').slice(0,80)});selected++;editor();};
  $('phaseDelete').onclick=()=>{if(!draft[selected])return;draft.splice(selected,1);selected=Math.min(selected,draft.length-1);editor();};
  function move(direction){const next=selected+direction;if(next<0||next>=draft.length)return;[draft[selected],draft[next]]=[draft[next],draft[selected]];selected=next;editor();}
  $('phaseUp').onclick=()=>move(-1);$('phaseDown').onclick=()=>move(1);
  function commit(start){
    if(!$('phaseFields').disabled&&!fields.minutes.reportValidity())return;
    const activeId=plan.items[plan.active]?.id;
    plan=sanitize({name:plan.name,overview:draftOverview,items:draft,active:draft.findIndex(p=>p.id===activeId)});
    if(start){activate(selected,false,true);}
    else {if(plan.items[plan.active])applyContent(plan.items[plan.active]);else if(plan.overview.enabled&&plan.items.length)showOverview();render();persist();}
    dialog.close();
  }
  $('phaseSave').onclick=()=>commit(false);$('phaseStart').onclick=()=>commit(true);
  $('phaseClose').onclick=$('phaseCancel').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{$('phaseCurrent').focus();});
  dialog.removeAttribute('open');
  function planNotice(message){$('lessonPlanStatus').textContent=message;$('lessonPlanStatus').hidden=!message;}
  function rememberLesson(){undoLesson=structuredClone(window.classroomView.snapshot());$('lessonPlanUndo').hidden=false;}
  function replacePlan(value,id=null){
    rememberLesson();plan=sanitize(value);plan.active=-1;currentSavedId=id;
    if(plan.items.length){if(plan.overview.enabled){showOverview();render();persist();}else activate(0);}else {applyContent({task:'',followUp:'',work:$('work').value});render();persist();}
    $('lessonPlanSaveFields').hidden=true;if(dialog.open)dialog.close();
  }
  $('lessonPlanSelect').onchange=()=>{
    const entry=library.find(p=>p.id===$('lessonPlanSelect').value);if(!entry){render();return;}
    replacePlan({...entry.plan,name:entry.name},entry.id);planNotice('Plan „'+entry.name+'“ geladen.');
  };
  $('lessonPlanSave').onclick=()=>{
    $('lessonPlanSaveFields').hidden=!$('lessonPlanSaveFields').hidden;
    if(!$('lessonPlanSaveFields').hidden){$('lessonPlanName').value=plan.name;$('lessonPlanName').focus();}
  };
  $('lessonPlanName').onkeydown=event=>{
    if(event.key==='Enter'){event.preventDefault();$('lessonPlanConfirm').click();}
    if(event.key==='Escape')$('lessonPlanSaveFields').hidden=true;
  };
  $('lessonPlanConfirm').onclick=()=>{
    const name=$('lessonPlanName').value.trim().slice(0,80);
    if(!name){planNotice('Bitte einen Namen für den Plan eingeben.');$('lessonPlanName').focus();return;}
    capture();const existing=library.find(entry=>entry.name.toLocaleLowerCase()===name.toLocaleLowerCase());
    if(!existing&&library.length>=100){planNotice('Es sind bereits 100 Pläne gespeichert. Bitte einen vorhandenen Plan aktualisieren oder als Datei speichern.');return;}
    const id=existing?.id||newId(),entry={id,name,plan:sanitize({...plan,name,active:-1})};
    const next=existing?library.map(p=>p.id===id?entry:p):[...library,entry];
    try{localStorage.setItem(libraryKey,JSON.stringify({version:1,entries:next}));}
    catch{planNotice('Speichern nicht möglich: Browserspeicher voll oder gesperrt. Vorhandene Pläne bleiben erhalten.');return;}
    library=next;currentSavedId=id;plan.name=name;render();persist();$('lessonPlanSaveFields').hidden=true;planNotice('Plan „'+name+'“ gespeichert.');
  };
  $('lessonPlanReset').onclick=()=>{
    if(!plan.items.length)return;capture();const entry=library.find(p=>p.id===currentSavedId);
    replacePlan(entry?{...entry.plan,name:entry.name}:plan,entry?.id||null);
    planNotice(entry?'Gespeicherten Plan wiederhergestellt und von vorn begonnen.':'Plan von vorn begonnen.');
  };
  $('lessonPlanNew').onclick=()=>{replacePlan({version:1,name:'',items:[],active:-1});planNotice('Neuer leerer Plan. Gespeicherte Pläne bleiben erhalten.');};
  $('lessonPlanUndo').onclick=()=>{
    if(!undoLesson)return;const previous=undoLesson;undoLesson=null;applying=true;
    try{plan=sanitize(previous.phases);currentSavedId=library.some(p=>p.id===previous.phases?.libraryId)?previous.phases.libraryId:null;window.classroomView.restoreLesson(previous);}
    finally{applying=false;}
    render();persist();$('lessonPlanUndo').hidden=true;planNotice('Vorherigen Arbeitsplan wiederhergestellt.');
  };
  $('phaseExport').onclick=()=>{
    if(!$('phaseFields').disabled&&!fields.minutes.reportValidity())return;
    void window.classroomFiles.save(new Blob([window.lessonPhases.exportPlan()],{type:'application/json'}),'klassenampel-plan-'+(plan.name.replace(/[^a-zA-Z0-9äöüÄÖÜß_-]+/g,'-')||'unterricht')+'.json');
  };
  $('phaseImport').onclick=()=>$('phaseFile').click();
  $('phaseFile').onchange=async()=>{
    const file=$('phaseFile').files?.[0];$('phaseFile').value='';if(!file)return;
    try{
      if(file.size>1024*1024)throw Error();const value=JSON.parse(await file.text());
      if(value?.type!=='klassenampel-lesson-plan'||value.version!==1||value.plan?.version!==1||!Array.isArray(value.plan.items))throw Error();
      replacePlan({...value.plan,name:typeof value.name==='string'?value.name:value.plan.name});planNotice('Plan-Datei geladen. Mit Speichern zur Planauswahl hinzufügen.');
    }catch{$('phaseEditorStatus').textContent='Diese Datei ist kein gültiger KlassenAmpel-Plan oder zu groß.';planNotice('Plan-Datei konnte nicht geladen werden. Der Arbeitsplan bleibt erhalten.');}
  };
  try{
    const saved=JSON.parse(localStorage.getItem(libraryKey)||'null');
    if(saved?.version===1&&Array.isArray(saved.entries)){
      const ids=new Set();library=saved.entries.slice(0,100).filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string'&&Array.isArray(p.plan?.items)&&!ids.has(p.id)&&ids.add(p.id)).map(p=>({id:p.id,name:p.name.slice(0,80),plan:sanitize(p.plan)}));
    }
  }catch{}
  window.lessonPhases={
    onCountdownEnd:()=>{const current=plan.items[plan.active],next=plan.items[plan.active+1];if(!current?.autoNext||!next)return null;activate(plan.active+1,true);return next.minutes;},
    snapshot:()=>{capture();return {...structuredClone(plan),libraryId:currentSavedId};},
    prepareExport:clone=>{
      clone.querySelector('#lessonPlanSelect').replaceChildren(new Option('Plan laden …',''));
      clone.querySelector('#lessonPlanSaveFields').hidden=true;clone.querySelector('#lessonPlanName').removeAttribute('value');
      clone.querySelector('#lessonPlanStatus').textContent='';clone.querySelector('#lessonPlanStatus').hidden=true;clone.querySelector('#lessonPlanUndo').hidden=true;
      clone.querySelector('#phaseList').replaceChildren();
      clone.querySelector('#phaseOverviewText').value='';clone.querySelector('#phaseOverviewText').textContent='';
      for(const id of ['phaseName','phaseTask','phaseFollowUp','phaseMinutes']){const field=clone.querySelector('#'+id);field.value='';field.textContent='';field.removeAttribute('value');}
    },
    exportPlan:()=>JSON.stringify({type:'klassenampel-lesson-plan',version:1,name:plan.name,plan:sanitize({name:plan.name,overview:dialog.open?draftOverview:plan.overview,items:dialog.open?draft:plan.items,active:-1})},null,2),
    restore:value=>{undoLesson=null;$('lessonPlanUndo').hidden=true;planNotice('');plan=sanitize(value);if(plan.active===-1&&plan.items.length&&plan.overview.enabled)showOverview();currentSavedId=library.some(entry=>entry.id===value?.libraryId)?value.libraryId:null;render();persist();if(dialog.open)dialog.close();}
  };
  let initial=window.initialLessonPhases;
  if(initial===undefined)try{initial=JSON.parse(localStorage.getItem(key)||'null');}catch{}
  plan=sanitize(initial);if(plan.active===-1&&plan.items.length&&plan.overview.enabled)showOverview();currentSavedId=library.some(entry=>entry.id===initial?.libraryId)?initial.libraryId:null;render();
})();
