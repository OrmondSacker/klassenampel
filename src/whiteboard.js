(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const canvas=$('whiteboardCanvas'),g=canvas.getContext('2d');
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const images=new Map();
  const textFields=new Map(),rasterLayers=new Map();
  let boardRevision=0,pickingColor=false,pixelOperation=false;
  let objects=[],selected=null,gesture=null;
  const undo=[];
  const shapeNames={rectangle:'Rechteck',ellipse:'Ellipse',line:'Linie',arrow:'Pfeil'};
  const status=message=>{$('whiteboardStatus').textContent=message;$('whiteboardStatus').hidden=!message;};
  function snapshot(){return {version:1,objects:structuredClone(objects),eraserMode:$('whiteboardEraserMode').value,shapeKind:$('whiteboardShape').value,shapeFilled:$('whiteboardShapeFill').checked};}
  function remember(){undo.push(structuredClone(objects));if(undo.length>30)undo.shift();}
  function persist(){
    try{localStorage.setItem('klassenampel-whiteboard',JSON.stringify(snapshot()));}
    catch{status('Der Browserspeicher ist voll oder gesperrt. Bitte die Ansicht als HTML exportieren.');}
  }
  function deleteSelected(){
    if(!selected||!objects.includes(selected))return;
    remember();objects=objects.filter(obj=>obj!==selected);selected=null;draw();persist();status('Ausgewähltes Objekt gelöscht.');
  }
  function imageFor(src){
    if(images.has(src))return images.get(src);
    const image=new Image();images.set(src,image);
    image.onload=draw;image.onerror=()=>status('Ein gespeichertes Foto konnte nicht geladen werden.');
    image.src=src;return image;
  }
  function bounds(obj){
    if(obj.type==='shape'){const pad=Math.max(obj.strokeWidth/2+2,obj.kind==='arrow'?obj.strokeWidth*3+2:0);return {x:obj.x-pad,y:obj.y-pad,width:obj.width+pad*2,height:obj.height+pad*2};}
    if(obj.type==='image')return {x:obj.x,y:obj.y,width:obj.width,height:obj.height};
    if(obj.type==='text'){
      g.font=obj.size+'px '+getComputedStyle(canvas).fontFamily;
      return {x:obj.x,y:obj.y-obj.size,width:obj.width||320,height:obj.height||Math.max(70,obj.text.split('\n').length*obj.size*1.25+24)};
    }
    const xs=obj.points.map(p=>p.x),ys=obj.points.map(p=>p.y);
    return {x:Math.min(...xs)-obj.width,y:Math.min(...ys)-obj.width,width:Math.max(...xs)-Math.min(...xs)+obj.width*2,height:Math.max(...ys)-Math.min(...ys)+obj.width*2};
  }
  function bindTextHandle(handle,obj,resize){
    let moving=null;
    handle.onpointerdown=event=>{
      if(event.button!==0)return;
      remember();selected=obj;
      moving={point:point(event),x:obj.x,y:obj.y,width:obj.width,height:obj.height};
      handle.setPointerCapture(event.pointerId);event.preventDefault();event.stopPropagation();draw();
    };
    handle.onpointermove=event=>{
      if(!moving)return;
      const p=point(event),dx=p.x-moving.point.x,dy=p.y-moving.point.y;
      if(resize){obj.width=clamp(moving.width+dx,90,1000-obj.x);obj.height=clamp(moving.height+dy,45,600-obj.y+obj.size);}
      else {obj.x=clamp(moving.x+dx,0,1000-obj.width);obj.y=clamp(moving.y+dy,obj.size,600-obj.height+obj.size);}
      draw();
    };
    const end=event=>{
      if(!moving)return;
      if(event.type==='pointercancel'){obj.x=moving.x;obj.y=moving.y;obj.width=moving.width;obj.height=moving.height;}
      moving=null;draw();persist();
    };
    handle.onpointerup=end;handle.onpointercancel=end;handle.onlostpointercapture=end;
    handle.onkeydown=event=>{
      const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
      if(!d)return;
      event.preventDefault();remember();
      if(resize){obj.width=clamp(obj.width+d[0]*10,90,1000-obj.x);obj.height=clamp(obj.height+d[1]*10,45,600-obj.y+obj.size);}
      else {obj.x=clamp(obj.x+d[0]*10,0,1000-obj.width);obj.y=clamp(obj.y+d[1]*10,obj.size,600-obj.height+obj.size);}
      draw();persist();
    };
  }
  function syncTextFields(){
    for(const [obj,box]of textFields)if(!objects.includes(obj)){box.remove();textFields.delete(obj);}
    const scale=canvas.clientWidth/1000;
    for(const obj of objects.filter(o=>o.type==='text')){
      obj.width=clamp(obj.width||320,90,1000);
      obj.height=clamp(obj.height||Math.max(75,obj.size*2.8),45,600);
      obj.x=clamp(obj.x,0,1000-obj.width);obj.y=clamp(obj.y,obj.size,600-obj.height+obj.size);
      let box=textFields.get(obj);
      if(!box){
        box=document.createElement('div');box.className='whiteboard-text-box';
        const handle=document.createElement('button');handle.textContent='⠿';handle.type='button';handle.className='text-field-grip';handle.setAttribute('aria-label','Textfeld verschieben');
        const input=document.createElement('textarea');input.className='whiteboard-text-field';input.maxLength=2000;input.placeholder='Hier schreiben …';input.setAttribute('aria-label','Text auf der Tafel');
        input.onfocus=()=>{
          remember();selected=obj;$('whiteboardFontSize').value=obj.size;$('whiteboardColor').value=obj.color;draw();
        };
        input.oninput=()=>{obj.text=input.value;persist();};
        const size=document.createElement('button');size.textContent='↘';size.type='button';size.className='text-field-size';size.setAttribute('aria-label','Textfeldgröße ändern');
        const remove=document.createElement('button');remove.textContent='×';remove.type='button';remove.className='text-field-delete';remove.setAttribute('aria-label','Textfeld löschen');
        remove.onclick=()=>{selected=obj;deleteSelected();};
        box.append(handle,input,size,remove);$('whiteboardTextLayer').append(box);
        textFields.set(obj,box);bindTextHandle(handle,obj,false);bindTextHandle(size,obj,true);
      }
      box.style.left=obj.x/10+'%';box.style.top=(obj.y-obj.size)/6+'%';
      box.style.width=obj.width/10+'%';box.style.height=obj.height/6+'%';
      box.classList.toggle('selected',selected===obj);
      const input=box.querySelector('textarea');
      if(input.value!==obj.text)input.value=obj.text;
      box.style.zIndex=objects.indexOf(obj)*2+2;box.style.pointerEvents=!pickingColor&&['select','text'].includes($('whiteboardTool').value)?'auto':'none';
      input.style.fontSize=obj.size*scale+'px';input.style.color=obj.color;input.style.fontFamily=obj.fontFamily||'inherit';input.style.fontWeight=obj.bold?'700':'400';input.style.fontStyle=obj.italic?'italic':'normal';input.style.textDecoration=obj.underline?'underline':'none';input.style.textAlign=obj.align||'left';
      input.style.opacity=obj.opacity??1;
      box.style.backgroundColor='rgba(251,246,233,'+(.92*(obj.opacity??1))+')';
    }
  }
  function paintChalk(ctx,obj){
    // Reproducible grains: unlike round-capped dashes, gaps remain visible.
    const grain=clamp(obj.width*.085,.55,1.8),spacing=Math.max(.55,grain*.9),alpha=ctx.globalAlpha;
    const seed=Math.round(obj.points[0].x*17+obj.points[0].y*31);
    function noise(n){let a=(n+seed)|0;a=Math.imul(a^(a>>>16),0x45d9f3b);a=Math.imul(a^(a>>>16),0x45d9f3b);return ((a^(a>>>16))>>>0)/4294967296;}
    let index=0;
    function stamp(x,y,dx,dy){
      const width=obj.width*1.25*(.9+Math.sin(index*.11)*.08),columns=Math.max(2,Math.ceil(width/(grain*1.55)));
      for(let j=0;j<columns;j++){
        const n=index*131+j*11;if(j!==Math.floor(columns/2)&&noise(n)<.34)continue;
        const across=((j+.5)/columns-.5)*width+(noise(n+1)-.5)*grain,along=(noise(n+2)-.5)*grain;
        ctx.globalAlpha=alpha*(.4+noise(n+3)*.6);
        ctx.fillRect(x+dx*along-dy*across,y+dy*along+dx*across,grain*(.8+noise(n+4)*.7),grain*(.7+noise(n+5)*.8));
      }
      index++;
    }
    ctx.save();ctx.fillStyle=obj.color;
    if(obj.points.length===1)stamp(obj.points[0].x,obj.points[0].y,1,0);
    let travelled=0,next=0;
    for(let i=1;i<obj.points.length;i++){
      const a=obj.points[i-1],b=obj.points[i],length=Math.hypot(b.x-a.x,b.y-a.y);if(!length)continue;
      const dx=(b.x-a.x)/length,dy=(b.y-a.y)/length;
      while(next<=travelled+length){const offset=next-travelled;stamp(a.x+dx*offset,a.y+dy*offset,dx,dy);next+=spacing;}
      travelled+=length;
    }
    ctx.restore();
  }
  function paintStroke(ctx,obj){
    if(obj.brush==='chalk'&&!obj.erase){paintChalk(ctx,obj);return;}
    ctx.strokeStyle=obj.color;ctx.lineWidth=obj.width*(obj.brush==='marker'?1.8:1);ctx.lineCap=obj.brush==='marker'?'butt':'round';ctx.lineJoin='round';
    ctx.setLineDash([]);
    ctx.beginPath();obj.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
    if(obj.points.length===1)ctx.lineTo(obj.points[0].x+.01,obj.points[0].y);ctx.stroke();
  }
  function endpoints(obj){return [{x:obj.x+(obj.reverseX?obj.width:0),y:obj.y+(obj.reverseY?obj.height:0)},{x:obj.x+(obj.reverseX?0:obj.width),y:obj.y+(obj.reverseY?0:obj.height)}];}
  function paintShape(ctx,obj){
    ctx.save();ctx.strokeStyle=ctx.fillStyle=obj.color;ctx.lineWidth=obj.strokeWidth;ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash([]);ctx.beginPath();
    if(obj.kind==='rectangle')ctx.rect(obj.x,obj.y,obj.width,obj.height);
    else if(obj.kind==='ellipse')ctx.ellipse(obj.x+obj.width/2,obj.y+obj.height/2,obj.width/2,obj.height/2,0,0,Math.PI*2);
    else{
      const [a,b]=endpoints(obj);ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      if(obj.kind==='arrow'){const angle=Math.atan2(b.y-a.y,b.x-a.x),head=Math.min(Math.max(12,obj.strokeWidth*3),Math.hypot(b.x-a.x,b.y-a.y)*.45);ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-head*Math.cos(angle-.48),b.y-head*Math.sin(angle-.48));ctx.lineTo(b.x-head*Math.cos(angle+.48),b.y-head*Math.sin(angle+.48));ctx.closePath();ctx.fill();}
      ctx.restore();return;
    }
    if(obj.filled)ctx.fill();ctx.stroke();ctx.restore();
  }
  function shapeHit(obj,p){
    const tolerance=obj.strokeWidth/2+6;
    if(['line','arrow'].includes(obj.kind)){
      const [a,b]=endpoints(obj),dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy,t=len?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/len,0,1):0;
      return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)<=tolerance||(obj.kind==='arrow'&&Math.hypot(p.x-b.x,p.y-b.y)<=Math.max(12,obj.strokeWidth*3));
    }
    if(obj.kind==='ellipse'){const radius=Math.hypot((p.x-obj.x-obj.width/2)/(obj.width/2),(p.y-obj.y-obj.height/2)/(obj.height/2)),edge=tolerance/Math.max(1,Math.min(obj.width,obj.height)/2);return obj.filled?radius<=1+edge:Math.abs(radius-1)<=edge;}
    const inside=p.x>=obj.x-tolerance&&p.x<=obj.x+obj.width+tolerance&&p.y>=obj.y-tolerance&&p.y<=obj.y+obj.height+tolerance;
    return inside&&(obj.filled||Math.min(Math.abs(p.x-obj.x),Math.abs(p.x-obj.x-obj.width),Math.abs(p.y-obj.y),Math.abs(p.y-obj.y-obj.height))<=tolerance);
  }
  function updateShape(event){
    const start=gesture.start,end=point(event),obj=gesture.obj;let dx=end.x-start.x,dy=end.y-start.y;
    if(event.shiftKey){if(['rectangle','ellipse'].includes(obj.kind)){const size=Math.max(Math.abs(dx),Math.abs(dy));dx=Math.sign(dx||1)*size;dy=Math.sign(dy||1)*size;}else{const angle=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*Math.PI/4,length=Math.hypot(dx,dy);dx=Math.cos(angle)*length;dy=Math.sin(angle)*length;}}
    const x=clamp(start.x+dx,0,1000),y=clamp(start.y+dy,0,600);obj.x=Math.min(start.x,x);obj.y=Math.min(start.y,y);const minimum=['line','arrow'].includes(obj.kind)?0:1;obj.width=Math.max(minimum,Math.abs(x-start.x));obj.height=Math.max(minimum,Math.abs(y-start.y));obj.reverseX=x<start.x;obj.reverseY=y<start.y;
  }
  function renderRasterLayers(){
    for(const [obj,layer]of rasterLayers)if(!objects.includes(obj)){layer.remove();rasterLayers.delete(obj);}
    objects.forEach((obj,index)=>{
      if(obj.type==='text'||obj.erase)return;
      let layer=rasterLayers.get(obj);if(!layer){layer=document.createElement('canvas');layer.className='whiteboard-object-layer';layer.setAttribute('aria-hidden','true');layer.onpointerdown=event=>canvas.onpointerdown(event);$('whiteboardTextLayer').append(layer);rasterLayers.set(obj,layer);}
      const raw=bounds(obj),r={x:clamp(raw.x,0,999),y:clamp(raw.y,0,599)};r.width=Math.max(1,Math.min(1000,raw.x+raw.width)-r.x);r.height=Math.max(1,Math.min(600,raw.y+raw.height)-r.y);
      layer.style.left=r.x/10+'%';layer.style.top=r.y/6+'%';layer.style.width=r.width/10+'%';layer.style.height=r.height/6+'%';layer.style.zIndex=index*2+2;layer.classList.toggle('selected',selected===obj);
      layer.width=Math.ceil(r.width*2);layer.height=Math.ceil(r.height*2);const ctx=layer.getContext('2d');ctx.setTransform(2,0,0,2,-r.x*2,-r.y*2);ctx.globalAlpha=obj.opacity??1;
      if(obj.type==='stroke')paintStroke(ctx,obj);else if(obj.type==='shape')paintShape(ctx,obj);else{const image=imageFor(obj.src);if(image.complete&&image.naturalWidth){const c=obj.crop||{x:0,y:0,width:1,height:1};ctx.drawImage(image,c.x*image.naturalWidth,c.y*image.naturalHeight,c.width*image.naturalWidth,c.height*image.naturalHeight,obj.x,obj.y,obj.width,obj.height);};}
      for(const erase of objects.slice(index+1).filter(o=>o.type==='stroke'&&o.erase)){ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=erase.opacity??1;paintStroke(ctx,erase);}
    });
  }
  // Compose content only: selection outlines and resize handles must never be sampled.
  async function boardPixels(){
    const revision=boardRevision,state=JSON.stringify(objects);
    await Promise.all(objects.filter(o=>o.type==='image').map(o=>{const image=imageFor(o.src);return image.decode().catch(()=>{});}));
    if(revision!==boardRevision||state!==JSON.stringify(objects))return null;
    draw();const bitmap=document.createElement('canvas');bitmap.width=1000;bitmap.height=600;const ctx=bitmap.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle=getComputedStyle(canvas).backgroundColor;ctx.fillRect(0,0,1000,600);
    for(const obj of objects){
      if(obj.erase)continue;
      if(obj.type!=='text'){
        const layer=rasterLayers.get(obj);if(!layer)continue;
        ctx.drawImage(layer,parseFloat(layer.style.left)*10,parseFloat(layer.style.top)*6,parseFloat(layer.style.width)*10,parseFloat(layer.style.height)*6);continue;
      }
      const box=textFields.get(obj),input=box?.querySelector('textarea');if(!input)continue;
      const base=canvas.getBoundingClientRect(),r=input.getBoundingClientRect(),scale=1000/base.width,style=getComputedStyle(input),x=(r.left-base.left)*scale,y=(r.top-base.top)*scale,w=r.width*scale,h=r.height*scale;
      ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.fillStyle=getComputedStyle(box).backgroundColor;ctx.fillRect(x,y,w,h);ctx.globalAlpha=obj.opacity??1;
      ctx.fillStyle=obj.color;ctx.font=(obj.italic?'italic ':'')+(obj.bold?'700 ':'400 ')+obj.size+'px '+style.fontFamily;ctx.textBaseline='top';ctx.textAlign=obj.align||'left';
      const padding=parseFloat(style.paddingLeft)*scale,maxWidth=w-padding*2,lineHeight=parseFloat(style.lineHeight)*scale||obj.size*1.25,lines=[];
      for(const paragraph of obj.text.split('\n')){let line='';for(const character of paragraph){if(line&&ctx.measureText(line+character).width>maxWidth){lines.push(line);line='';}line+=character;}lines.push(line);}
      const tx=ctx.textAlign==='center'?x+w/2:ctx.textAlign==='right'?x+w-padding:x+padding;
      lines.forEach((line,i)=>ctx.fillText(line,tx,y+parseFloat(style.paddingTop)*scale+i*lineHeight-input.scrollTop*scale));ctx.restore();
    }
    return ctx.getImageData(0,0,1000,600);
  }
  async function sampleColor(p){
    if(pixelOperation)return;pixelOperation=true;
    try{const bitmap=await boardPixels();if(!bitmap||!pickingColor)return;const i=(clamp(Math.floor(p.y),0,599)*1000+clamp(Math.floor(p.x),0,999))*4;
      $('whiteboardColor').value='#'+Array.from(bitmap.data.slice(i,i+3),v=>v.toString(16).padStart(2,'0')).join('');pickingColor=false;
      $('whiteboardColor').dispatchEvent(new Event('change'));draw();status('Farbe übernommen.');
    }catch{pickingColor=false;draw();status('Die Farbe konnte nicht aufgenommen werden.');}finally{pixelOperation=false;}
  }
  async function fillAt(p){
    if(pixelOperation)return;pixelOperation=true;
    try{const bitmap=await boardPixels();if(!bitmap||$('whiteboardTool').value!=='fill')return;
      const data=bitmap.data,start=clamp(Math.floor(p.y),0,599)*1000+clamp(Math.floor(p.x),0,999),seed=Array.from(data.slice(start*4,start*4+3)),color=$('whiteboardColor').value.match(/[0-9a-f]{2}/gi).map(v=>parseInt(v,16));
      if(seed.every((v,i)=>v===color[i])){status('Diese Fläche hat bereits die gewählte Farbe.');return;}
      const seen=new Uint8Array(600000),queue=new Int32Array(600000);let head=0,tail=1,minX=999,minY=599,maxX=0,maxY=0;queue[0]=start;seen[start]=1;
      const matches=n=>seed.every((v,i)=>Math.abs(data[n*4+i]-v)<=24);
      while(head<tail){const n=queue[head++],x=n%1000,y=Math.floor(n/1000);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
        for(const next of [x>0?n-1:-1,x<999?n+1:-1,y>0?n-1000:-1,y<599?n+1000:-1])if(next>=0&&!seen[next]&&matches(next)){seen[next]=1;queue[tail++]=next;}
      }
      const mask=document.createElement('canvas');mask.width=maxX-minX+1;mask.height=maxY-minY+1;const ctx=mask.getContext('2d'),pixels=ctx.createImageData(mask.width,mask.height);
      for(let j=0;j<tail;j++){const n=queue[j],i=((Math.floor(n/1000)-minY)*mask.width+n%1000-minX)*4;pixels.data.set([...color,255],i);}ctx.putImageData(pixels,0,0);
      remember();selected={type:'image',src:mask.toDataURL('image/png'),sourceName:'Füllung',x:minX,y:minY,width:mask.width,height:mask.height,opacity:1};objects.push(selected);draw();persist();status('Fläche gefüllt. Rückgängig entfernt die Füllung.');
    }catch{status('Die Fläche konnte nicht gefüllt werden.');}finally{pixelOperation=false;}
  }
  function imageHit(obj,p){
    const layer=rasterLayers.get(obj);if(!layer)return false;
    const x=(p.x-parseFloat(layer.style.left)*10)*2,y=(p.y-parseFloat(layer.style.top)*6)*2;
    return x>=0&&y>=0&&x<layer.width&&y<layer.height&&layer.getContext('2d').getImageData(Math.floor(x),Math.floor(y),1,1).data[3]>0;
  }
  function eraseObjectAt(p){
    const hit=[...objects].reverse().find(obj=>{
      if(obj.erase)return false;
      if(obj.type==='shape')return shapeHit(obj,p);
      if(obj.type==='image')return imageHit(obj,p);
      if(obj.type!=='stroke'){const r=bounds(obj);return p.x>=r.x&&p.x<=r.x+r.width&&p.y>=r.y&&p.y<=r.y+r.height;}
      const radius=obj.width*(obj.brush==='marker'?1.8:obj.brush==='chalk'?1.25:1)/2+4;
      return obj.points.some((b,i)=>{const a=obj.points[Math.max(0,i-1)],dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy,t=len?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/len,0,1):0;return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)<=radius;});
    });
    if(!hit)return;
    if(!gesture.remembered){remember();gesture.remembered=true;}
    objects=objects.filter(obj=>obj!==hit);selected=null;status('Objekt entfernt. Rückgängig stellt es wieder her.');
  }
  function draw(){
    const tool=$('whiteboardTool').value;
    $('whiteboardModule').dataset.tool=pickingColor?'pipette':tool;
    $('whiteboardEraserControls').hidden=tool!=='eraser';
    $('whiteboardShapeControls').hidden=tool!=='shape'&&selected?.type!=='shape';if(selected?.type==='shape'){$('whiteboardShape').value=selected.kind;$('whiteboardShapeFill').checked=selected.filled;}
    $('whiteboardShapeFillLabel').hidden=!['rectangle','ellipse'].includes($('whiteboardShape').value);
    const colorNeeded=pickingColor||['pen','marker','chalk','text','shape','fill'].includes(tool)||['text','stroke','shape'].includes(selected?.type);
    $('whiteboardEyedropper').hidden=!colorNeeded;$('whiteboardEyedropper').setAttribute('aria-pressed',String(pickingColor));$('whiteboardColor').hidden=!colorNeeded;$('whiteboardColors').hidden=!colorNeeded;
    $('whiteboardWidth').hidden=!(['pen','marker','chalk','shape'].includes(tool)||(tool==='eraser'&&$('whiteboardEraserMode').value==='pixel')||['stroke','shape'].includes(selected?.type));
    $('whiteboardSelectionTools').hidden=false;
    $('whiteboardAlphaControls').hidden=false;$('whiteboardDelete').hidden=!selected;
    $('whiteboardEdit').hidden=!objects.some(obj=>!obj.erase);

    g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,1000,600);
    renderRasterLayers();
    if(selected&&selected.type!=='text'&&objects.includes(selected)){
      const r=bounds(selected);
      g.strokeStyle='#258f9b';g.lineWidth=2;g.setLineDash([6,4]);g.strokeRect(r.x-4,r.y-4,r.width+8,r.height+8);g.setLineDash([]);
      if(selected.type==='image'){g.fillStyle='#258f9b';g.fillRect(r.x+r.width-6,r.y+r.height-6,12,12);}
    }
    $('whiteboardModule').classList.toggle('object-idle',!selected);$('whiteboardModule').classList.toggle('text-selected',selected?.type==='text');
    $('whiteboardUndo').disabled=!undo.length;
    $('whiteboardDelete').disabled=!selected;
    $('whiteboardOpacity').disabled=!selected;
    $('whiteboardOpacity').value=selected?Math.round((1-(selected.opacity??1))*100):0;
    $('whiteboardPhotoControls').hidden=selected?.type!=='image';
    if(selected?.type==='image')$('whiteboardPhotoSize').value=Math.round(selected.width/10);
    for(const id of ['whiteboardBack','whiteboardFront','whiteboardShrink','whiteboardGrow'])$(id).disabled=!selected;
    $('whiteboardTextControls').hidden=selected?.type!=='text';
    if(selected?.type==='text'){
      $('whiteboardTextFont').value=selected.fontFamily||'inherit';$('whiteboardTextAlign').value=selected.align||'left';
      for(const [id,key]of [['whiteboardBold','bold'],['whiteboardItalic','italic'],['whiteboardUnderline','underline']])$(id).setAttribute('aria-pressed',String(selected[key]===true));
    }
    const choices=$('whiteboardObjects');choices.replaceChildren();const empty=document.createElement('option');empty.value='';empty.textContent='Objekt auswählen …';choices.append(empty);
    objects.forEach((obj,index)=>{if(obj.erase)return;const option=document.createElement('option');option.value=String(index);option.textContent=obj.type==='text'?'Text: '+(obj.text.slice(0,32)||'Leer'):obj.type==='image'?(obj.sourceName||'Foto '+(index+1)):obj.type==='shape'?shapeNames[obj.kind]+' '+(index+1):'Strich '+(index+1);choices.append(option);});
    choices.value=selected?String(objects.indexOf(selected)):'';
    const selection=$('whiteboardImageSelection');selection.hidden=pickingColor||!['image','shape'].includes(selected?.type);selection.setAttribute('aria-label',selected?.type==='shape'?'Formgröße ändern':'Bildgröße ändern');
    if(!selection.hidden){selection.style.left=selected.x/10+'%';selection.style.top=selected.y/6+'%';selection.style.width=selected.width/10+'%';selection.style.height=selected.height/6+'%';}
    syncTextFields();
  }
  function point(event){
    const r=canvas.getBoundingClientRect();
    return {x:clamp((event.clientX-r.left)/r.width*1000,0,1000),y:clamp((event.clientY-r.top)/r.height*600,0,600)};
  }
  function textAt(p){
    if(!$('whiteboardFontSize').reportValidity())return;
    remember();
    const size=Number($('whiteboardFontSize').value);
    selected={type:'text',x:clamp(p.x,0,680),y:clamp(p.y,size,500),text:'',width:320,height:Math.max(120,size*1.5+28),color:$('whiteboardColor').value,size,opacity:1};
    objects.push(selected);$('whiteboardTool').value='select';draw();persist();
    textFields.get(selected).querySelector('textarea').focus();
    status('Direkt im Textfeld schreiben. Am Griff verschieben und am Pfeil vergrößern.');
  }
  canvas.onpointerdown=event=>{
    if(event.button!==0)return;
    const p=point(event),tool=$('whiteboardTool').value;
    canvas.focus({preventScroll:true});
    if(pickingColor){event.preventDefault();void sampleColor(p);return;}
    if(tool==='fill'){event.preventDefault();void fillAt(p);return;}
    if(tool==='select'&&selected?.type==='image'&&Math.abs(p.x-selected.x-selected.width)<18&&Math.abs(p.y-selected.y-selected.height)<18){
      remember();gesture={type:'image-resize',p,initial:structuredClone(selected)};
      canvas.setPointerCapture(event.pointerId);event.preventDefault();return;
    }
    if(tool==='text'){textAt(p);return;}
    if(tool==='shape'){remember();selected={type:'shape',kind:$('whiteboardShape').value,x:p.x,y:p.y,width:1,height:1,color:$('whiteboardColor').value,strokeWidth:Number($('whiteboardWidth').value),filled:$('whiteboardShapeFill').checked,opacity:1,reverseX:false,reverseY:false};objects.push(selected);gesture={type:'shape',obj:selected,start:p};canvas.setPointerCapture(event.pointerId);event.preventDefault();draw();return;}
    if(tool==='eraser'&&$('whiteboardEraserMode').value==='object'){gesture={type:'object-erase',remembered:false,last:p};selected=null;eraseObjectAt(p);canvas.setPointerCapture(event.pointerId);event.preventDefault();draw();return;}
    if(tool==='select'){
      selected=[...objects].reverse().find(obj=>{
        if(obj.erase)return false;
        if(obj.type==='shape')return shapeHit(obj,p);
      if(obj.type==='image')return imageHit(obj,p);
        const r=bounds(obj);return p.x>=r.x&&p.x<=r.x+r.width&&p.y>=r.y&&p.y<=r.y+r.height;
      })||null;
      if(selected){
        remember();gesture={type:'move',p,initial:structuredClone(selected)};if(selected.type==='shape'){$('whiteboardColor').value=selected.color;$('whiteboardWidth').value=clamp(selected.strokeWidth,2,24);}
      }
    }else{
      remember();
      selected=null;
      const stroke={type:'stroke',erase:tool==='eraser',color:$('whiteboardColor').value,width:Number($('whiteboardWidth').value)*(tool==='eraser'?4:1),points:[p],opacity:tool==='marker'?.35:1,...(['marker','chalk'].includes(tool)?{brush:tool}:{})};
      objects.push(stroke);gesture={type:'stroke',stroke};
    }
    canvas.setPointerCapture(event.pointerId);event.preventDefault();draw();
  };
  canvas.onpointermove=event=>{
    if(!gesture)return;
    const p=point(event);
    if(gesture.type==='shape')updateShape(event);
    else if(gesture.type==='object-erase'){const a=gesture.last,steps=Math.ceil(Math.hypot(p.x-a.x,p.y-a.y)/4);for(let i=1;i<=steps;i++)eraseObjectAt({x:a.x+(p.x-a.x)*i/steps,y:a.y+(p.y-a.y)*i/steps});gesture.last=p;}
    else if(gesture.type==='stroke')gesture.stroke.points.push(p);
    else if(gesture.type==='image-resize'){
      const initial=gesture.initial,ratio=initial.width/initial.height;
      selected.width=clamp(initial.width+p.x-gesture.p.x,40,Math.max(40,Math.min(1000-selected.x,(600-selected.y)*ratio)));
      selected.height=selected.width/ratio;
    }
    else {
      const dx=p.x-gesture.p.x,dy=p.y-gesture.p.y,initial=gesture.initial;
      if(selected.type==='stroke')selected.points=initial.points.map(q=>({x:clamp(q.x+dx,0,1000),y:clamp(q.y+dy,0,600)}));
      else {const r=bounds(selected);selected.x=clamp(initial.x+dx,0,Math.max(0,1000-r.width));selected.y=clamp(initial.y+dy,0,Math.max(0,600-r.height));}
    }
    draw();
  };
  const finish=event=>{
    if(!gesture)return;
    if(event.type!=='pointercancel'&&gesture.type==='shape'){updateShape(event);if(Math.hypot(gesture.obj.width,gesture.obj.height)<4){objects=objects.filter(obj=>obj!==gesture.obj);selected=null;undo.pop();}}
    if(event.type==='pointercancel'&&gesture.remembered!==false&&undo.length){objects=undo.pop();selected=null;}
    if(event.type!=='pointercancel'&&gesture?.type==='stroke'&&!gesture.stroke.erase)selected=gesture.stroke;
    gesture=null;draw();persist();
  };
  canvas.onpointerup=finish;canvas.onpointercancel=finish;canvas.onlostpointercapture=finish;
  $('whiteboardTool').onchange=()=>{pickingColor=false;selected=null;draw();if($('whiteboardTool').value==='fill')status('In eine geschlossene Fläche klicken, um sie zu füllen.');if($('whiteboardTool').value==='shape')status('Form mit Ziehen aufziehen. Umschalt: Quadrat, Kreis oder gerader Winkel.');};
  $('whiteboardEyedropper').onclick=()=>{pickingColor=!pickingColor;draw();status(pickingColor?'Farbe auf der Tafel anklicken. Escape bricht ab.':'');};
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&pickingColor){event.preventDefault();pickingColor=false;draw();status('');}});
  $('whiteboardEraserMode').onchange=()=>{selected=null;draw();persist();};
  $('whiteboardAddText').onclick=()=>textAt({x:80,y:90});
  $('whiteboardFontSize').onchange=()=>{
    if(selected?.type!=='text'||!$('whiteboardFontSize').reportValidity())return;
    remember();const top=selected.y-selected.size;selected.size=Number($('whiteboardFontSize').value);selected.y=top+selected.size;draw();persist();
  };
  $('whiteboardColor').addEventListener('change',()=>{
    if(!selected||selected.type==='image')return;
    remember();selected.color=$('whiteboardColor').value;draw();persist();
  });
  $('whiteboardWidth').addEventListener('change',()=>{if(!['stroke','shape'].includes(selected?.type))return;remember();selected[selected.type==='shape'?'strokeWidth':'width']=Number($('whiteboardWidth').value);draw();persist();});
  $('whiteboardObjects').onchange=()=>{selected=objects[Number($('whiteboardObjects').value)]||null;if($('whiteboardObjects').value==='')selected=null;$('whiteboardTool').value='select';if(selected?.type==='text'){$('whiteboardFontSize').value=selected.size;$('whiteboardColor').value=selected.color;}else if(['stroke','shape'].includes(selected?.type)){$('whiteboardColor').value=selected.color;$('whiteboardWidth').value=clamp(selected.type==='shape'?selected.strokeWidth:selected.width,2,24);}draw();};
  function changeSelected(change){if(!selected)return;remember();change(selected);draw();persist();}
  for(const [id,key]of [['whiteboardBold','bold'],['whiteboardItalic','italic'],['whiteboardUnderline','underline']])$(id).onclick=()=>{if(selected?.type==='text')changeSelected(obj=>obj[key]=!obj[key]);};
  $('whiteboardTextFont').onchange=()=>{if(selected?.type==='text')changeSelected(obj=>obj.fontFamily=$('whiteboardTextFont').value);};
  $('whiteboardTextAlign').onchange=()=>{if(selected?.type==='text')changeSelected(obj=>obj.align=$('whiteboardTextAlign').value);};
  function changeLayer(front){if(!selected)return;remember();objects=objects.filter(obj=>obj!==selected);if(front)objects.push(selected);else objects.unshift(selected);draw();persist();}
  $('whiteboardFront').onclick=()=>changeLayer(true);$('whiteboardBack').onclick=()=>changeLayer(false);
  function resizeObject(factor){
    changeSelected(obj=>{const r=bounds(obj);factor=Math.min(factor,(1000-r.x)/Math.max(1,r.width),(600-r.y)/Math.max(1,r.height));
      if(obj.type==='stroke'){obj.points=obj.points.map(p=>({x:r.x+(p.x-r.x)*factor,y:r.y+(p.y-r.y)*factor}));obj.width=clamp(obj.width*factor,1,96);}
      else if(obj.type==='text'){obj.width=clamp(obj.width*factor,90,1000-obj.x);obj.height=clamp(obj.height*factor,45,600-r.y);obj.size=Math.round(clamp(obj.size*factor,12,96));obj.y=r.y+obj.size;$('whiteboardFontSize').value=Math.round(obj.size);}
      else if(obj.type==='shape'){obj.width=Math.max(obj.width===0?0:1,obj.width*factor);obj.height=Math.max(obj.height===0?0:1,obj.height*factor);}
      else{obj.width=Math.max(20,obj.width*factor);obj.height=obj.width/(r.width/r.height);}
    });
  }
  document.addEventListener('keydown',event=>{if(event.key!=='Escape'||gesture?.type!=='shape')return;event.preventDefault();objects=undo.pop()||objects;gesture=null;selected=null;draw();persist();});
  $('whiteboardShape').onchange=()=>{if(selected?.type==='shape'&&$('whiteboardTool').value==='select')changeSelected(obj=>{obj.kind=$('whiteboardShape').value;if(['rectangle','ellipse'].includes(obj.kind)){obj.width=Math.max(1,obj.width);obj.height=Math.max(1,obj.height);}});else{selected=null;draw();}};
  $('whiteboardShapeFill').onchange=()=>{if(selected?.type==='shape')changeSelected(obj=>obj.filled=$('whiteboardShapeFill').checked);};
  $('whiteboardShrink').onclick=()=>resizeObject(.9);$('whiteboardGrow').onclick=()=>resizeObject(1.1);
  document.querySelectorAll('[data-board-color]').forEach(button=>button.onclick=()=>{$('whiteboardColor').value=button.dataset.boardColor;$('whiteboardColor').dispatchEvent(new Event('change'));});
  $('whiteboardAddPhoto').onclick=()=>$('whiteboardPhoto').click();
  $('whiteboardDelete').onclick=deleteSelected;
  document.addEventListener('keydown',event=>{
    if(event.key!=='Delete'||!selected||['INPUT','TEXTAREA','SELECT'].includes(event.target.tagName)||event.target.isContentEditable)return;
    if(!$('whiteboardModule').contains(event.target))return;
    event.preventDefault();deleteSelected();
  });
  $('whiteboardOpacity').oninput=()=>{
    if(!selected)return;
    remember();selected.opacity=1-Number($('whiteboardOpacity').value)/100;draw();persist();
  };
  $('whiteboardPhotoSize').oninput=()=>{
    if(selected?.type!=='image')return;
    remember();const ratio=selected.width/selected.height;
    selected.width=clamp(Number($('whiteboardPhotoSize').value)*10,40,Math.min(1000,600*ratio));
    selected.height=selected.width/ratio;
    selected.x=clamp(selected.x,0,1000-selected.width);selected.y=clamp(selected.y,0,600-selected.height);
    draw();persist();
  };
  $('whiteboardUndo').onclick=()=>{if(!undo.length)return;objects=undo.pop();selected=null;draw();persist();};
  $('whiteboardClear').onclick=()=>{
    if(!objects.length||!confirm('Tafelinhalt leeren?'))return;
    remember();objects=[];selected=null;draw();persist();status('Tafel geleert.');
  };
  function imagePosition(width,height,drop){return {x:clamp((drop?.x??500)-width/2,0,1000-width),y:clamp((drop?.y??300)-height/2,0,600-height)};}
  async function insertPhoto(file,drop){
    if(file.size>12*1024*1024||!(/\.(png|jpe?g|webp|gif|avif)$/i.test(file.name)||/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type))){status('Bitte ein PNG-, JPEG-, WebP-, GIF- oder AVIF-Bild bis 12 MB wählen.');return;}
    const revision=boardRevision,url=URL.createObjectURL(file);
    try{
      const image=new Image();image.src=url;await image.decode();
      const scale=Math.min(1,1280/Math.max(image.naturalWidth,image.naturalHeight)),buffer=document.createElement('canvas');
      buffer.width=Math.max(1,Math.round(image.naturalWidth*scale));buffer.height=Math.max(1,Math.round(image.naturalHeight*scale));
      const context=buffer.getContext('2d');context.fillStyle='#fff';context.fillRect(0,0,buffer.width,buffer.height);context.drawImage(image,0,0,buffer.width,buffer.height);
      const width=Math.min(400,360*buffer.width/buffer.height),height=width*buffer.height/buffer.width;
      if(revision!==boardRevision)return;remember();
      selected={type:'image',src:buffer.toDataURL('image/jpeg',.84),sourceName:file.name.slice(0,140),...imagePosition(width,height,drop),width,height,opacity:1};
      objects.push(selected);$('whiteboardTool').value='select';draw();persist();status('Bild eingefügt. An den Ecken skalieren oder Zuschneiden wählen.');
    }catch{status('Das Bild konnte nicht geöffnet werden.');}finally{URL.revokeObjectURL(url);}
  }
  $('whiteboardPhoto').onchange=()=>{const file=$('whiteboardPhoto').files?.[0];$('whiteboardPhoto').value='';if(file)enqueueFiles([file]);};
  let pdfRuntimePromise=null,pdfDocument=null,pdfLoading=null,pdfRender=null,pdfRevision=0,pdfPageRevision=0,pdfName='',pdfDrop=null;
  function closePdf(){
    pdfRevision++;pdfPageRevision++;if(pdfRender){pdfRender.cancel();pdfRender=null;}
    if(pdfLoading){void pdfLoading.destroy().catch(()=>{});}pdfDocument=null;pdfLoading=null;
    if($('pdfDialog').open)$('pdfDialog').close();$('pdfInsert').disabled=true;queueMicrotask(processImportQueue);
  }
  async function pdfRuntime(){
    if(!pdfRuntimePromise)pdfRuntimePromise=(async()=>{
      const bundle=JSON.parse($('pdfRuntime').textContent);
      const url=encoded=>URL.createObjectURL(new Blob([Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))],{type:'text/javascript'}));
      const engineUrl=url(bundle.engine),workerUrl=url(bundle.worker);
      try{const engine=await import(engineUrl);engine.GlobalWorkerOptions.workerSrc=workerUrl;return engine;}
      finally{URL.revokeObjectURL(engineUrl);}
    })();
    return pdfRuntimePromise;
  }
  async function previewPdf(){
    if(!pdfDocument)return;
    const pageRevision=++pdfPageRevision;
    $('pdfInsert').disabled=true;
    if(!$('pdfPage').reportValidity())return;
    const revision=pdfRevision,pageNumber=Number($('pdfPage').value);
    if(pdfRender){pdfRender.cancel();pdfRender=null;}
    $('pdfInsert').disabled=true;$('pdfStatus').textContent='Seite wird vorbereitet …';
    try{
      const page=await pdfDocument.getPage(pageNumber);if(revision!==pdfRevision||pageRevision!==pdfPageRevision)return;
      const size=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(2,1600/Math.max(size.width,size.height))});
      const target=$('pdfPreview');target.width=Math.ceil(viewport.width);target.height=Math.ceil(viewport.height);
      const task=page.render({canvasContext:target.getContext('2d'),viewport,background:'#ffffff',intent:'print'});pdfRender=task;await task.promise;
      if(revision!==pdfRevision||pageRevision!==pdfPageRevision||pdfRender!==task)return;pdfRender=null;
      $('pdfStatus').textContent=pdfName+' · Seite '+pageNumber+' von '+pdfDocument.numPages;$('pdfInsert').disabled=false;
    }catch(error){if(revision===pdfRevision&&pageRevision===pdfPageRevision&&error.name!=='RenderingCancelledException')$('pdfStatus').textContent='Diese PDF-Seite konnte nicht dargestellt werden.';}
  }
  $('whiteboardAddPdf').onclick=()=>$('whiteboardPdf').click();
  $('pdfClose').onclick=closePdf;$('pdfDialog').addEventListener('cancel',closePdf);$('pdfPage').onchange=previewPdf;
  async function openPdf(file,drop){
    if(file.size>20*1024*1024||(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf')){status('Bitte eine PDF-Datei bis 20 MB wählen.');return;}
    closePdf();pdfDrop=drop;const revision=pdfRevision;pdfName=file.name.slice(0,120);$('pdfPage').value='1';$('pdfPageCount').textContent='';$('pdfStatus').textContent='PDF wird lokal geöffnet …';$('pdfDialog').showModal();
    try{
      const engine=await pdfRuntime();const data=new Uint8Array(await file.arrayBuffer());if(revision!==pdfRevision)return;
      const loading=engine.getDocument({data,isEvalSupported:false,useSystemFonts:true,useWorkerFetch:false});pdfLoading=loading;
      pdfLoading.onPassword=()=>{$('pdfStatus').textContent='Diese PDF ist passwortgeschützt. Bitte eine ungeschützte Kopie verwenden.';void loading.destroy().catch(()=>{});};
      const doc=await loading.promise;if(revision!==pdfRevision){void loading.destroy().catch(()=>{});return;}pdfDocument=doc;
      $('pdfPage').max=doc.numPages;$('pdfPageCount').textContent='von '+doc.numPages;await previewPdf();
    }catch(error){if(revision===pdfRevision&&!$('pdfStatus').textContent.includes('passwortgeschützt'))$('pdfStatus').textContent='Die PDF konnte nicht geöffnet werden. Bitte eine gültige, ungeschützte PDF wählen.';}
  }
  $('whiteboardPdf').onchange=()=>{const file=$('whiteboardPdf').files?.[0];$('whiteboardPdf').value='';if(file)enqueueFiles([file]);};
  $('pdfInsert').onclick=()=>{
    if($('pdfInsert').disabled||!pdfDocument)return;
    const target=$('pdfPreview'),ratio=target.width/target.height,width=Math.min(800,500*ratio),height=width/ratio;
    remember();selected={type:'image',src:target.toDataURL('image/jpeg',.9),sourceName:pdfName+' · Seite '+$('pdfPage').value,...imagePosition(width,height,pdfDrop),width,height,opacity:1};
    objects.push(selected);$('whiteboardTool').value='select';draw();persist();status('PDF-Seite eingefügt. Weitere Seiten können einzeln ergänzt werden.');
  };

  // File imports are serialized so a PDF page chooser cannot hide another import.
  const importQueue=[];let importing=false;
  function enqueueFiles(files,drop){files.forEach((file,index)=>importQueue.push({file,drop:drop?{x:drop.x+index*20,y:drop.y+index*20}:null}));void processImportQueue();}
  async function processImportQueue(){
    if(importing||$('pdfDialog').open)return;importing=true;
    try{while(importQueue.length&&!$('pdfDialog').open){const {file,drop}=importQueue.shift();if(file.type==='application/pdf'||/\.pdf$/i.test(file.name))await openPdf(file,drop);else await insertPhoto(file,drop);}}
    finally{importing=false;}
  }
  const board=$('whiteboardModule');let dragDepth=0;
  const fileDrag=event=>Array.from(event.dataTransfer?.types||[]).includes('Files');
  function clearDrop(){dragDepth=0;board.classList.remove('file-drop-target');$('whiteboardDropHint').hidden=true;}
  board.addEventListener('dragenter',event=>{if(!fileDrag(event))return;event.preventDefault();dragDepth++;board.classList.add('file-drop-target');$('whiteboardDropHint').hidden=false;});
  board.addEventListener('dragover',event=>{if(fileDrag(event)){event.preventDefault();event.dataTransfer.dropEffect='copy';}});
  board.addEventListener('dragleave',event=>{if(fileDrag(event)&&--dragDepth<=0)clearDrop();});
  board.addEventListener('drop',event=>{if(!fileDrag(event))return;event.preventDefault();event.stopPropagation();clearDrop();enqueueFiles(Array.from(event.dataTransfer.files),point(event));});
  document.addEventListener('dragover',event=>{if(fileDrag(event))event.preventDefault();});
  document.addEventListener('drop',event=>{if(!fileDrag(event))return;event.preventDefault();clearDrop();status('Bilder und PDFs bitte auf die Tafel ziehen.');});
  function scaleImage(obj,initial,corner,dx,dy){
    const east=corner.endsWith('e'),south=corner.startsWith('s'),ax=east?initial.x:initial.x+initial.width,ay=south?initial.y:initial.y+initial.height;
    const maximum=Math.min((east?1000-ax:ax)/initial.width,(south?600-ay:ay)/initial.height);
    const factor=clamp(((initial.width+(east?dx:-dx))*initial.width+(initial.height+(south?dy:-dy))*initial.height)/(initial.width**2+initial.height**2),Math.min(1,12/Math.min(initial.width,initial.height)),maximum);
    obj.width=initial.width*factor;obj.height=initial.height*factor;obj.x=east?ax:ax-obj.width;obj.y=south?ay:ay-obj.height;
  }
  function scaleSelected(obj,initial,corner,dx,dy){
    if(obj.type!=='shape'){scaleImage(obj,initial,corner,dx,dy);return;}
    const east=corner.endsWith('e'),south=corner.startsWith('s'),ax=east?initial.x:initial.x+initial.width,ay=south?initial.y:initial.y+initial.height;
    const minimum=['line','arrow'].includes(obj.kind)?0:1;obj.width=clamp(initial.width+(east?dx:-dx),minimum,east?1000-ax:ax);obj.height=clamp(initial.height+(south?dy:-dy),minimum,south?600-ay:ay);obj.x=east?ax:ax-obj.width;obj.y=south?ay:ay-obj.height;
  }
  document.querySelectorAll('[data-image-corner]').forEach(handle=>{
    let resizing=null;
    handle.onpointerdown=event=>{if(event.button!==0||!['image','shape'].includes(selected?.type))return;remember();resizing={obj:selected,initial:structuredClone(selected),p:point(event)};handle.setPointerCapture(event.pointerId);event.preventDefault();event.stopPropagation();};
    handle.onpointermove=event=>{if(!resizing)return;const p=point(event);scaleSelected(resizing.obj,resizing.initial,handle.dataset.imageCorner,p.x-resizing.p.x,p.y-resizing.p.y);draw();};
    const end=event=>{if(!resizing)return;if(event.type==='pointercancel')Object.assign(resizing.obj,resizing.initial);resizing=null;draw();persist();};
    handle.onpointerup=end;handle.onpointercancel=end;handle.onlostpointercapture=end;
    handle.onkeydown=event=>{if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)||!['image','shape'].includes(selected?.type))return;event.preventDefault();remember();const direction=['ArrowUp','ArrowLeft'].includes(event.key)?-.05:.05;scaleSelected(selected,structuredClone(selected),handle.dataset.imageCorner,(handle.dataset.imageCorner.endsWith('e')?1:-1)*selected.width*direction,(handle.dataset.imageCorner.startsWith('s')?1:-1)*selected.height*direction);draw();persist();};
  });
  let cropObject=null,cropDraft=null,cropGesture=null,cropRevision=0;
  const fullCrop=()=>({x:0,y:0,width:1,height:1});
  function closeCrop(){cropRevision++;cropObject=null;cropGesture=null;if($('cropDialog').open)$('cropDialog').close();}
  function showCrop(){
    const frame=$('cropFrame');frame.style.left=cropDraft.x*100+'%';frame.style.top=cropDraft.y*100+'%';frame.style.width=cropDraft.width*100+'%';frame.style.height=cropDraft.height*100+'%';
    for(const [id,key]of [['cropLeft','x'],['cropTop','y'],['cropWidth','width'],['cropHeight','height']])$(id).value=String(Math.round(cropDraft[key]*1000)/10);
    $('cropApply').disabled=cropDraft.width<.01||cropDraft.height<.01;
  }
  $('whiteboardCrop').onclick=async()=>{
    if(selected?.type!=='image')return;const obj=selected,revision=++cropRevision,boardVersion=boardRevision,image=imageFor(obj.src);
    try{await image.decode();if(revision!==cropRevision||boardVersion!==boardRevision||!objects.includes(obj))return;
      cropObject=obj;cropDraft={...(obj.crop||fullCrop())};const target=$('cropPreview'),scale=Math.min(1,1200/Math.max(image.naturalWidth,image.naturalHeight));target.width=Math.max(1,Math.round(image.naturalWidth*scale));target.height=Math.max(1,Math.round(image.naturalHeight*scale));target.getContext('2d').drawImage(image,0,0,target.width,target.height);$('cropStatus').textContent='Das Original bleibt erhalten. Änderungen lassen sich rückgängig machen.';$('cropDialog').showModal();showCrop();
    }catch{status('Das Bild konnte nicht zum Zuschneiden geöffnet werden.');}
  };
  $('cropClose').onclick=closeCrop;$('cropCancel').onclick=closeCrop;$('cropDialog').addEventListener('cancel',closeCrop);
  $('cropReset').onclick=()=>{cropDraft=fullCrop();showCrop();};
  const cropPoint=event=>{const r=$('cropPreview').getBoundingClientRect();return {x:clamp((event.clientX-r.left)/r.width,0,1),y:clamp((event.clientY-r.top)/r.height,0,1)};};
  $('cropStage').onpointerdown=event=>{if(event.button!==0||!cropDraft)return;const corner=event.target.dataset.cropCorner,p=cropPoint(event);cropGesture={initial:{...cropDraft},anchor:corner?{x:corner.endsWith('e')?cropDraft.x:cropDraft.x+cropDraft.width,y:corner.startsWith('s')?cropDraft.y:cropDraft.y+cropDraft.height}:p};$('cropStage').setPointerCapture(event.pointerId);event.preventDefault();};
  $('cropStage').onpointermove=event=>{if(!cropGesture)return;const p=cropPoint(event),a=cropGesture.anchor;cropDraft={x:Math.min(p.x,a.x),y:Math.min(p.y,a.y),width:Math.abs(p.x-a.x),height:Math.abs(p.y-a.y)};showCrop();};
  const endCrop=event=>{if(!cropGesture)return;if(event.type==='pointercancel'){cropDraft=cropGesture.initial;showCrop();}cropGesture=null;};
  $('cropStage').onpointerup=endCrop;$('cropStage').onpointercancel=endCrop;$('cropStage').onlostpointercapture=endCrop;
  for(const id of ['cropLeft','cropTop','cropWidth','cropHeight'])$(id).onchange=()=>{
    const values=['cropLeft','cropTop','cropWidth','cropHeight'].map(key=>Number($(key).value)/100);if(!values.every(Number.isFinite))return;
    const x=clamp(values[0],0,.99),y=clamp(values[1],0,.99);cropDraft={x,y,width:clamp(values[2],.01,1-x),height:clamp(values[3],.01,1-y)};showCrop();
  };
  $('cropApply').onclick=()=>{
    if(!cropObject||!objects.includes(cropObject)||$('cropApply').disabled)return;
    const obj=cropObject,old=obj.crop||fullCrop(),next={...cropDraft},width=obj.width*next.width/old.width,height=obj.height*next.height/old.height,factor=Math.min(1,1000/width,600/height);
    remember();const x=obj.x+obj.width*(next.x-old.x)/old.width,y=obj.y+obj.height*(next.y-old.y)/old.height;obj.width=width*factor;obj.height=height*factor;obj.x=clamp(x,0,1000-obj.width);obj.y=clamp(y,0,600-obj.height);
    if(next.x===0&&next.y===0&&next.width===1&&next.height===1)delete obj.crop;else obj.crop=next;
    selected=obj;closeCrop();draw();persist();status('Ausschnitt übernommen. Das Original bleibt für spätere Änderungen erhalten.');
  };

  let saved=window.initialWhiteboardState;
  if(!saved)try{saved=JSON.parse(localStorage.getItem('klassenampel-whiteboard')||'null');}catch{}
  function restore(saved){
    $('whiteboardShape').value=Object.hasOwn(shapeNames,saved?.shapeKind)?saved.shapeKind:'rectangle';$('whiteboardShapeFill').checked=saved?.shapeFilled===true;
    $('whiteboardEraserMode').value=saved?.eraserMode==='object'?'object':'pixel';
    boardRevision++;pickingColor=false;importQueue.length=0;closePdf();closeCrop();clearDrop();objects=[];selected=null;gesture=null;undo.length=0;images.clear();
  if(saved?.version===1&&Array.isArray(saved.objects)){
    for(const obj of saved.objects){
      if(obj.type==='stroke'&&Array.isArray(obj.points)&&Number.isFinite(obj.width)&&/^#[0-9a-f]{6}$/i.test(obj.color)){
        const points=obj.points.filter(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)).map(p=>({x:clamp(p.x,0,1000),y:clamp(p.y,0,600)}));
        if(points.length)objects.push({type:'stroke',points,width:clamp(obj.width,1,96),color:obj.color,erase:obj.erase===true,...(['marker','chalk'].includes(obj.brush)?{brush:obj.brush}:{}),opacity:Number.isFinite(obj.opacity)?clamp(obj.opacity,0,1):1});
      }else if(obj.type==='shape'&&Object.hasOwn(shapeNames,obj.kind)&&[obj.x,obj.y,obj.width,obj.height,obj.strokeWidth].every(Number.isFinite)&&/^#[0-9a-f]{6}$/i.test(obj.color)){
        const x=clamp(obj.x,0,999),y=clamp(obj.y,0,599),minimum=['line','arrow'].includes(obj.kind)?0:1;if(minimum===0&&Math.hypot(obj.width,obj.height)<1)continue;objects.push({type:'shape',kind:obj.kind,x,y,width:clamp(obj.width,minimum,1000-x),height:clamp(obj.height,minimum,600-y),strokeWidth:clamp(obj.strokeWidth,1,96),color:obj.color,filled:obj.filled===true,opacity:Number.isFinite(obj.opacity)?clamp(obj.opacity,0,1):1,reverseX:obj.reverseX===true,reverseY:obj.reverseY===true});
      }else if(obj.type==='text'&&typeof obj.text==='string'&&[obj.x,obj.y,obj.size].every(Number.isFinite)&&/^#[0-9a-f]{6}$/i.test(obj.color)){
        objects.push({type:'text',text:obj.text.slice(0,2000),x:clamp(obj.x,0,1000),y:clamp(obj.y,0,600),size:clamp(obj.size,12,96),color:obj.color,...(['inherit','Arial','Georgia','Consolas'].includes(obj.fontFamily)?{fontFamily:obj.fontFamily}:{}),...(['left','center','right'].includes(obj.align)?{align:obj.align}:{}),...Object.fromEntries(['bold','italic','underline'].filter(key=>typeof obj[key]==='boolean').map(key=>[key,obj[key]])),width:Number.isFinite(obj.width)?clamp(obj.width,90,1000):320,height:Number.isFinite(obj.height)?clamp(obj.height,45,600):100,opacity:Number.isFinite(obj.opacity)?clamp(obj.opacity,0,1):1});
      }else if(obj.type==='image'&&typeof obj.src==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(obj.src)&&[obj.x,obj.y,obj.width,obj.height].every(Number.isFinite)){
        const c=obj.crop;const crop=c&&[c.x,c.y,c.width,c.height].every(Number.isFinite)&&c.x>=0&&c.y>=0&&c.width>0&&c.height>0&&c.x+c.width<=1.000001&&c.y+c.height<=1.000001?{x:c.x,y:c.y,width:Math.min(c.width,1-c.x),height:Math.min(c.height,1-c.y)}:null;
        objects.push({type:'image',src:obj.src,...(crop?{crop}:{}),...(typeof obj.sourceName==='string'?{sourceName:obj.sourceName.slice(0,140)}:{}),x:clamp(obj.x,0,1000),y:clamp(obj.y,0,600),width:clamp(obj.width,1,1000),height:clamp(obj.height,1,600),opacity:Number.isFinite(obj.opacity)?clamp(obj.opacity,0,1):1});
      }
    }
  }
    draw();
  }
  restore(saved);
  window.whiteboard={
    restore:state=>{restore(state);persist();},snapshot,
    prepareExport:clone=>{for(const id of ['cropDialog','pdfDialog'])clone.querySelector('#'+id)?.removeAttribute('open');clone.querySelector('#whiteboardImageSelection').hidden=true;clone.querySelector('#whiteboardDropHint').hidden=true;clone.querySelector('#whiteboardModule').classList.remove('file-drop-target');clone.querySelector('#whiteboardTextLayer')?.replaceChildren();clone.querySelector('#pdfDialog')?.removeAttribute('open');clone.querySelector('#whiteboardObjects')?.replaceChildren();clone.querySelector('#pdfStatus').textContent='';clone.querySelector('#pdfPageCount').textContent='';clone.querySelector('#pdfInsert').disabled=true;}
  };
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['style']});
  new ResizeObserver(syncTextFields).observe(canvas);
  draw();
})();
