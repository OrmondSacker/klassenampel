(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const root=document.querySelector('main');
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const names={mainScreen:'Spielwelt',task:'Aufgabe',countdown:'Countdown',hud:'Spielstand',signal:'Ampelstatus',discoveries:'Entdeckungen',microphone:'Lautstärkeampel',round:'Spielrunde',worldPicker:'Spielwelt',sharing:'Speichern und Teilen',unlocks:'Freischaltungen',modules:'Module',screensaver:'Bildschirmschoner',fonts:'Schrift',teaching:'Unterricht',penalties:'Konsequenzen',calibration:'Mikrofonabgleich',whiteboard:'Tafel'};
  document.querySelectorAll('details').forEach((el,i)=>{
    if(!el.id)el.id=el.dataset.board?'details-'+el.dataset.board:'details-view-'+i;
  });
  const moduleSettingsTargets={microphone:'details-calibration',mainScreen:'details-worldPicker',task:'appearanceSettings',countdown:'countdownSettings',whiteboard:'appearanceSettings'};
  const entries=Array.from(document.querySelectorAll('[data-board]'),el=>({id:el.dataset.board,el,home:null}));
  const depth=el=>{let n=0;for(let p=el.parentElement;p;p=p.parentElement)n++;return n;};
  entries.sort((a,b)=>depth(b.el)-depth(a.el));
  const layer=document.createElement('div');layer.id='moduleLayer';root.append(layer);
  let items={},appearance={},colors={},locked={},visible={},preset='world',topLayer=20,automatic=false;
  const history=[];
  const minimum={mainScreen:[320,600],microphone:[260,220],task:[240,170],countdown:[210,260],whiteboard:[320,300]};
  const minimumHeight=entry=>{
    if(entry.el.tagName==='DETAILS'&&!entry.el.open)return 54;
    if(entry.el.querySelector(':scope > .module-body')?.hidden)return 48;
    if(entry.id==='mainScreen')return Math.max(300,240+(entry.el.querySelector('.game-footer')?.getBoundingClientRect().height||0)+2);
    return minimum[entry.id][1];
  };
  const baseColors=new Map(entries.map(entry=>[entry.id,getComputedStyle(entry.el).backgroundColor]));
  const gap=12,snapDistance=10,edgeDistance=5,sizeTolerance=8;
  const large=id=>['mainScreen','whiteboard'].includes(id);
  const shown=entry=>!entry.el.hidden&&getComputedStyle(entry.el).display!=='none'&&entry.el.getBoundingClientRect().width>0;
  let restoring=true,gripFocus=null,layoutRevision=0;
  const folded=new Map();
  function canDock(id,target){
    const visited=new Set([id]);
    for(let next=target;next;next=items[next]?.dock?.target??items[next]?.parent?.target??entries.find(e=>e.id===next)?.el.parentElement?.closest('[data-board]')?.dataset.board){
      if(visited.has(next))return false;
      visited.add(next);
    }
    return true;
  }
  function edgePosition(rect,side,width,height){
    if(side==='left')return {x:rect.left-gap-width,y:rect.top};
    if(side==='right')return {x:rect.right+gap,y:rect.top};
    if(side==='top')return {x:rect.left,y:rect.top-gap-height};
    return {x:rect.left,y:rect.bottom+gap};
  }
  function areaRect(el){
    const r=el.getBoundingClientRect(),base=root.getBoundingClientRect();
    return {left:r.left-base.left,top:r.top-base.top,right:r.right-base.left,bottom:r.bottom-base.top,width:r.width,height:r.height};
  }
  function contains(a,b){
    return a.width>b.width+8&&a.height>b.height+8&&b.left>=a.left-2&&b.top>=a.top-2&&b.right<=a.right+2&&b.bottom<=a.bottom+2;
  }
  function parentFor(entry,point=null){
    if(large(entry.id))return;
    const candidates=entries.filter(other=>large(other.id)&&other!==entry&&shown(other)&&canDock(entry.id,other.id)).map(other=>({entry:other,rect:areaRect(other.el),surface:areaRect(other.el.querySelector(other.id==='mainScreen'?'.world':'#whiteboardSurface'))}));
    const base=root.getBoundingClientRect();
    return candidates.filter(parent=>contains(parent.surface,areaRect(entry.el))||(point&&parent.surface.width>96&&parent.surface.height>76&&point.x-base.left>=parent.surface.left-6&&point.x-base.left<=parent.surface.right+6&&point.y-base.top>=parent.surface.top-12&&point.y-base.top<=parent.surface.bottom+6)).sort((a,b)=>point?(Number(b.entry.el.style.zIndex)||0)-(Number(a.entry.el.style.zIndex)||0)||a.rect.width*a.rect.height-b.rect.width*b.rect.height:a.rect.width*a.rect.height-b.rect.width*b.rect.height)[0];
  }
  function assignParent(entry,point=null){
    const p=items[entry.id];if(!p||p.dock)return;delete p.parent;
    const parent=parentFor(entry,point);if(!parent)return;
    const r=areaRect(entry.el);p.parent={target:parent.entry.id,surface:true,x:(r.left-parent.surface.left)/parent.surface.width,y:(r.top-parent.surface.top)/parent.surface.height};
  }
  function adoptChildren(){} // Group membership is explicit; overlap never adopts unrelated modules.
  function remember(){history.push(snapshot());if(history.length>20)history.shift();$('layoutUndo').disabled=false;}
  function applyAppearance(entry){
    const opacity=1-(appearance[entry.id]||0)/100;
    entry.el.style.setProperty('--module-opacity',opacity);
    entry.el.style.setProperty('--module-accent',colors[entry.id]||'#7196ad');
    entry.el.classList.toggle('module-locked',locked[entry.id]===true);
    if(['mainScreen','microphone','whiteboard'].includes(entry.id))entry.el.hidden=visible[entry.id]===false;
    if(Object.hasOwn(appearance,entry.id)){
      const numbers=baseColors.get(entry.id).match(/[\d.]+/g);
      if(numbers?.length>=3)entry.el.style.backgroundColor='rgba('+numbers.slice(0,3).join(',')+','+opacity*(numbers[3]===undefined?1:Number(numbers[3]))+')';
    }
  }
  function snap(entry,resize,inside=false,excluded=new Set()){
    const p=items[entry.id],width=root.clientWidth;
    if(!resize)delete p.dock;
    const context=containerOf(entry.id);
    const own={x:p.x*width,y:p.y,width:p.width*width,height:p.height};
    let best=null;
    for(const other of entries){
      if(containerOf(other.id)!==context||excluded.has(other.id)||(inside&&large(other.id))||other===entry||entry.el.contains(other.el)||other.el.hidden||getComputedStyle(other.el).display==='none'||!canDock(entry.id,other.id))continue;
      const r=areaRect(other.el);
      if(resize){
        if(Math.abs(own.width-r.width)<=sizeTolerance)p.width=r.width/width;
        if(Math.abs(own.height-r.height)<=sizeTolerance)p.height=r.height;
        continue;
      }
      for(const side of ['left','right','top','bottom']){
        const horizontal=side==='left'||side==='right';
        const ratio=horizontal?own.height/r.height:own.width/r.width;
        if(!horizontal&&(ratio<.5||ratio>2))continue;
        const candidateWidth=horizontal?own.width:r.width,candidateHeight=own.height;
        const candidate=edgePosition(r,side,candidateWidth,candidateHeight);
        // Side attachment preserves vertical position and independent heights.
        if(horizontal){
          candidate.y=clamp(own.y,r.top,Math.max(r.top,r.bottom-own.height));
          if(Math.abs(own.y-r.top)<=snapDistance)candidate.y=r.top;
          else if(Math.abs(own.y+own.height-r.bottom)<=snapDistance)candidate.y=Math.max(r.top,r.bottom-own.height);
        }
        const distance=Math.max(Math.abs(candidate.x-own.x),Math.abs(candidate.y-own.y));
        if(candidate.x<0||candidate.x+candidateWidth>width||candidate.y<0||distance>snapDistance)continue;
        if(!best||distance<best.distance)best={target:other.id,side,distance,width:candidateWidth,height:candidateHeight,...(horizontal&&Math.abs(candidate.y-r.top)>.5?{offset:(candidate.y-r.top)/r.height}:{}),...candidate};
      }
    }
    if(best){p.x=best.x/width;p.y=best.y;p.width=best.width/width;p.height=best.height;delete p.parent;p.dock={target:best.target,side:best.side,...(best.offset!==undefined?{offset:best.offset}:{})};}
    else if(!resize&&!inside&&!p.parent){
      if(p.x*width<=edgeDistance)p.x=0;
      else if(width-(p.x*width+own.width)<=edgeDistance)p.x=Math.max(0,1-own.width/width);
      if(p.y<=edgeDistance)p.y=0;
    }
    entry.el.classList.toggle('module-snapped',Boolean(best));
  }
  function syncConnections(){
    const links=new Map(entries.map(entry=>[entry.id,new Set()]));
    for(const entry of entries){const relation=items[entry.id]?.dock??items[entry.id]?.parent;if(relation&&links.has(relation.target)&&shown(entry)&&shown(entries.find(other=>other.id===relation.target))){links.get(entry.id).add(relation.target);links.get(relation.target).add(entry.id);}}
    const palette=document.documentElement.dataset.theme==='light'?['#178f78','#8b65b4','#bc7b23','#347fb8']:['#7ce4c7','#c5a5ff','#f2bf75','#8bbdff'],visited=new Set();let group=0;
    for(const entry of [...entries].sort((a,b)=>a.id.localeCompare(b.id))){
      if(visited.has(entry.id))continue;const component=[],queue=[entry.id];
      while(queue.length){const id=queue.shift();if(visited.has(id))continue;visited.add(id);component.push(id);queue.push(...links.get(id));}
      const connected=component.length>1,color=connected?palette[group++%palette.length]:'';
      for(const id of component){const other=entries.find(candidate=>candidate.id===id);other.el.classList.toggle('module-connected',connected);other.el.dataset.connection=connected?'connected':'loose';if(color)other.el.style.setProperty('--connection-color',color);else other.el.style.removeProperty('--connection-color');
        const peers=[...links.get(id)].map(peer=>names[peer]),handle=other.el.querySelector('.move-grip');other.el.classList.toggle('module-solo',gripFocus?.id===id&&gripFocus.mode==='single');if(handle){handle.title=gripFocus?.id===id&&gripFocus.mode==='single'?'Nur dieses Modul verschieben':connected?'Mit angehefteten Modulen verschieben. Erneut auf den Griff klicken, um nur dieses Modul zu lösen.':'Verschieben · nicht verbunden';handle.setAttribute('aria-description',gripFocus?.id===id&&gripFocus.mode==='single'?'Einzelauswahl':'Gruppenbewegung');}
      }
    }
  }
  function ancestors(id){
    const ids=new Set();for(let next=items[id]?.dock?.target??items[id]?.parent?.target;next&&!ids.has(next);next=items[next]?.dock?.target??items[next]?.parent?.target)ids.add(next);return ids;
  }
  function containerOf(id){
    if(items[id]?.parent)return items[id].parent.target;
    const seen=new Set();for(let next=items[id]?.dock?.target;next&&!seen.has(next);next=items[next]?.dock?.target){seen.add(next);if(items[next]?.parent)return items[next].parent.target;}
    return null;
  }
  function overlaps(a,b){return a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;}
  function allowedOverlap(a,b){return (large(a.id)&&ancestors(b.id).has(a.id)&&containerOf(b.id)===a.id)||(large(b.id)&&ancestors(a.id).has(b.id)&&containerOf(a.id)===b.id);}
  function moveTo(entry,x,y){
    const p=items[entry.id],r=areaRect(entry.el);if(!p||locked[entry.id])return false;
    delete p.dock;p.x=clamp(x,0,Math.max(0,root.clientWidth-r.width))/root.clientWidth;p.y=Math.max(0,y);
    if(p.parent){const host=entries.find(other=>other.id===p.parent.target),hr=areaRect(p.parent.surface?host.el.querySelector(host.id==='mainScreen'?'.world':'#whiteboardSurface'):host.el);if(p.x*root.clientWidth<hr.left||p.x*root.clientWidth+r.width>hr.right||p.y<hr.top||p.y+r.height>hr.bottom)delete p.parent;else{p.parent.x=(p.x*root.clientWidth-hr.left)/hr.width;p.parent.y=(p.y-hr.top)/hr.height;}}
    refresh();return true;
  }
  function insertion(entry,baseline,excluded=new Set()){
    const r=areaRect(entry.el),context=containerOf(entry.id),others=entries.filter(other=>!excluded.has(other.id)&&other!==entry&&shown(other)&&!ancestors(other.id).has(entry.id)&&containerOf(other.id)===context&&!allowedOverlap(entry,other));let best=null;
    for(const a of others)for(const b of others){
      if(a===b)continue;const ar=baseline[a.id],br=baseline[b.id];if(!ar||!br)continue;
      for(const axis of ['y','x']){
        const vertical=axis==='y',start=vertical?'top':'left',finish=vertical?'bottom':'right',cross=vertical?'left':'top',crossEnd=vertical?'right':'bottom',size=vertical?'height':'width';
        if(ar[finish]>br[start]+1||br[start]-ar[finish]>r[size]+gap*3)continue;
        const center=(r[start]+r[finish])/2;if(center<ar[start]+ar[size]/2||center>br[start]+br[size]/2)continue;
        if(Math.min(r[crossEnd],ar[crossEnd],br[crossEnd])-Math.max(r[cross],ar[cross],br[cross])<Math.min(50,r[vertical?'width':'height']*.25))continue;
        if(!overlaps(r,ar)&&!overlaps(r,br))continue;
        const distance=Math.abs(center-(ar[finish]+br[start])/2);if(!best||distance<best.distance)best={a,b,ar,br,vertical,distance};
      }
    }
    if(!best)return false;
    const {a,b,ar,br,vertical}=best,own=areaRect(entry.el),start=vertical?'top':'left',finish=vertical?'bottom':'right',size=vertical?'height':'width';
    let position=own[start],before=Math.min(ar[start],position-gap-ar[size]),after=Math.max(br[start],position+own[size]+gap);
    const lower=vertical?Math.max(0,document.querySelector('.masthead').getBoundingClientRect().bottom-root.getBoundingClientRect().top+gap):0;
    if(before<lower){position+=lower-before;before=lower;after=Math.max(after,position+own[size]+gap);}
    if(locked[a.id]){before=ar[start];position=Math.max(position,ar[finish]+gap);after=Math.max(after,position+own[size]+gap);}
    if(locked[b.id]&&after>br[start]+1){position=br[start]-own[size]-gap;before=Math.min(before,position-ar[size]-gap);after=br[start];}
    if(before<lower||position<before+ar[size]+gap-1||after<position+own[size]+gap-1||(!vertical&&after+br[size]>root.clientWidth))return false;
    if(items[a.id]?.dock?.target===b.id)delete items[a.id].dock;
    moveTo(entry,vertical?own.left:position,vertical?position:own.top);moveTo(a,vertical?ar.left:before,vertical?before:ar.top);moveTo(b,vertical?br.left:after,vertical?after:br.top);
    const side=vertical?'bottom':'right',aligned=Math.abs((vertical?ar.left:ar.top)-(vertical?br.left:br.top))<=snapDistance&&Math.abs((vertical?own.left:own.top)-(vertical?ar.left:ar.top))<=snapDistance;
    if(aligned&&!locked[entry.id]&&canDock(entry.id,a.id)){items[entry.id].dock={target:a.id,side};delete items[entry.id].parent;if(!locked[b.id]&&canDock(b.id,entry.id)){items[b.id].dock={target:entry.id,side};delete items[b.id].parent;}}
    refresh();return true;
  }
  function settle(entry=null){
    const protectedIds=new Set(entry?[entry.id,...ancestors(entry.id)]:[]);
    for(let pass=0;pass<50;pass++){
      const visibleEntries=entries.filter(shown);let collision=null;
      outer:for(let i=0;i<visibleEntries.length;i++)for(let j=i+1;j<visibleEntries.length;j++){const a=visibleEntries[i],b=visibleEntries[j];if(allowedOverlap(a,b)||!overlaps(areaRect(a.el),areaRect(b.el)))continue;collision=[a,b];break outer;}
      if(!collision)break;let [anchor,moving]=collision;
      const priority=e=>locked[e.id]?100:entry&&large(entry.id)&&large(e.id)&&e.id!==entry.id?75:protectedIds.has(e.id)?50:0;
      if(priority(moving)>priority(anchor)||(priority(moving)===priority(anchor)&&areaRect(moving.el).top<areaRect(anchor.el).top))[anchor,moving]=[moving,anchor];
      if(locked[moving.id])break;
      if(ancestors(anchor.id).has(moving.id)){const p=items[anchor.id];delete p.dock;delete p.parent;}
      const a=areaRect(anchor.el),b=areaRect(moving.el);let x=b.left,y=a.bottom+gap;
      const sameRow=Math.abs((a.top+a.height/2)-(b.top+b.height/2))<Math.min(a.height,b.height)*.45;
      if(pass<8&&sameRow&&root.clientWidth>=a.width+b.width+gap){const right=b.left+b.width/2>=a.left+a.width/2;if(right&&a.right+gap+b.width<=root.clientWidth){x=a.right+gap;y=b.top;}else if(!right&&a.left-gap-b.width>=0){x=a.left-gap-b.width;y=b.top;}}
      moveTo(moving,x,y);
    }
    refresh();
  }
  function dropTargets(entry){const parent=parentFor(entry);for(const host of entries.filter(other=>large(other.id)))host.el.querySelector(host.id==='mainScreen'?'.world':'#whiteboardSurface').classList.toggle('drop-target',parent?.entry===host);}
  function clearTargets(){document.querySelectorAll('.drop-target').forEach(el=>el.classList.remove('drop-target'));}
  function dockGroup(id){
    const result=new Set(),queue=[id];while(queue.length){const next=queue.shift();if(result.has(next))continue;result.add(next);if(items[next]?.dock)queue.push(items[next].dock.target);for(const other of entries)if(items[other.id]?.dock?.target===next)queue.push(other.id);}return result;
  }
  function normalizeColumn(entry,redraw=true){
    // Older layouts may attach the upper box to the lower one. Orient the same
    // visible column from top to bottom so dragging its top always carries it.
    const component=new Set(),queue=[entry.id];
    while(queue.length){const id=queue.shift();if(component.has(id))continue;component.add(id);const d=items[id]?.dock;if(d&&['top','bottom'].includes(d.side))queue.push(d.target);for(const other of entries){const d=items[other.id]?.dock;if(d?.target===id&&['top','bottom'].includes(d.side))queue.push(other.id);}}
    if(component.size<2||![...component].some(id=>items[id]?.dock?.side==='top'))return;
    const column=entries.filter(other=>component.has(other.id)&&items[other.id]).sort((a,b)=>items[a.id].y-items[b.id].y),parent=column.map(other=>items[other.id]?.parent).find(Boolean);
    for(const other of column){const p=items[other.id];if(p?.dock&&['top','bottom'].includes(p.dock.side))delete p.dock;delete p.parent;}
    if(parent){const first=column[0],host=entries.find(other=>other.id===parent.target),r=areaRect(first.el),hr=areaRect(parent.surface?host.el.querySelector(host.id==='mainScreen'?'.world':'#whiteboardSurface'):host.el);items[first.id].parent={...parent,x:(r.left-hr.left)/hr.width,y:(r.top-hr.top)/hr.height};}
    for(let i=1;i<column.length;i++)items[column[i].id].dock={target:column[i-1].id,side:'bottom'};
    if(redraw)refresh();
  }
  function extractOne(entry){
    const p=items[entry.id],r=areaRect(entry.el),upper=p.dock?.side==='bottom'?p.dock.target:null;
    const below=entries.filter(other=>items[other.id]?.dock?.target===entry.id&&items[other.id].dock.side==='bottom').sort((a,b)=>areaRect(a.el).top-areaRect(b.el).top);
    for(const other of entries){const d=items[other.id]?.dock;if(d?.target===entry.id)delete items[other.id].dock;}
    const next=below[0];
    if(next&&!locked[next.id]){
      if(upper)items[next.id].dock={target:upper,side:'bottom'};
      else{if(p.parent)items[next.id].parent=structuredClone(p.parent);moveTo(next,r.left,r.top);}
    }
    for(let i=1;i<below.length;i++)if(!locked[below[i].id])items[below[i].id].dock={target:below[i-1].id,side:'bottom'};
    delete p.dock;delete p.parent;refresh();
  }
  function releaseFixedFollowers(entry){for(const other of entries)if(locked[other.id]&&ancestors(other.id).has(entry.id)){delete items[other.id].dock;delete items[other.id].parent;}}
  function snapshot(){return {version:2,items:structuredClone(items),appearance:{...appearance},colors:{...colors},locked:{...locked},visible:Object.fromEntries(entries.map(e=>[e.id,!e.el.hidden])),preset,automatic};}
  function persist(){
    try{localStorage.setItem('klassenampel-modules',JSON.stringify(snapshot()));}catch{}
  }
  function refresh(){
    for(const entry of entries)applyAppearance(entry);
    const width=root.clientWidth,widths=new Map();
    // Resolve shared dock widths before measuring wrapping footer content.
    function resolvedWidth(entry,visiting=new Set()){
      if(widths.has(entry.id))return widths.get(entry.id);
      const p=items[entry.id];if(!p)return entry.el.getBoundingClientRect().width;
      let size=Math.min(width,Math.max(Math.min(width,minimum[entry.id][0]),p.width*width));
      if(!visiting.has(entry.id)&&p.dock&&['top','bottom'].includes(p.dock.side)){
        const target=entries.find(other=>other.id===p.dock.target);
        if(target&&shown(target)){const next=new Set(visiting);next.add(entry.id);const shared=resolvedWidth(target,next);if(shared>0)size=shared;}
      }
      widths.set(entry.id,size);return size;
    }
    for(const entry of entries) {
      const p=items[entry.id];
      if(!p)continue;
      const size=resolvedWidth(entry);if(p.dock&&['top','bottom'].includes(p.dock.side))p.width=size/width;
      entry.el.style.width=size+'px';
      if(entry.id==='mainScreen'){
        const footer=entry.el.querySelector('.game-footer');
        if(!Number.isFinite(p.sceneHeight))p.sceneHeight=Math.max(240,p.height-footer.getBoundingClientRect().height-2);
        entry.el.style.setProperty('--game-scene-height',p.sceneHeight+'px');
        p.height=p.sceneHeight+footer.getBoundingClientRect().height+2;
      }
      entry.el.style.height=Math.max(minimumHeight(entry),p.height)+'px';
      entry.el.style.left=clamp(p.x*width,0,Math.max(0,width-size))+'px';
      entry.el.style.top=p.y+'px';
      entry.el.style.zIndex=large(entry.id)?(entry.id==='mainScreen'?1:2):Math.max(20,p.z);
    }
    if(!restoring){
      const resolved=new Set();
      function place(entry){
        if(resolved.has(entry.id))return;
        resolved.add(entry.id);
        const nativeParent=entry.el.parentElement?.closest('[data-board]');
        if(nativeParent){const ancestor=entries.find(other=>other.id===nativeParent.dataset.board);if(ancestor)place(ancestor);}
        const p=items[entry.id];
        const relation=p?.dock??p?.parent;
        if(!relation)return;
        const target=entries.find(other=>other.id===relation.target);
        if(!target||!canDock(entry.id,target.id)){delete p.dock;delete p.parent;return;}
        place(target);
        const r=areaRect(p.parent?.surface&&!p.dock?target.el.querySelector(target.id==='mainScreen'?'.world':'#whiteboardSurface'):target.el),own=entry.el.getBoundingClientRect();
        if(!r.width||!r.height)return;
        if(p.parent&&!p.dock){
          p.z=large(entry.id)?2:Math.max(20,p.z,Number(target.el.style.zIndex||1)+1);topLayer=Math.max(topLayer,p.z);entry.el.style.zIndex=p.z;
          const childWidth=Math.min(own.width,Math.max(80,r.width-16)),childHeight=Math.min(p.height,Math.max(60,r.height-16));
          p.width=childWidth/width;p.height=childHeight;
          p.x=(r.left+clamp(p.parent.x*r.width,0,Math.max(0,r.width-childWidth)))/width;
          p.y=r.top+clamp(p.parent.y*r.height,0,Math.max(0,r.height-childHeight));
          entry.el.style.width=childWidth+'px';entry.el.style.height=childHeight+'px';
          entry.el.style.left=p.x*width+'px';entry.el.style.top=p.y+'px';return;
        }
        if(p.dock.side==='top'||p.dock.side==='bottom'){p.width=r.width/width;entry.el.style.width=r.width+'px';}
        const current=entry.el.getBoundingClientRect();
        const position=edgePosition(r,p.dock.side,current.width,current.height);
        if(['left','right'].includes(p.dock.side)&&Number.isFinite(p.dock.offset))position.y=r.top+clamp(p.dock.offset*r.height,0,Math.max(0,r.height-current.height));
        if(position.x<0||position.x+current.width>width||position.y<0){delete p.dock;return;}
        p.x=position.x/width;p.y=position.y;
        entry.el.style.left=position.x+'px';entry.el.style.top=position.y+'px';
      }
      entries.forEach(place);
    }
    syncConnections();
    root.classList.toggle('free-layout',Object.keys(items).length>0);
    root.style.minHeight=Object.keys(items).length?Math.max(0,...Object.values(items).map(p=>p.y+p.height+30))+'px':'';
  }
  function detach(entry){
    if(items[entry.id])return;
    const rect=entry.el.getBoundingClientRect(),area=root.getBoundingClientRect();
    const placeholder=document.createElement('span');
    placeholder.dataset.moduleHome=entry.id;
    placeholder.hidden=true;
    entry.el.before(placeholder);entry.home=placeholder;
    items[entry.id]={x:clamp((rect.left-area.left)/root.clientWidth,0,1),y:Math.max(0,rect.top-area.top),width:rect.width/root.clientWidth,height:rect.height,z:entry.id==='mainScreen'?1:++topLayer};
    entry.el.classList.add('free-module');layer.append(entry.el);
    refresh();
  }
  function detachVisible(){
    // Capture every native box before taking any one out of the document flow.
    const visibleEntries=entries.filter(shown),native=new Map(visibleEntries.filter(entry=>!items[entry.id]).map(entry=>[entry.id,areaRect(entry.el)]));
    visibleEntries.forEach(detach);
    for(const [id,r]of native){const p=items[id];p.x=r.left/root.clientWidth;p.y=r.top;p.width=r.width/root.clientWidth;p.height=r.height;}
    refresh();
  }
  function restoreEntry(entry){
    if(!entry.home)return;
    entry.home.before(entry.el);entry.home.remove();entry.home=null;
    entry.el.classList.remove('free-module');
    for(const key of ['width','height','left','top','zIndex'])entry.el.style[key]='';
    entry.el.style.removeProperty('--game-scene-height');
  }
  function reset(){
    remember();automatic=false;
    for(const entry of [...entries].reverse())restoreEntry(entry);
    items={};refresh();persist();
    window.dispatchEvent(new Event('resize'));
  }
  function autoArrange(record=true){
    if(record)remember();automatic=true;
    const roots=entries.filter(e=>!e.el.hidden&&e.el.getBoundingClientRect().width>0&&!items[e.id]?.parent&&!e.el.parentElement?.closest('[data-board]'));
    const order=preset==='board'?['whiteboard','mainScreen','microphone','task','countdown']:preset==='task'?['task','countdown','microphone','mainScreen','whiteboard']:['mainScreen','microphone','task','countdown','whiteboard'];
    roots.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
    // Fixing a group protects it and its embedded modules. Other groups stay below it.
    const width=root.clientWidth,margin=parseFloat(getComputedStyle(root).paddingLeft)||12,available=width-margin*2;
    const columns=available>1050?3:available>650?2:1,cell=(available-gap*(columns-1))/columns;
    const header=document.querySelector('.masthead').getBoundingClientRect(),base=root.getBoundingClientRect();
    const floor=Math.max(header.bottom-base.top+gap,...roots.filter(e=>locked[e.id]).map(e=>areaRect(e.el).bottom+gap));
    const heights=Array(columns).fill(floor);
    for(const entry of roots){
      if(locked[entry.id])continue;
      detach(entry);const p=items[entry.id];delete p.dock;delete p.parent;
      const span=['mainScreen','whiteboard'].includes(entry.id)?Math.min(2,columns):1;
      let column=0,y=Infinity;
      for(let start=0;start<=columns-span;start++){const top=Math.max(...heights.slice(start,start+span));if(top<y){y=top;column=start;}}
      const size=cell*span+gap*(span-1);p.width=size/width;p.x=(margin+column*(cell+gap))/width;p.y=y;
      entry.el.style.width=size+'px';entry.el.style.height='auto';delete p.sceneHeight;entry.el.style.removeProperty('--game-scene-height');
      p.height=Math.max(minimumHeight(entry),entry.el.getBoundingClientRect().height);
      for(let i=column;i<column+span;i++)heights[i]=y+p.height+gap;
    }
    refresh();persist();syncChoices();
  }
  function bind(handle,entry,resize){
    let drag=null;
    handle.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();});
    handle.onpointerdown=event=>{
      if(event.button!==0||locked[entry.id])return;
      const cancelState=snapshot();remember();automatic=false;
      const rect=entry.el.getBoundingClientRect();
      detachVisible();
      detach(entry);
      adoptChildren(entry);
      if(!resize)normalizeColumn(entry);
      const connected=entry.el.dataset.connection==='connected';
      if(!resize)gripFocus={id:entry.id,mode:connected&&gripFocus?.id===entry.id?'single':'group'};
      drag={x:event.clientX,y:event.clientY,width:rect.width,height:rect.height,dx:event.clientX-rect.left,dy:event.clientY-rect.top,initial:structuredClone(items[entry.id]),layout:structuredClone(items),rects:Object.fromEntries(entries.filter(shown).map(other=>[other.id,areaRect(other.el)])),cancelState,moved:false,extracted:false,single:!resize&&gripFocus?.mode==='single',excluded:!resize&&gripFocus?.mode==='single'?dockGroup(entry.id):new Set()};
      items[entry.id].z=entry.id==='mainScreen'?1:++topLayer;
      handle.setPointerCapture(event.pointerId);event.preventDefault();event.stopPropagation();refresh();
    };
    handle.onpointermove=event=>{
      if(!drag)return;
      if(!drag.moved&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<4)return;
      if(!drag.moved){items=structuredClone(drag.layout);if(drag.single)extractOne(entry);else if(!resize)releaseFixedFollowers(entry);drag.layout=structuredClone(items);}
      drag.moved=true;items=structuredClone(drag.layout);refresh();
      const p=items[entry.id],rect=root.getBoundingClientRect(),width=root.clientWidth;
      if(!resize){delete p.parent;delete p.dock;}
      if(resize){
        p.width=clamp((drag.width+event.clientX-drag.x)/width,Math.min(width,minimum[entry.id][0])/width,1);
        p.height=clamp(drag.height+event.clientY-drag.y,minimum[entry.id][1],3000);
      }else{
        p.x=clamp((event.clientX-rect.left-drag.dx)/width,0,Math.max(0,1-entry.el.offsetWidth/width));
        p.y=clamp(event.clientY-rect.top-drag.dy,0,20000);
      }
      if(resize&&!event.altKey)snap(entry,true);
      else if(event.altKey)delete p.dock;
      if(resize&&entry.id==='mainScreen'){entry.el.style.width=p.width*width+'px';p.sceneHeight=Math.max(240,p.height-entry.el.querySelector('.game-footer').offsetHeight-2);}
      refresh();if(!resize)assignParent(entry,{x:event.clientX,y:event.clientY});refresh();
      const inserted=!resize&&!large(entry.id)&&insertion(entry,drag.rects,drag.excluded);if(!inserted&&!event.altKey&&!resize){snap(entry,false,Boolean(parentFor(entry)),drag.excluded);if(!p.dock)assignParent(entry);}
      refresh();if(!large(entry.id))settle(entry);dropTargets(entry);
    };
    const end=event=>{
      if(!drag)return;
      if(event.type==='pointercancel')load(drag.cancelState);
      else if(drag.moved){assignParent(entry);settle(entry);}
      if(drag.moved&&drag.single)gripFocus=null;
      drag=null;clearTargets();entry.el.classList.remove('module-snapped');refresh();persist();
    };
    handle.onpointerup=end;handle.onpointercancel=end;handle.onlostpointercapture=end;
    handle.onkeydown=event=>{
      const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
      if(!d||locked[entry.id])return;
      remember();automatic=false;
      event.preventDefault();event.stopPropagation();detachVisible();detach(entry);
      adoptChildren(entry);
      if(!resize){normalizeColumn(entry);if(gripFocus?.id===entry.id&&gripFocus.mode==='single')extractOne(entry);else releaseFixedFollowers(entry);}
      const p=items[entry.id],step=event.shiftKey?30:10,width=root.clientWidth;
      delete p.dock;
      delete p.parent;
      if(resize){p.width=clamp(p.width+d[0]*step/width,Math.min(width,minimum[entry.id][0])/width,1);p.height=clamp(p.height+d[1]*step,minimum[entry.id][1],3000);}
      else {p.x=clamp(p.x+d[0]*step/width,0,Math.max(0,1-entry.el.offsetWidth/width));p.y=clamp(p.y+d[1]*step,0,20000);}
      p.z=entry.id==='mainScreen'?1:++topLayer;refresh();assignParent(entry);settle(entry);persist();
    };
  }
  for(const entry of entries){
    entry.el.classList.add('movable-module');
    const host=entry.el.tagName==='DETAILS'?entry.el.querySelector('summary'):entry.el;
    let handle=entry.el.querySelector(':scope > [data-drag]');
    if(!handle){
      handle=document.createElement('button');handle.textContent='⠿';host.prepend(handle);
    }
    handle.classList.add('move-grip');handle.type='button';
    handle.setAttribute('aria-label',(names[entry.id]||entry.id)+' verschieben');handle.title='Verschieben';
    const size=document.createElement('button');
    size.className='module-size';size.textContent='↘';size.type='button';
    size.setAttribute('aria-label',(names[entry.id]||entry.id)+' Größe ändern');size.title='Größe ändern';
    host.append(size);
    const properties=document.createElement('button');properties.type='button';properties.className='module-properties';properties.textContent='⋯';properties.setAttribute('aria-label',(names[entry.id]||entry.id)+' Einstellungen öffnen');
    properties.title=(names[entry.id]||entry.id)+' einstellen';properties.setAttribute('aria-controls',moduleSettingsTargets[entry.id]||'appearanceSettings');
    properties.onclick=()=>openModuleSettings(entry.id,properties);host.append(properties);
    entry.el.addEventListener('pointerdown',()=>{entries.forEach(e=>e.el.classList.toggle('module-selected',e===entry));});
    bind(handle,entry,false);bind(size,entry,true);
  }
  document.addEventListener('pointerdown',event=>{if(!event.target.closest('.move-grip')){gripFocus=null;syncConnections();}},true);
  function prepareExport(clone){
    for(const entry of [...entries].reverse()){
      const home=clone.querySelector('[data-module-home="'+entry.id+'"]');
      const el=clone.querySelector('[data-board="'+entry.id+'"]');
      if(home&&el){home.before(el);home.remove();}
      if(el){
        el.classList.remove('free-module','movable-module','module-snapped','module-connected','module-solo');delete el.dataset.connection;
        for(const key of ['width','height','left','top','zIndex'])el.style[key]='';el.style.removeProperty('--game-scene-height');
        el.style.removeProperty('--connection-color');el.style.removeProperty('--module-opacity');el.style.removeProperty('--module-accent');el.style.removeProperty('background-color');el.classList.remove('module-selected','module-locked');
      }
    }
    clone.querySelector('#moduleLayer')?.remove();
    clone.querySelectorAll('.module-connection').forEach(el=>el.remove());
    clone.querySelectorAll('.module-size').forEach(el=>el.remove());
    clone.querySelectorAll('.module-transparency,.module-appearance,.module-properties').forEach(el=>el.remove());
    clone.querySelectorAll('.move-grip:not([data-drag])').forEach(el=>el.remove());
    clone.querySelectorAll('.move-grip').forEach(el=>el.classList.remove('move-grip'));
    clone.querySelector('main').style.minHeight='';clone.querySelector('main').classList.remove('free-layout');
  }
  function load(saved){
    layoutRevision++;
    const wasRestoring=restoring;restoring=true;gripFocus=null;
    for(const entry of [...entries].reverse())restoreEntry(entry);items={};
    for(const entry of entries){entry.el.style.backgroundColor='';}
    appearance={};colors={};locked={};visible={};automatic=saved?.automatic===true;preset=['world','task','board'].includes(saved?.preset)?saved.preset:'world';
    for(const entry of entries){
      const id=entry.id;
      if(Number.isFinite(saved?.appearance?.[id]))appearance[id]=clamp(saved.appearance[id],0,100);
      if(/^#[0-9a-f]{6}$/i.test(saved?.colors?.[id]||''))colors[id]=saved.colors[id];
      locked[id]=saved?.locked?.[id]===true;visible[id]=saved?.visible?.[id]!==false;
      if(['task','countdown'].includes(id)&&typeof saved?.visible?.[id]==='boolean'){entry.el.hidden=!saved.visible[id];$(id==='task'?'showTask':'showCountdown').checked=saved.visible[id];}
      const p=saved?.items?.[id];
      if(![1,2].includes(saved?.version)||!p||![p.x,p.y,p.width,p.height,p.z].every(Number.isFinite))continue;
      detach(entry);items[id]={x:clamp(p.x,0,1),y:clamp(p.y,0,20000),width:clamp(p.width,.1,1),height:clamp(p.height,minimumHeight(entry),3000),z:clamp(p.z,1,10000)};
      if(id==='mainScreen'&&Number.isFinite(p.sceneHeight))items[id].sceneHeight=clamp(p.sceneHeight,240,3000);
      if(p.dock&&entries.some(e=>e.id===p.dock.target)&&['left','right','top','bottom'].includes(p.dock.side))items[id].dock={target:p.dock.target,side:p.dock.side,...(Number.isFinite(p.dock.offset)?{offset:clamp(p.dock.offset,0,1)}:{})};
      if(['mainScreen','whiteboard'].includes(p.parent?.target)&&p.parent.target!==id&&Number.isFinite(p.parent.x)&&Number.isFinite(p.parent.y)){
        if(large(id)){if(!items[id].dock)items[id].dock={target:p.parent.target,side:'bottom'};}
        else items[id].parent={target:p.parent.target,...(p.parent.surface===true?{surface:true}:{}),x:clamp(p.parent.x,0,1),y:clamp(p.parent.y,0,1)};
      }
      if(Number.isFinite(p.expandedHeight))items[id].expandedHeight=clamp(p.expandedHeight,minimum[id][1],3000);
      if(entry.el.querySelector(':scope > .module-body')?.hidden||(entry.el.tagName==='DETAILS'&&!entry.el.open)){
        items[id].expandedHeight??=items[id].height;items[id].height=minimumHeight(entry);
      }else if(Number.isFinite(items[id].expandedHeight)){items[id].height=Math.max(items[id].height,items[id].expandedHeight);delete items[id].expandedHeight;}
      topLayer=Math.max(topLayer,items[id].z);
    }
    $('layoutPreset').value=preset;syncFocusButton();restoring=wasRestoring;refresh();
    for(const [el]of folded)folded.set(el,foldState(el));
  }
  let menuReturnFocus=null,settingsSession=null;
  function endSettingsSession(){
    const session=settingsSession;settingsSession=null;
    if(!session)return;
    for(const [el,open]of session.folds)el.open=open;
    if(session.collapsed)session.collapsed.click();
  }
  function openMenu(){endSettingsSession();menuReturnFocus=null;syncChoices();$('workspaceMenu').hidden=false;$('menuToggle').setAttribute('aria-expanded','true');}
  function openModuleSettings(id,trigger){
    endSettingsSession();selectAppearance(id);
    const section=$(moduleSettingsTargets[id]||'appearanceSettings'),menu=$('workspaceMenu');
    if(menu.contains(section)){
      openMenu();menuReturnFocus=trigger;
      settingsSession={folds:Array.from(menu.querySelectorAll('details'),el=>[el,el.open])};
      menu.querySelectorAll('details').forEach(el=>el.open=el===section||el.contains(section));
      const heading=menu.querySelector('.menu-heading');
      menu.scrollTop+=section.getBoundingClientRect().top-menu.getBoundingClientRect().top-heading.getBoundingClientRect().height-16;
      section.querySelector('summary').focus({preventScroll:true});
    }else{
      if(!menu.hidden)closeMenu();
      const entry=entries.find(entry=>entry.id===id),collapsed=entry?.el.querySelector(':scope > .module-body')?.hidden?entry.el.querySelector('[data-collapse]'):null;
      settingsSession={folds:[[section,section.open]],collapsed};
      collapsed?.click();section.open=true;section.scrollIntoView({block:'center',behavior:'instant'});section.querySelector('summary').focus({preventScroll:true});
    }
  }
  function closeMenu(){endSettingsSession();$('workspaceMenu').hidden=true;$('menuToggle').setAttribute('aria-expanded','false');const target=menuReturnFocus;menuReturnFocus=null;target?.focus({preventScroll:true});}
  $('menuToggle').onclick=()=>{if($('workspaceMenu').hidden||settingsSession)openMenu();else closeMenu();};
  $('menuClose').onclick=closeMenu;
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(!$('workspaceMenu').hidden){const target=menuReturnFocus;closeMenu();if(!target)$('menuToggle').focus();}else endSettingsSession();}});
  const checkboxes=new Map();
  for(const entry of [...entries].sort((a,b)=>['mainScreen','microphone','task','countdown','whiteboard'].indexOf(a.id)-['mainScreen','microphone','task','countdown','whiteboard'].indexOf(b.id))){
    const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.dataset.moduleChoice=entry.id;label.append(input,document.createTextNode(names[entry.id]));$('moduleChoices').append(label);checkboxes.set(entry.id,input);
    const option=document.createElement('option');option.value=entry.id;option.textContent=names[entry.id];$('appearanceTarget').append(option);
    input.onchange=()=>{
      remember();const old=entry.id==='task'?'showTask':entry.id==='countdown'?'showCountdown':null;
      if(old){$(old).checked=input.checked;$(old).dispatchEvent(new Event('change'));}
      else visible[entry.id]=input.checked;
      refresh();if(automatic)autoArrange(false);persist();syncChoices();
    };
  }
  function syncChoices(){for(const entry of entries)checkboxes.get(entry.id).checked=!entry.el.hidden;}
  function selectAppearance(id){$('appearanceSettings').querySelector('summary').textContent=(names[id]||'Modul')+' gestalten';$('appearanceTarget').value=id;$('moduleOpacity').value=appearance[id]||0;$('moduleColor').value=colors[id]||'#7196ad';$('moduleLocked').checked=locked[id]===true;}
  $('appearanceTarget').onchange=()=>selectAppearance($('appearanceTarget').value);
  $('moduleOpacity').oninput=()=>{const id=$('appearanceTarget').value;appearance[id]=Number($('moduleOpacity').value);refresh();persist();};
  $('moduleColor').oninput=()=>{colors[$('appearanceTarget').value]=$('moduleColor').value;refresh();persist();};
  $('moduleLocked').onchange=()=>{locked[$('appearanceTarget').value]=$('moduleLocked').checked;refresh();persist();};
  $('layoutUndo').onclick=()=>{const state=history.pop();if(state){load(state);persist();syncChoices();selectAppearance($('appearanceTarget').value);} $('layoutUndo').disabled=!history.length;};
  function syncFocusButton(){
    const board=preset==='board';$('swapFocus').setAttribute('aria-label',board?'Spielwelt im Mittelpunkt anzeigen':'Tafel im Mittelpunkt anzeigen');$('swapFocus').title=board?'Spielwelt im Mittelpunkt':'Tafel im Mittelpunkt';
    $('swapFocus').querySelector('[data-focus-icon=board]').toggleAttribute('hidden',board);$('swapFocus').querySelector('[data-focus-icon=world]').toggleAttribute('hidden',!board);$('swapFocus').setAttribute('aria-pressed',String(board));
  }
  $('swapFocus').onclick=()=>{
    remember();const toBoard=preset!=='board',game=entries.find(e=>e.id==='mainScreen'),board=entries.find(e=>e.id==='whiteboard');
    const active=toBoard?game:board,next=toBoard?board:game;
    const activeRect=areaRect(active.el),nextRect=areaRect(next.el),wasHidden=next.el.hidden;
    visible.mainScreen=true;visible.whiteboard=true;refresh();
    detach(game);detach(board);automatic=true;
    const padding=parseFloat(getComputedStyle(root).paddingLeft)||12;
    const top=document.querySelector('.masthead').offsetHeight+padding+12;
    const primary={x:clamp(activeRect.left/root.clientWidth,0,1),y:top,width:Math.max(.5,activeRect.width/root.clientWidth),height:Math.max(600,activeRect.height)};
    const secondary=wasHidden||nextRect.width<100||items[next.id]?.parent?{...primary,y:top+primary.height+12}:{x:nextRect.left/root.clientWidth,y:Math.max(top+primary.height+12,nextRect.top),width:nextRect.width/root.clientWidth,height:Math.max(300,nextRect.height)};
    for(const entry of [game,board]){delete items[entry.id].dock;delete items[entry.id].parent;}
    Object.assign(items[next.id],primary);Object.assign(items[active.id],secondary);delete items.mainScreen.sceneHeight;
    preset=toBoard?'board':'world';$('layoutPreset').value=preset;syncFocusButton();refresh();persist();syncChoices();
    window.scrollTo({top:0,behavior:'instant'});
  };
  $('layoutPreset').onchange=()=>{remember();preset=$('layoutPreset').value;if(preset==='board')visible.whiteboard=true;syncFocusButton();autoArrange(false);};
  let saved=window.initialModuleLayout;if(!saved)try{saved=JSON.parse(localStorage.getItem('klassenampel-modules')||'null');}catch{}
  if(!saved)visible.whiteboard=false;
  restoring=false;
  load(saved??{version:2,visible:{whiteboard:false}});syncChoices();selectAppearance('mainScreen');
  if(saved?.version===1)$('layoutNotice').textContent='Ansicht aus 0.4 übernommen. Statusanzeigen und Einstellungen sind jetzt fest gruppiert.';
  function contentChanged(id,collapsed){
    id=id==='taskModule'?'task':id==='countdownModule'?'countdown':id;
    const entry=entries.find(e=>e.id===id),p=items[id];if(!entry||!p)return;
    normalizeColumn(entry);
    if(collapsed){p.expandedHeight??=p.height;p.height=minimumHeight(entry);}
    else if(Number.isFinite(p.expandedHeight)){const expanded=p.expandedHeight;if(expanded<minimum[id][1]){entry.el.style.height='auto';p.height=Math.max(minimumHeight(entry),entry.el.getBoundingClientRect().height);}else p.height=Math.max(minimumHeight(entry),expanded);delete p.expandedHeight;}
    else return;
    refresh();persist();
  }
  window.moduleLayout={contentChanged,restore:saved=>{load(saved);history.length=0;$('layoutUndo').disabled=true;syncChoices();selectAppearance($('appearanceTarget').value);persist();},snapshot,prepareExport,isFree:id=>Boolean(items[id==='taskModule'?'task':id==='countdownModule'?'countdown':id]),reset,autoArrange};
  $('resetLayout').addEventListener('click',()=>{reset();syncChoices();});$('autoArrange').onclick=()=>autoArrange();
  let timer;window.addEventListener('resize',event=>{refresh();clearTimeout(timer);if(automatic)timer=setTimeout(()=>autoArrange(false),80);else if(event.isTrusted&&Object.keys(items).length&&!document.body.classList.contains('projector')&&!document.body.classList.contains('screensaver'))timer=setTimeout(()=>{detachVisible();settle();persist();},80);});
  // Game-summary activation commits open state and geometry in one event.
  // Native toggles handle other/programmatic folds; observers only measure.
  function foldState(el){const r=el.getBoundingClientRect();return {height:r.height,width:r.width,open:el.open,revision:layoutRevision};}
  function applyFold(el){
    const entry=entries.find(e=>e.el===el.closest('[data-board]')),old=folded.get(el),state=foldState(el);
    folded.set(el,{...state,reopenDelta:old?.revision===layoutRevision?old.reopenDelta:undefined});
    if(el.closest('.whiteboard-controls'))return;
    if(entry?.id==='mainScreen'&&shown(entry)){if(!old||old.open!==state.open||old.revision!==state.revision){normalizeColumn(entry);refresh();persist();}return;}
    if(!entry||!old||old.revision!==layoutRevision||old.open===el.open||!shown(entry)||entry.el.querySelector(':scope > .module-body')?.hidden||Math.abs(old.width-state.width)>1)return;
    const p=items[entry.id];if(!p)return;
    normalizeColumn(entry);
    const before=p.height,delta=el.open&&Number.isFinite(old.reopenDelta)?old.reopenDelta:state.height-old.height;
    p.height=clamp(p.height+delta,minimumHeight(entry),3000);
    if(!el.open)folded.get(el).reopenDelta=before-p.height;
    refresh();persist();
  }
  const foldObserver=new ResizeObserver(records=>{
    for(const {target:el}of records){const old=folded.get(el),state=foldState(el);if(!old||old.open===state.open)folded.set(el,{...state,reopenDelta:old?.revision===layoutRevision?old.reopenDelta:undefined});}
  });
  for(const entry of entries){if(entry.el.tagName==='DETAILS'){let open=entry.el.open;entry.el.addEventListener('toggle',()=>{if(open===entry.el.open)return;open=entry.el.open;contentChanged(entry.id,!open);});}}
  for(const entry of entries)for(const el of [...entry.el.querySelectorAll('details')].filter(el=>!el.closest('dialog'))){
    folded.set(el,foldState(el));foldObserver.observe(el);
    el.addEventListener('click',event=>{if(event.target.closest('summary')!==el.querySelector(':scope > summary'))return;normalizeColumn(entry,false);const old=folded.get(el);folded.set(el,{...foldState(el),reopenDelta:old?.reopenDelta});if(entry.id==='mainScreen'){event.preventDefault();el.open=!el.open;applyFold(el);}},true);
    el.addEventListener('toggle',()=>applyFold(el));
    if(entry.id==='mainScreen'){const summary=el.querySelector(':scope > summary');summary.addEventListener('keydown',event=>{if(!['Enter',' '].includes(event.key))return;event.preventDefault();if(!event.repeat)summary.click();});}
  }
  window.addEventListener('themechange',()=>{for(const entry of entries){entry.el.style.backgroundColor='';baseColors.set(entry.id,getComputedStyle(entry.el).backgroundColor);}refresh();});
  document.querySelectorAll('#showTask,#showCountdown').forEach(el=>el.addEventListener('change',()=>{syncChoices();if(automatic)autoArrange(false);}));
  let observationTimer;
  new ResizeObserver(()=>{clearTimeout(observationTimer);observationTimer=setTimeout(refresh,40);}).observe(root);
  refresh();
})();
