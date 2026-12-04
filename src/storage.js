// Directory handles stay on this device; views and links never contain them.
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  let directory=null,db=null,downloads=false,pendingChoice=null;
  try{downloads=localStorage.getItem('klassenampel-file-downloads')==='true';}catch{}
  const canChoose=()=>typeof window.showDirectoryPicker==='function';
  const notice=text=>{for(const id of ['storageStatus','phaseStorageStatus'])$(id).textContent=text;};
  function render(){
    const label=directory?'Ordner: '+directory.name:downloads?'Browser-Downloads':'Speicherort beim Speichern wählen';
    $('storageFolder').textContent=$('phaseStorageFolder').textContent=label;
    $('storageChoose').disabled=$('phaseStorageChoose').disabled=!canChoose();
    $('storageClear').disabled=!directory&&downloads;
  }
  const ready=new Promise(resolve=>{
    if(!window.indexedDB){resolve();return;}
    const request=indexedDB.open('klassenampel-files',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('preferences');
    request.onerror=()=>resolve();request.onblocked=()=>resolve();
    request.onsuccess=()=>{db=request.result;const read=db.transaction('preferences').objectStore('preferences').get('directory');read.onsuccess=()=>{directory=downloads?null:read.result||null;render();resolve();};read.onerror=()=>resolve();};
  });
  async function remember(){
    if(!db)return;
    await new Promise((resolve,reject)=>{const tx=db.transaction('preferences','readwrite');const store=tx.objectStore('preferences');if(directory)store.put(directory,'directory');else store.delete('directory');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});
  }
  async function choose(){
    if(!canChoose()){notice('Dieser Browser bietet keine direkte Ordnerwahl. Beim Speichern werden die verfügbaren Möglichkeiten angezeigt.');return false;}
    try{
      // Invoke the native picker during the click, before asynchronous storage work.
      const selected=await window.showDirectoryPicker({id:'klassenampel-files',mode:'readwrite'});
      await ready;directory=selected;downloads=false;render();try{localStorage.removeItem('klassenampel-file-downloads');}catch{}
      try{await remember();notice('Dateien werden im Ordner „'+directory.name+'“ gespeichert.');}catch{notice('Ordner „'+directory.name+'“ für diese Sitzung gewählt. Dauerhaftes Merken ist im Browser nicht möglich.');}
      return true;
    }catch(error){if(error.name!=='AbortError')notice('Ordnerwahl nicht möglich. Bitte die veröffentlichte App direkt in einem unterstützenden Browser öffnen oder „Speichern unter“ verwenden.');return false;}
  }
  $('storageChoose').onclick=$('phaseStorageChoose').onclick=choose;
  $('storageClear').onclick=async()=>{await ready;directory=null;downloads=true;render();try{localStorage.setItem('klassenampel-file-downloads','true');await remember();notice('Browser-Downloads ausdrücklich gewählt.');}catch{notice('Für diese Sitzung sind Browser-Downloads gewählt.');}};
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
  async function write(handle,blob){
    const writer=await handle.createWritable();
    try{await writer.write(blob);await writer.close();}catch(error){try{await writer.abort();}catch{}throw error;}
  }
  function finishChoice(value){const finish=pendingChoice;pendingChoice=null;$('fileSaveDialog').close();finish?.(value);}
  $('fileSaveCancel').onclick=()=>finishChoice('cancel');
  $('fileSaveDownload').onclick=()=>finishChoice('download');
  $('fileSaveChoose').onclick=async()=>{if(await choose())finishChoice('retry');};
  $('fileSaveDialog').addEventListener('cancel',event=>{event.preventDefault();finishChoice('cancel');});
  function ask(message){
    if(pendingChoice){notice('Bitte den geöffneten Speicherdialog zuerst abschließen.');return Promise.resolve('cancel');}
    $('fileSaveMessage').textContent=message;$('fileSaveChoose').hidden=!canChoose();
    return new Promise(resolve=>{pendingChoice=resolve;$('fileSaveDialog').showModal();});
  }
  async function fallback(blob,name,message){
    notice(message);const action=await ask(message);
    if(action==='retry')return save(blob,name);
    if(action==='download'){download(blob,name);notice('„'+name+'“ an den Browser zum Speichern übergeben.');return {download:true};}
    notice('Speichern abgebrochen. Es wurde kein Download gestartet.');return {cancelled:true};
  }
  async function save(blob,name){
    await ready;
    if(!directory){
      if(downloads){download(blob,name);notice('„'+name+'“ über die ausdrücklich gewählten Browser-Downloads gespeichert.');return {download:true};}
      if(typeof window.showSaveFilePicker==='function'){
        try{
          const json=name.toLowerCase().endsWith('.json');
          const handle=await window.showSaveFilePicker({id:'klassenampel-files',suggestedName:name,types:[{description:json?'KlassenAmpel JSON-Datei':'KlassenAmpel HTML-Ansicht',accept:{[json?'application/json':'text/html']:[json?'.json':'.html']}}]});
          await write(handle,blob);notice('„'+handle.name+'“ am gewählten Speicherort gespeichert.');return {file:true,name:handle.name};
        }catch(error){if(error.name==='AbortError'){notice('Speichern abgebrochen.');return {cancelled:true};}return fallback(blob,name,'„Speichern unter“ ist hier nicht verfügbar. Wähle einen Ordner oder bestätige die Speicherung über den Browser.');}
      }
      if(canChoose()){if(await choose())return save(blob,name);return {cancelled:true};}
      return fallback(blob,name,'Dieser Browser bietet keinen direkten Zugriff auf deinen Zielordner. Der Browser muss den Speicherort beim Download abfragen.');
    }
    try{
      let permission=await directory.queryPermission({mode:'readwrite'});
      if(permission!=='granted')permission=await directory.requestPermission({mode:'readwrite'});
      if(permission!=='granted')throw Error('permission');
      const safe=name.replace(/[\\/:*?"<>|]/g,'-');let candidate=safe,number=1;
      for(;;){try{await directory.getFileHandle(candidate);const dot=safe.lastIndexOf('.');candidate=(dot>0?safe.slice(0,dot):safe)+'-'+(++number)+(dot>0?safe.slice(dot):'');}catch(error){if(error.name==='NotFoundError')break;throw error;}}
      const handle=await directory.getFileHandle(candidate,{create:true});await write(handle,blob);
      notice('„'+candidate+'“ in „'+directory.name+'“ gespeichert.');return {directory:true,name:candidate};
    }catch{return fallback(blob,name,'Ordner „'+directory.name+'“ ist nicht verfügbar oder nicht freigegeben. Bitte erneut einen Ordner wählen. Es wurde kein Download gestartet.');}
  }
  window.classroomFiles={save,choose,prepareExport:clone=>{
    for(const id of ['storageFolder','phaseStorageFolder'])clone.querySelector('#'+id).textContent='Speicherort beim Speichern wählen';
    for(const id of ['storageStatus','phaseStorageStatus','fileSaveMessage'])clone.querySelector('#'+id).textContent='';
    clone.querySelector('#storageClear').disabled=false;clone.querySelector('#fileSaveDialog').removeAttribute('open');
  }};
  $('backupSave').onclick=async()=>{
    try{
      const data={};for(const key of Object.keys(localStorage))if(key.startsWith('klassenampel-'))data[key]=localStorage.getItem(key);
      data['klassenampel-view']=JSON.stringify(window.classroomView.snapshot());
      await save(new Blob([JSON.stringify({type:'klassenampel-backup',version:1,data},null,2)],{type:'application/json'}),'klassenampel-sicherung.json');
    }catch{notice('Sicherung konnte nicht erstellt werden. Bitte eine Ansicht als HTML exportieren.');}
  };
  $('backupLoad').onclick=()=>$('backupFile').click();
  $('backupFile').onchange=async()=>{
    const file=$('backupFile').files?.[0];$('backupFile').value='';if(!file)return;
    try{
      if(file.size>50*1024*1024)throw Error();const value=JSON.parse(await file.text());
      if(value?.type!=='klassenampel-backup'||value.version!==1||!value.data||typeof value.data!=='object'||Array.isArray(value.data))throw Error();
      const entries=Object.entries(value.data);if(entries.length>200||entries.some(([key,text])=>!key.startsWith('klassenampel-')||typeof text!=='string'))throw Error();
      if(!confirm('Diese Sicherung ersetzt die lokal gespeicherten Ansichten, Pläne und Einstellungen. Fortfahren?'))return;
      const before=Object.fromEntries(Object.keys(localStorage).filter(key=>key.startsWith('klassenampel-')).map(key=>[key,localStorage.getItem(key)]));
      try{for(const key of Object.keys(before))localStorage.removeItem(key);for(const [key,text]of entries)localStorage.setItem(key,text);}
      catch(error){for(const [key]of entries)localStorage.removeItem(key);for(const [key,text]of Object.entries(before))localStorage.setItem(key,text);throw error;}
      const url=new URL(location.href);url.hash='';location.replace(url.href);
    }catch{notice('Sicherung ungültig, zu groß oder nicht vollständig speicherbar. Vorhandene Daten bleiben erhalten.');}
  };
  render();if(!canChoose())notice('Direkte Ordnerwahl wird von diesem Browser nicht angeboten. Plan-Dateien verwenden „Speichern unter“, falls verfügbar; andernfalls wird die weitere Auswahl angezeigt.');
})();
