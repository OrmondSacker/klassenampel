// Directory handles stay on this device; views and links never contain them.
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  let directory=null,db=null;
  const supported=typeof window.showDirectoryPicker==='function';
  const notice=text=>{$('storageStatus').textContent=text;};
  function render(){
    $('storageFolder').textContent=directory?'Ordner: '+directory.name:'Browser-Downloads';
    $('storageChoose').disabled=!supported;$('storageClear').disabled=!directory;
  }
  const ready=new Promise(resolve=>{
    if(!window.indexedDB){resolve();return;}
    const request=indexedDB.open('klassenampel-files',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('preferences');
    request.onerror=()=>resolve();request.onblocked=()=>resolve();
    request.onsuccess=()=>{db=request.result;const read=db.transaction('preferences').objectStore('preferences').get('directory');read.onsuccess=()=>{directory=read.result||null;render();resolve();};read.onerror=()=>resolve();};
  });
  async function remember(){
    if(!db)return;
    await new Promise((resolve,reject)=>{const tx=db.transaction('preferences','readwrite');const store=tx.objectStore('preferences');if(directory)store.put(directory,'directory');else store.delete('directory');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});
  }
  $('storageChoose').onclick=async()=>{
    try{
      // Call the picker immediately while the user's click is still active.
      const selected=await window.showDirectoryPicker({id:'klassenampel-files',mode:'readwrite'});
      await ready;directory=selected;render();
      try{await remember();notice('Dateien werden in diesem Ordner gespeichert.');}catch{notice('Ordner für diese Sitzung gewählt. Dauerhaftes Merken ist im Browser nicht möglich.');}
    }catch(error){if(error.name!=='AbortError')notice('Ordnerwahl nicht möglich. Bitte Browser-Downloads verwenden.');}
  };
  $('storageClear').onclick=async()=>{await ready;directory=null;render();try{await remember();notice('Dateien verwenden wieder die Browser-Downloads.');}catch{notice('Für diese Sitzung werden Browser-Downloads verwendet.');}};
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
  async function save(blob,name){
    await ready;
    if(!directory){download(blob,name);return {download:true};}
    try{
      let permission=await directory.queryPermission({mode:'readwrite'});
      if(permission!=='granted')permission=await directory.requestPermission({mode:'readwrite'});
      if(permission!=='granted')throw Error('permission');
      const safe=name.replace(/[\\/:*?"<>|]/g,'-');let candidate=safe,number=1;
      // Every explicit save is a separate file, preserving earlier exports.
      for(;;){try{await directory.getFileHandle(candidate);const dot=safe.lastIndexOf('.');candidate=(dot>0?safe.slice(0,dot):safe)+'-'+(++number)+(dot>0?safe.slice(dot):'');}catch(error){if(error.name==='NotFoundError')break;throw error;}}
      const handle=await directory.getFileHandle(candidate,{create:true}),writer=await handle.createWritable();
      try{await writer.write(blob);await writer.close();}catch(error){try{await writer.abort();}catch{}throw error;}
      notice('„'+candidate+'“ in „'+directory.name+'“ gespeichert.');return {directory:true,name:candidate};
    }catch{notice('Der gewählte Ordner ist nicht verfügbar oder nicht freigegeben. Die Datei wird als Browser-Download angeboten.');download(blob,name);return {download:true};}
  }
  window.classroomFiles={save,prepareExport:clone=>{clone.querySelector('#storageFolder').textContent='Browser-Downloads';clone.querySelector('#storageStatus').textContent='';clone.querySelector('#storageClear').disabled=true;}};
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
  render();if(!supported)notice('Dieser Browser unterstützt keine direkte Ordnerwahl. Speicherort über die Download-Einstellungen des Browsers festlegen.');
})();
