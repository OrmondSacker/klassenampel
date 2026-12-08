const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const html = fs.readFileSync(path.join(__dirname,'../index.html'));
const server = http.createServer((req,res) => {
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.end(html);
});
const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));
async function verify() {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url = 'http://127.0.0.1:'+server.address().port+'/';
  const profile = fs.mkdtempSync(path.join(__dirname,'edge-'));
  const toneFile = path.join(profile,'tone.wav');
  const samples=48000*2, wave=Buffer.alloc(44+samples*2);
  wave.write('RIFF',0); wave.writeUInt32LE(wave.length-8,4); wave.write('WAVEfmt ',8);
  wave.writeUInt32LE(16,16); wave.writeUInt16LE(1,20); wave.writeUInt16LE(1,22);
  wave.writeUInt32LE(48000,24); wave.writeUInt32LE(96000,28);
  wave.writeUInt16LE(2,32); wave.writeUInt16LE(16,34);
  wave.write('data',36); wave.writeUInt32LE(samples*2,40);
  for(let i=0;i<samples;i++) wave.writeInt16LE(Math.round(8192*Math.sin(i*2*Math.PI*440/48000)),44+i*2);
  fs.writeFileSync(toneFile,wave);
  const browser = spawn(edge,[
    '--headless=new','--disable-sync','--remote-debugging-port=0','--user-data-dir='+profile,'--no-first-run',
    '--no-default-browser-check','--disable-background-networking','--no-proxy-server',
    '--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream',
    '--use-file-for-fake-audio-capture='+toneFile,'about:blank'
  ],{stdio:'ignore',windowsHide:true});
  let ws;
  try {
    let port;
    for(let i=0;i<80&&!port;i++) {
      await sleep(200);
      try { port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]; } catch {}
    }
    assert(port,'Edge DevTools did not start');
    const targets=await fetch('http://127.0.0.1:'+port+'/json/list').then(response=>response.json());
    ws=new WebSocket((targets.find(target=>target.type==='page'&&target.url==='about:blank')||targets.find(target=>target.type==='page'&&!target.url.startsWith('edge://'))).webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{
      ws.onopen=resolve; ws.onerror=reject;
    });
    let id=0;
    const pending=new Map(), errors=[];
    ws.onmessage=event=>{
      const packet=JSON.parse(event.data);
      if (packet.method==='Runtime.exceptionThrown') errors.push(packet.params.exceptionDetails);
      const done=pending.get(packet.id);
      if (done) {
        pending.delete(packet.id);
        if (packet.error) done.reject(new Error(JSON.stringify(packet.error)));
        else done.resolve(packet.result);
      }
    };
    function send(method,params={}) {
      id++;
      ws.send(JSON.stringify({id,method,params}));
      return new Promise((resolve,reject)=>pending.set(id,{resolve,reject}));
    }
    async function evaluate(expression) {
      const result=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture:true});
      if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
      return result.result.value;
    }
    async function shot(name) {
      const {data}=await send('Page.captureScreenshot',{format:'png'});
      fs.writeFileSync(path.join(__dirname,name+'.png'),Buffer.from(data,'base64'));
    }
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
    const {identifier}=await send('Page.addScriptToEvaluateOnNewDocument',{source:`
      let virtualNow=0, nextFrame;
      if(!${Boolean(process.env.ROUND_REAL_ONLY)}){Object.defineProperty(performance,'now',{value:()=>virtualNow});
      requestAnimationFrame=fn=>{nextFrame=fn; return 1;};}
      window.step=(seconds)=>{
        for(let ms=0;ms<seconds*1000;ms+=100){virtualNow+=100; nextFrame(virtualNow);}
      };
      window.jump=(seconds)=>{virtualNow+=seconds*1000;};
      if(location.protocol==='http:'&&!localStorage.getItem('klassenampel-v02')){
        localStorage.setItem('klassenampel-v02',JSON.stringify({score:29,world:'aquarium',age:'primary',work:'pair'}));
      }
      window.confirm=()=>true;
    `});
    await send('Page.navigate',{url});
    let ready=false;
    for(let attempt=0;attempt<100&&!ready;attempt++){await sleep(100);try{ready=await evaluate('Boolean(window.classroomView&&window.moduleLayout&&window.lessonPhases)');}catch{}}
    assert(ready,'App did not finish loading');
    const value = id=>evaluate(`document.getElementById('${id}').value`);
    const label = id=>evaluate(`document.getElementById('${id}').textContent`);
    const click = selector=>evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
    const step = seconds=>evaluate(`step(${seconds})`);
    const score = async()=>Number(await label('score'));
    const change = (id,field,v)=>evaluate(`{const el=document.getElementById('${id}'); el.${field}=${JSON.stringify(v)}; el.dispatchEvent(new Event('change'));}`);
    async function dragModule(id,outside) {
      const start=await evaluate(`(()=>{const r=document.querySelector('[data-drag=${id}]').getBoundingClientRect();return {x:r.x+12,y:r.y+12}})()`);
      await send('Input.dispatchMouseEvent',{type:'mousePressed',...start,button:'left',clickCount:1});
      const target=outside?{x:30,y:55}:await evaluate("(()=>{const r=document.querySelector('.world').getBoundingClientRect();return {x:r.x+r.width*.7,y:r.y+r.height*.4}})()");
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',...target,button:'left',buttons:1});
      await send('Input.dispatchMouseEvent',{type:'mouseReleased',...target,button:'left',clickCount:1});
    }
    assert.equal(await score(),29);
    assert.equal(await value('threshold'),'48');
    assert.equal(await value('penDelay'),'5');
    assert.equal(await value('penStrength'),'medium');
    assert.equal(await value('penCooldown'),'20');
    if(process.env.FILL_PICKER_ONLY) {
      await click('#swapFocus');
      const shape={type:'shape',kind:'rectangle',x:100,y:100,width:250,height:180,color:'#183846',strokeWidth:8,filled:false,opacity:1,reverseX:false,reverseY:false};
      const stroke={type:'stroke',color:'#183846',width:8,opacity:1,erase:false,points:[{x:500,y:100},{x:750,y:100},{x:750,y:280},{x:500,y:280},{x:500,y:100}]};
      await evaluate('whiteboard.restore('+JSON.stringify({version:1,objects:[shape,stroke]})+')');
      async function tap(x,y,touch=false){const r=await evaluate('(()=>{document.getElementById("whiteboardCanvas").scrollIntoView({block:"center"});const r=document.getElementById("whiteboardCanvas").getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};})()'),p={x:r.x+x/1000*r.w,y:r.y+y/600*r.h};if(touch){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else{await send('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1});}}
      async function waitFor(expression){for(let i=0;i<100;i++){if(await evaluate(expression))return;await sleep(50);}assert.fail(expression);}
      await change('whiteboardTool','value','fill');await change('whiteboardColor','value','#d84d65');await tap(200,180);await waitFor('whiteboard.snapshot().objects.length===3');let fill=await evaluate('whiteboard.snapshot().objects.at(-1)');assert.equal(fill.sourceName,'Füllung');assert(fill.x>100&&fill.y>100&&fill.x+fill.width<350&&fill.y+fill.height<280);
      await tap(200,180);await sleep(150);assert.equal(await evaluate('whiteboard.snapshot().objects.length'),3);
      await click('#whiteboardEyedropper');await tap(200,180);await waitFor('document.getElementById("whiteboardEyedropper").getAttribute("aria-pressed")==="false"');assert.equal(await value('whiteboardColor'),'#d84d65');assert.equal(await value('whiteboardTool'),'fill');
      await change('whiteboardColor','value','#377bb5');await tap(600,180);await waitFor('whiteboard.snapshot().objects.length===4');fill=await evaluate('whiteboard.snapshot().objects.at(-1)');assert(fill.x>500&&fill.y>100&&fill.x+fill.width<750&&fill.y+fill.height<280);
      await click('#whiteboardEyedropper');await tap(600,180);await waitFor('document.getElementById("whiteboardColor").value==="#377bb5"');await click('#whiteboardUndo');assert.equal(await evaluate('whiteboard.snapshot().objects.length'),3);
      await change('whiteboardColor','value','#3a9b78');await tap(30,30);await waitFor('whiteboard.snapshot().objects.length===4');const background=await evaluate('whiteboard.snapshot().objects.at(-1)');assert.equal(background.width,1000);assert.equal(background.height,600);
      const mask=await evaluate('(async()=>{const o=whiteboard.snapshot().objects.at(-1),i=new Image();i.src=o.src;await i.decode();const c=document.createElement("canvas");c.width=1000;c.height=600;const g=c.getContext("2d");g.drawImage(i,0,0);return {outside:Array.from(g.getImageData(30,30,1,1).data),inside:g.getImageData(200,180,1,1).data[3],line:g.getImageData(100,180,1,1).data[3]};})()');assert.deepEqual(mask.outside,[58,155,120,255]);assert.equal(mask.inside,0);assert.equal(mask.line,0);
      await click('#whiteboardEyedropper');await tap(200,180);await waitFor('document.getElementById("whiteboardColor").value==="#d84d65"');await click('#whiteboardEyedropper');await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});assert.equal(await evaluate('document.getElementById("whiteboardEyedropper").getAttribute("aria-pressed")'),'false');
      await change('whiteboardTool','value','select');await tap(100,180);assert.equal(await evaluate('document.getElementById("whiteboardObjects").value'),'0');await change('whiteboardTool','value','fill');await shot('fill-picker-desktop');const saved=await evaluate('whiteboard.snapshot()');await click('#saveView');await click('#whiteboardClear');await click('#loadView');assert.deepEqual(await evaluate('whiteboard.snapshot()'),saved);await click('#shareView');const shared=await value('shareLink');fs.writeFileSync(path.join(__dirname,'fill-test.html'),await evaluate('classroomView.exportHtml()'));await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'fill-test.html')).href});await waitFor('Boolean(window.whiteboard&&window.moduleLayout)');assert.deepEqual(await evaluate('whiteboard.snapshot()'),saved);await send('Page.navigate',{url:shared});await waitFor('Boolean(window.whiteboard&&window.moduleLayout)');assert.deepEqual(await evaluate('whiteboard.snapshot()'),saved);
      await send('Emulation.setDeviceMetricsOverride',{width:360,height:900,deviceScaleFactor:1,mobile:true});await sleep(200);await change('whiteboardTool','value','fill');await click('#whiteboardEyedropper');await tap(600,180,true);await waitFor('document.getElementById("whiteboardEyedropper").getAttribute("aria-pressed")==="false"');assert.equal(await value('whiteboardColor'),'#fbf6e9');assert.equal(await evaluate('document.documentElement.scrollWidth'),360);await shot('fill-picker-mobile');
      await evaluate('(async()=>{const c=document.createElement("canvas");c.width=100;c.height=100;const g=c.getContext("2d");g.fillStyle="#e1a524";g.fillRect(0,0,50,100);g.fillStyle="#8553a1";g.fillRect(50,0,50,100);whiteboard.restore({version:1,objects:[{type:"image",src:c.toDataURL(),x:100,y:100,width:300,height:300,opacity:1,sourceName:"Foto"}]});})()');
      await change('whiteboardTool','value','pen');await click('#whiteboardEyedropper');await tap(180,200,true);await waitFor('document.getElementById("whiteboardColor").value==="#e1a524"');await click('#whiteboardEyedropper');await tap(320,200,true);await waitFor('document.getElementById("whiteboardColor").value==="#8553a1"');await change('whiteboardTool','value','fill');await change('whiteboardColor','value','#377bb5');await tap(180,200,true);await waitFor('whiteboard.snapshot().objects.length===2');const photoFill=await evaluate('whiteboard.snapshot().objects.at(-1)');assert.equal(photoFill.x,100);assert(photoFill.width>=149&&photoFill.width<=150);assert.equal(photoFill.height,300);await click('#whiteboardUndo');assert.equal(await evaluate('whiteboard.snapshot().objects.length'),1);assert.deepEqual(errors,[]);console.log('FILL_PICKER_ONLY: shape/freehand boundaries, disconnected regions, transparent mask, repeat no-op, undo, pipette/cancel/touch, library/HTML/link and mobile verified.');return;
    }
    if(process.env.SHAPES_ONLY) {
      await click('#swapFocus');await evaluate('whiteboard.restore({version:1,objects:[]})');
      async function drag(x,y,endX,endY,shift=false){const r=await evaluate('(()=>{document.getElementById("whiteboardCanvas").scrollIntoView({block:"center"});const r=document.getElementById("whiteboardCanvas").getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()');const a={x:r.x+x/1000*r.w,y:r.y+y/600*r.h},b={x:r.x+endX/1000*r.w,y:r.y+endY/600*r.h};await send('Input.dispatchMouseEvent',{type:'mousePressed',...a,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseMoved',...b,button:'left',buttons:1,modifiers:shift?8:0});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...b,button:'left',clickCount:1,modifiers:shift?8:0});}
      await change('whiteboardTool','value','shape');await drag(60,60,260,160);await change('whiteboardShapeFill','checked',true);await change('whiteboardColor','value','#d84d65');await change('whiteboardWidth','value','8');await evaluate('document.getElementById("whiteboardOpacity").value=40;document.getElementById("whiteboardOpacity").dispatchEvent(new Event("input"))');
      for(const [kind,points]of [['ellipse',[350,60,540,180]],['line',[80,250,260,250]],['arrow',[650,330,420,220]]]){await change('whiteboardShape','value',kind);await drag(...points);}
      await change('whiteboardShape','value','rectangle');await drag(650,50,760,120,true);let shapes=await evaluate('whiteboard.snapshot().objects');assert.deepEqual(shapes.map(o=>o.kind),['rectangle','ellipse','line','arrow','rectangle']);assert.equal(shapes[0].filled,true);assert.equal(shapes[0].strokeWidth,8);assert.equal(shapes[0].opacity,.6);assert.equal(shapes[2].height,0);assert.equal(shapes[3].reverseX,true);assert.equal(shapes[3].reverseY,true);assert(Math.abs(shapes[4].width-shapes[4].height)<1);
      await change('whiteboardObjects','value','0');await drag(100,100,150,130);let moved=(await evaluate('whiteboard.snapshot().objects'))[0];assert(Math.abs(moved.x-110)<1&&Math.abs(moved.y-90)<1);
      const handle=await evaluate('(()=>{const r=document.querySelector("[data-image-corner=se]").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()');await send('Input.dispatchMouseEvent',{type:'mousePressed',...handle,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:handle.x+30,y:handle.y+20,button:'left',buttons:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:handle.x+30,y:handle.y+20,button:'left',clickCount:1});assert((await evaluate('whiteboard.snapshot().objects'))[0].width>moved.width);await click('#whiteboardUndo');assert.deepEqual((await evaluate('whiteboard.snapshot().objects'))[0],moved);
      await change('whiteboardTool','value','eraser');await change('whiteboardEraserMode','value','object');await drag(535,275,535,275);assert.equal(await evaluate('whiteboard.snapshot().objects.length'),4);await click('#whiteboardUndo');assert.equal(await evaluate('whiteboard.snapshot().objects.length'),5);
      const alpha=()=>evaluate('(()=>{const layer=document.querySelector(".whiteboard-object-layer"),r=layer.getBoundingClientRect(),base=document.getElementById("whiteboardCanvas").getBoundingClientRect(),x=base.left+160/1000*base.width,y=base.top+120/600*base.height;return layer.getContext("2d").getImageData(Math.round((x-r.left)/r.width*layer.width),Math.round((y-r.top)/r.height*layer.height),1,1).data[3];})()');assert((await alpha())>0);await change('whiteboardEraserMode','value','pixel');await drag(150,120,190,120);assert.equal(await alpha(),0);assert.equal(await evaluate('whiteboard.snapshot().objects.at(-1).erase'),true);await click('#whiteboardUndo');assert.equal(await evaluate('whiteboard.snapshot().objects.length'),5);assert((await alpha())>0);
      await change('whiteboardObjects','value','0');await click('#whiteboardFront');assert.equal(await evaluate('whiteboard.snapshot().objects.at(-1).kind'),'rectangle');await click('#whiteboardBack');assert.equal(await evaluate('whiteboard.snapshot().objects[0].color'),'#d84d65');
      await change('whiteboardTool','value','shape');await drag(800,450,800,450);assert.equal(await evaluate('whiteboard.snapshot().objects.length'),5);const r=await evaluate('(()=>{const r=document.getElementById("whiteboardCanvas").getBoundingClientRect();return {x:r.x+r.width*.8,y:r.y+r.height*.7};})()');await send('Input.dispatchMouseEvent',{type:'mousePressed',...r,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:r.x+30,y:r.y+20,button:'left',buttons:1});await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:r.x+30,y:r.y+20,button:'left',clickCount:1});assert.equal(await evaluate('whiteboard.snapshot().objects.length'),5);await shot('shapes-desktop');const saved=await evaluate('whiteboard.snapshot()');await click('#saveView');await click('#whiteboardClear');await click('#loadView');assert.deepEqual(await evaluate('whiteboard.snapshot()'),saved);await click('#shareView');const shared=await value('shareLink');fs.writeFileSync(path.join(__dirname,'shapes-test.html'),await evaluate('classroomView.exportHtml()'));await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'shapes-test.html')).href});await sleep(700);assert.deepEqual(await evaluate('whiteboard.snapshot()'),saved);await send('Page.navigate',{url:shared});await sleep(700);assert.deepEqual(await evaluate('whiteboard.snapshot()'),saved);
      await send('Emulation.setDeviceMetricsOverride',{width:360,height:900,deviceScaleFactor:1,mobile:true});await sleep(200);const baseline=await evaluate('document.getElementById("whiteboardCanvas").getBoundingClientRect().top');await change('whiteboardTool','value','shape');await change('whiteboardShape','value','arrow');assert.equal(await evaluate('document.getElementById("whiteboardCanvas").getBoundingClientRect().top'),baseline);assert.equal(await evaluate('document.documentElement.scrollWidth'),360);await shot('shapes-mobile');assert.deepEqual(errors,[]);console.log('SHAPES_ONLY: four editable shapes, Shift constraints, move/resize, color/fill/opacity/layers, both erasers, undo, library/HTML/link and stable mobile surface verified.');return;
    }
    if(process.env.BOARD_STABILITY_ONLY) {
      await click('#swapFocus');await evaluate('whiteboard.restore({version:1,objects:[]})');
      const rect=()=>evaluate('(()=>{const r=document.getElementById("whiteboardCanvas").getBoundingClientRect();return {top:r.top,left:r.left,width:r.width,height:r.height}})()');
      await evaluate('document.getElementById("whiteboardCanvas").scrollIntoView({block:"center"})');const before=await rect();
      const point={x:before.left+before.width*.3,y:before.top+before.height*.4};await send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});await sleep(100);assert.deepEqual(await rect(),before);await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x+60,y:point.y,button:'left',buttons:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x+60,y:point.y,button:'left',clickCount:1});const stroke=await evaluate('whiteboard.snapshot().objects[0]');assert(Math.abs(stroke.points[0].y-stroke.points.at(-1).y)<1);
      for(const width of [1280,360]){
        await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<500});await sleep(200);const baseline=await rect();
        for(const tool of ['text','select','eraser','pen','chalk']){await change('whiteboardTool','value',tool);assert.deepEqual(await rect(),baseline);}
        await change('whiteboardTool','value','select');await change('whiteboardObjects','value','0');assert.equal(await evaluate('document.getElementById("whiteboardAlphaControls").hidden'),false);assert.deepEqual(await rect(),baseline);await change('whiteboardTool','value','pen');assert.equal(await evaluate('document.getElementById("whiteboardAlphaControls").hidden'),false);assert.equal(await evaluate('document.getElementById("whiteboardOpacity").disabled'),true);assert.deepEqual(await rect(),baseline);
        for(const id of ['whiteboardInsert','whiteboardEdit','whiteboardColors']){await evaluate('document.getElementById('+JSON.stringify(id)+').open=true');await sleep(100);assert.deepEqual(await rect(),baseline);await evaluate('document.getElementById('+JSON.stringify(id)+').open=false');await sleep(100);assert.deepEqual(await rect(),baseline);}
      }
      await shot('board-stable-toolbar');assert.deepEqual(errors,[]);console.log('BOARD_STABILITY_ONLY: first real stroke stays horizontal; tool, transparency and advanced folds keep drawing rectangle fixed on desktop/mobile.');return;
    }
    if(process.env.ROUND_REAL_ONLY) {
      async function loaded(previousOrigin){for(let i=0;i<100;i++){await sleep(100);try{if(await evaluate('Boolean(window.classroomView&&window.moduleLayout&&window.whiteboard)&&performance.timeOrigin!=='+JSON.stringify(previousOrigin)))return;}catch{}}throw Error('App loading timed out');}
      const sample='(()=>{const e=document.querySelector("[data-board=mainScreen]"),w=e.querySelector(".world").getBoundingClientRect();return {width:w.width,height:w.height,x:w.x,y:w.y,scroll:e.scrollTop,pageScroll:scrollY,open:document.getElementById("roundSettings").open}})()';
      for(const layoutMode of ['native','free'])for(const style of ['primary','college'])for(const world of ['aquarium','city','space','fantasy','nature']){
        const layout={version:2,items:{mainScreen:{x:.02,y:100,width:.65,height:650,z:1,sceneHeight:440}},visible:{mainScreen:true,whiteboard:false,task:false,countdown:false,microphone:false}};
        if(layoutMode==='native')layout.items={};
        await evaluate('localStorage.removeItem("klassenampel-view");localStorage.setItem("klassenampel-v02",'+JSON.stringify(JSON.stringify({score:180,world,age:style,work:'silent'}))+');localStorage.setItem("klassenampel-modules",'+JSON.stringify(JSON.stringify(layout))+')');const previousOrigin=await evaluate('performance.timeOrigin');await send('Page.reload');await loaded(previousOrigin);await sleep(150);assert.equal(await evaluate('klassenampel.snapshot().world'),world);assert.equal(await value('age'),style);
        const before=await evaluate(sample);assert.equal(before.open,false);
        await evaluate('window.firstClickStates=[];window.firstClickSpy=new MutationObserver(()=>firstClickStates.push('+sample+'));firstClickSpy.observe(document.getElementById("roundSettings"),{attributes:true,attributeFilter:["open"]})');
        const mouse=await evaluate('(()=>{const r=document.getElementById("roundSettings").querySelector("summary").getBoundingClientRect();return {x:r.x+40,y:r.y+r.height/2};})()');await send('Input.dispatchMouseEvent',{type:'mousePressed',...mouse,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...mouse,button:'left',clickCount:1});
        const frames=await evaluate('(async()=>{const out=[];for(let i=0;i<8;i++){await new Promise(requestAnimationFrame);out.push('+sample+');}return out})()');const states=[...await evaluate('firstClickStates'),...frames];assert(states.length>0);for(const r of states){assert.equal(r.open,true);for(const key of ['width','height','x','y','scroll','pageScroll'])assert.equal(r[key],before[key],layoutMode+'/'+world+'/'+style+' '+key+' changed during the FIRST opening');}
        await click('#roundSettings summary');await sleep(100);assert.deepEqual(await evaluate(sample),before);
      }
      await evaluate('document.getElementById("roundSettings").querySelector("summary").focus({preventScroll:true})');for(const code of [13,32]){const key=code===13?'Enter':' ',name=code===13?'Enter':'Space';await send('Input.dispatchKeyEvent',{type:'keyDown',key,code:name,windowsVirtualKeyCode:code});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code:name,windowsVirtualKeyCode:code});await sleep(100);assert.equal(await evaluate('document.getElementById("roundSettings").open'),code===13);}
      assert.deepEqual(errors,[]);console.log('ROUND_REAL_ONLY: fresh reload of all five worlds in both styles, real animation frames and mutation timing preserve size/position/scroll on FIRST click; Enter/Space toggle once.');return;
    }
    if(process.env.ROUND_FIRST_CLICK_ONLY) {
      const metrics=()=>evaluate('(()=>{const e=document.querySelector("[data-board=mainScreen]"),p=moduleLayout.snapshot().items.mainScreen;return {open:document.getElementById("roundSettings").open,height:e.getBoundingClientRect().height,scene:e.querySelector(".world").getBoundingClientRect().height,top:p.y,pageHeight:document.documentElement.scrollHeight}})()');
      for(const width of [.25,.45,.8])for(const reverse of [false,true]){
        await evaluate('document.getElementById("roundSettings").open=false');await sleep(100);
        const layout={version:2,items:{mainScreen:{x:.02,y:100,width:.9,height:650,z:1},whiteboard:{x:.02,y:762,width,height:400,z:2}},visible:{mainScreen:true,whiteboard:true,task:false,countdown:false,microphone:false}};if(reverse)layout.items.mainScreen.dock={target:'whiteboard',side:'top'};else layout.items.whiteboard.dock={target:'mainScreen',side:'bottom'};
        await evaluate('moduleLayout.restore('+JSON.stringify(layout)+')');const before=await metrics();
        await evaluate('document.getElementById("roundSettings").querySelector("summary").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))');assert.deepEqual(await metrics(),before,'Pointer-down must not resize or move a closed game');
        const mouse=await evaluate('(()=>{const e=document.getElementById("roundSettings").querySelector("summary");e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();return {x:r.x+40,y:r.y+r.height/2};})()');await send('Input.dispatchMouseEvent',{type:'mousePressed',...mouse,button:'left',clickCount:1});assert.deepEqual(await metrics(),before);await send('Input.dispatchMouseEvent',{type:'mouseReleased',...mouse,button:'left',clickCount:1});await sleep(100);const opened=await metrics();assert.equal(opened.open,true);assert.equal(opened.scene,before.scene);assert.equal(opened.top,before.top);assert(opened.height>before.height);
        await click('#roundSettings summary');await sleep(100);assert.deepEqual(await metrics(),before);await evaluate('document.getElementById("taskText").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))');assert.deepEqual(await metrics(),before);
      }
      assert.deepEqual(errors,[]);console.log('ROUND_FIRST_CLICK_ONLY: mixed legacy dock widths stay unchanged on press, open on first click, grow only below scene, and restore exactly.');return;
    }
    if(process.env.ROUND_FOLD_ONLY) {
      const metrics=()=>evaluate('(()=>{const e=document.querySelector("[data-board=mainScreen]"),b=document.querySelector("[data-board=whiteboard]"),w=e.querySelector(".world");return {open:document.getElementById("roundSettings").open,world:w.getBoundingClientRect().height,game:e.getBoundingClientRect().height,top:moduleLayout.snapshot().items.mainScreen.y,gap:b.getBoundingClientRect().top-e.getBoundingClientRect().bottom}})()');
      for(const reverse of [false,true])for(const height of [450,650,1000]){
        await evaluate('document.getElementById("roundSettings").open=false');await sleep(100);const items={mainScreen:{x:.02,y:100,width:.65,height,z:1},whiteboard:{x:.02,y:height+112,width:.65,height:350,z:2}};if(reverse)items.mainScreen.dock={target:'whiteboard',side:'top'};else items.whiteboard.dock={target:'mainScreen',side:'bottom'};await evaluate('moduleLayout.restore('+JSON.stringify({version:2,items,visible:{mainScreen:true,whiteboard:true,task:false,countdown:false,microphone:false}})+')');await sleep(100);const before=await metrics();await evaluate('window.roundSeen=[];window.roundSpy?.disconnect();window.roundSpy=new MutationObserver(()=>roundSeen.push(document.querySelector(".world").getBoundingClientRect().height));roundSpy.observe(document.getElementById("roundSettings"),{attributes:true,attributeFilter:["open"]})');
        for(let n=0;n<6;n++){
          const mouse=await evaluate('(()=>{const e=document.getElementById("roundSettings").querySelector("summary");e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();return {x:r.x+40,y:r.y+r.height/2};})()');await send('Input.dispatchMouseEvent',{type:'mousePressed',...mouse,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...mouse,button:'left',clickCount:1});await sleep(150);const after=await metrics();assert.equal(after.open,n%2===0);assert(Math.abs(after.world-before.world)<1);assert.equal(after.top,before.top);assert(Math.abs(after.gap-12)<1);if(n%2)assert.equal(after.game,before.game);assert((await evaluate("roundSeen")).every(h=>Math.abs(h-before.world)<1),"Scene shrank before toggle handler");
        }
      }
      await evaluate('roundSpy.disconnect();document.getElementById("roundSettings").open=false;moduleLayout.restore({version:2,items:{},visible:{mainScreen:true,whiteboard:true,task:false,countdown:false,microphone:false}})');await sleep(100);const nativeHeight=await evaluate('document.querySelector(".world").getBoundingClientRect().height');for(let n=0;n<4;n++){await click('#roundSettings summary');await sleep(100);assert.equal(await evaluate('document.querySelector(".world").getBoundingClientRect().height'),nativeHeight);}await shot('round-fixed-scene');
      assert.deepEqual(errors,[]);console.log('ROUND_FOLD_ONLY: repeated real summary clicks preserve scene height/top and move both dock orientations immediately.');return;
    }
    if(process.env.COLLAPSE_CHAIN_ONLY) {
      await evaluate('document.getElementById("taskFollowUp").open=false');await sleep(150);
      const rect=selector=>evaluate('(()=>{const r=document.querySelector('+JSON.stringify(selector)+').getBoundingClientRect();return {x:r.x,y:r.y,height:r.height,bottom:r.bottom}})()');const item=(x,y,width,height,z=25)=>({x,y,width,height,z});
      const layout={version:2,visible:{mainScreen:false,whiteboard:false,task:true,countdown:true,microphone:true},items:{task:item(.05,100,.32,600),countdown:{...item(.05,712,.32,350),dock:{target:'task',side:'bottom'}},microphone:{...item(.05,1074,.32,400),dock:{target:'countdown',side:'bottom'}}}};
      await evaluate('moduleLayout.restore('+JSON.stringify(layout)+')');await sleep(100);const task=await rect('#taskModule'),clock=await rect('#countdownModule'),mic=await rect('[data-board=microphone]');await click('[data-collapse=taskModule]');await sleep(100);const closed=await rect('#taskModule');assert(closed.height<60);assert.equal(await evaluate('getComputedStyle(document.getElementById("taskLabel")).display'),'block');assert(Math.abs((await rect('#countdownModule')).y-closed.bottom-12)<1);assert(Math.abs((await rect('[data-board=microphone]')).y-mic.y+task.height-closed.height)<1);
      await click('[data-collapse=taskModule]');await sleep(100);assert.deepEqual(await rect('#taskModule'),task);assert.deepEqual(await rect('#countdownModule'),clock);
      for(const id of ['phasePreparation','taskFollowUp']){const before=await rect('#taskModule');await evaluate('document.getElementById('+JSON.stringify(id)+').open=true');await sleep(150);const expanded=await rect('#taskModule');assert(expanded.height>before.height+20,id+' must grow module');assert(Math.abs((await rect('#countdownModule')).y-expanded.bottom-12)<1);await evaluate('document.getElementById('+JSON.stringify(id)+').open=false');await sleep(150);assert(Math.abs((await rect('#taskModule')).height-before.height)<1);}
      await click('[data-collapse=taskModule]');await sleep(100);const saved=await evaluate('classroomView.snapshot()');fs.writeFileSync(path.join(__dirname,'collapse-chain-test.html'),await evaluate('classroomView.exportHtml()'));await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'collapse-chain-test.html')).href});await sleep(700);assert((await rect('#taskModule')).height<60);assert(Math.abs((await rect('#countdownModule')).y-(await rect('#taskModule')).bottom-12)<1);await click('[data-collapse=taskModule]');await sleep(100);assert.equal((await rect('#taskModule')).height,600);
      await evaluate('document.getElementById("details-microphone").open=true');await evaluate('moduleLayout.restore('+JSON.stringify({version:2,visible:layout.visible,items:{microphone:item(.05,100,.32,400),task:{...item(.05,512,.32,600),dock:{target:'microphone',side:'bottom'}},countdown:{...item(.05,1124,.32,350),dock:{target:'task',side:'bottom'}}}})+')');await sleep(100);await evaluate('document.getElementById("details-microphone").open=false');await sleep(150);assert((await rect('[data-board=microphone]')).height<60);assert(Math.abs((await rect('#taskModule')).y-(await rect('[data-board=microphone]')).bottom-12)<1);await evaluate('document.getElementById("details-microphone").open=true');await sleep(150);assert.equal((await rect('[data-board=microphone]')).height,400);assert(Math.abs((await rect('#countdownModule')).y-(await rect('#taskModule')).bottom-12)<1);await shot('collapse-followers');
      await evaluate('document.getElementById("phasePreparation").open=true');await sleep(100);await evaluate('moduleLayout.restore('+JSON.stringify({version:2,visible:{mainScreen:false,whiteboard:false,task:true,countdown:true,microphone:false},items:{task:item(.05,100,.32,170),countdown:{...item(.05,282,.32,350),dock:{target:'task',side:'bottom'}}}})+')');await sleep(100);await evaluate('document.getElementById("phasePreparation").open=false');await sleep(100);await evaluate('document.getElementById("phasePreparation").open=true');await sleep(100);assert.equal((await rect('#taskModule')).height,170,'Fold round trip preserves a manually tight module');
      await evaluate('moduleLayout.restore('+JSON.stringify({version:2,visible:{mainScreen:true,whiteboard:true,task:true,countdown:false,microphone:false},items:{whiteboard:item(.03,100,.5,900,2),mainScreen:{...item(.03,1012,.5,700,1),dock:{target:'whiteboard',side:'bottom'}},task:{...item(.03,1724,.5,300),dock:{target:'mainScreen',side:'bottom'}}}})+')');await sleep(100);
      for(const [id,owner]of [['whiteboardInsert','whiteboardModule'],['roundSettings',null]]){const target=owner?'#'+owner:'[data-board=mainScreen]',before=await rect(target),follower=await rect('#taskModule');await evaluate('document.getElementById('+JSON.stringify(id)+').open=true');await sleep(150);if(owner){assert.equal((await rect(target)).height,before.height);assert.equal((await rect('#taskModule')).y,follower.y);}else{assert((await rect(target)).height>before.height);assert((await rect('#taskModule')).y>follower.y);}await evaluate('document.getElementById('+JSON.stringify(id)+').open=false');await sleep(150);assert(Math.abs((await rect(target)).height-before.height)<1);assert(Math.abs((await rect('#taskModule')).y-follower.y)<1);}
      const positions=await evaluate('moduleLayout.snapshot().items');await click('#themeToggle');assert.deepEqual(await evaluate('moduleLayout.snapshot().items'),positions);assert.deepEqual(errors,[]);console.log('COLLAPSE_CHAIN_ONLY: full task/mic folds, nested preparation/follow-up, both directions, attached chains and export restore verified.');return;
    }
    if(process.env.PALETTE_ONLY) {
      await click('#swapFocus');await change('whiteboardTool','value','pen');
      for(const theme of ['dark','light']) {
        await evaluate('document.documentElement.dataset.theme='+JSON.stringify(theme));
        await click('#whiteboardColors summary');await sleep(200);
        const colors=await evaluate('Array.from(document.querySelectorAll("[data-board-color]")).map(b=>({expected:b.dataset.boardColor,actual:getComputedStyle(b).backgroundColor,width:b.getBoundingClientRect().width,height:b.getBoundingClientRect().height}))');
        assert.equal(colors.length,7);for(const c of colors){const n=parseInt(c.expected.slice(1),16);assert.equal(c.actual,'rgb('+((n>>16)&255)+', '+((n>>8)&255)+', '+(n&255)+')');assert(c.width>=28&&c.height>=28);}
        await click('[data-board-color="#d84d65"]');assert.equal(await value('whiteboardColor'),'#d84d65');await shot('palette-'+theme);await click('#whiteboardColors summary');
      }
      assert.deepEqual(errors,[]);console.log('PALETTE_ONLY: seven visible colors, hover and selection in dark/light modes verified.');return;
    }
    if(process.env.FOLLOWUP_MIGRATION_ONLY) {
      await evaluate('localStorage.setItem("klassenampel-task-extras",JSON.stringify({text:"Zusatzauftrag behalten",showFollowUp:false}))');await send('Page.reload');await sleep(700);
      assert.equal(await value('followUpTask'),'Zusatzauftrag behalten');assert.equal(await evaluate('document.getElementById("taskFollowUp").hidden'),false);assert.equal(await evaluate('document.getElementById("taskFollowUp").open'),true);
      const old=await evaluate('classroomView.snapshot()');delete old.followUpPreferenceVersion;old.controls.showFollowUp=false;old.detailsOpen.taskFollowUp=false;old.followUpTask='Ansicht behalten';
      await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:url+'#ansicht='+encodeURIComponent(JSON.stringify(old))});await sleep(700);assert.equal(await value('followUpTask'),'Ansicht behalten');assert.equal(await evaluate('document.getElementById("taskFollowUp").hidden'),false);assert.equal(await evaluate('document.getElementById("taskFollowUp").open'),true);
      await evaluate('document.getElementById("showFollowUp").checked=false;document.getElementById("showFollowUp").dispatchEvent(new Event("change"))');const current=await evaluate('classroomView.snapshot()');assert.equal(current.followUpPreferenceVersion,1);await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:url+'#ansicht='+encodeURIComponent(JSON.stringify(current))});await sleep(700);assert.equal(await evaluate('document.getElementById("taskFollowUp").hidden'),true);
      await send('Page.navigate',{url:url});await sleep(700);assert.equal(await evaluate('document.getElementById("taskFollowUp").hidden'),true);assert.deepEqual(errors,[]);console.log('FOLLOWUP_MIGRATION_ONLY: old local/view states enable box with text retained; new explicit off survives view/local reload.');return;
    }
    if(process.env.LESSON_FLOW_ONLY) {
      await evaluate("window.alarmStarts=0;const original=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){const node=original.call(this),start=node.start.bind(node);node.start=(...args)=>{alarmStarts++;return start(...args)};return node}");
      const plan={version:1,items:[{id:'one',name:'Einstieg',task:'Erste Aufgabe',work:'plenum',followUp:'Zusatz',minutes:1,autoNext:true},{id:'two',name:'Phase 1',task:'Zweite Aufgabe',work:'pair',minutes:2,autoNext:false},{id:'three',name:'Sicherung',task:'Dritte Aufgabe',work:'group',minutes:1}],active:-1};
      await evaluate('lessonPhases.restore('+JSON.stringify(plan)+')');assert.equal(await label('taskLabel'),'Ablauf');assert.equal(await value('taskText'),'1. Einstieg\n2. Phase 1\n3. Sicherung');
      await evaluate('document.getElementById("taskText").value="Unser Ablauf";document.getElementById("taskText").dispatchEvent(new Event("input"))');const edge=await evaluate('(()=>{document.getElementById("taskText").scrollIntoView({block:"center"});const r=document.getElementById("taskText").getBoundingClientRect();return {x:r.right-8,y:r.top+r.height/2};})()');await send('Input.dispatchMouseEvent',{type:'mouseMoved',...edge});await sleep(200);assert.equal(await evaluate('getComputedStyle(document.getElementById("phaseEdgeNext")).opacity'),'1');await click('#phaseEdgeNext');assert.equal(await value('taskText'),'Erste Aufgabe');await click('#phaseEdgePrevious');assert.equal(await value('taskText'),'Unser Ablauf');
      await click('#phaseCurrent');assert.equal(await value('phaseOverviewText'),'Unser Ablauf');await click('#phaseOverviewReset');await click('#phaseSave');assert.equal(await value('taskText'),'1. Einstieg\n2. Phase 1\n3. Sicherung');
      await shot('lesson-overview-desktop');await click('#phaseNext');assert.equal(await evaluate('document.getElementById("timerAutoNext").checked'),true);await evaluate('window.realDateNow=Date.now;window.lessonNow=realDateNow();Date.now=()=>lessonNow');await click('#countdownStart');await evaluate('lessonNow+=61000');await sleep(250);assert.equal(await evaluate('lessonPhases.snapshot().active'),1);assert.equal(await label('countdownDisplay'),'01:59');assert.equal(await label('countdownStart'),'Countdown pausieren');assert.equal(await evaluate('alarmStarts'),3);
      await evaluate('lessonNow+=120000');await sleep(250);assert.equal(await evaluate('lessonPhases.snapshot().active'),1);assert.equal(await label('countdownStart'),'Erneut starten');assert.equal(await evaluate('alarmStarts'),6);await change('countdownSound','checked',false);
      await click('#phaseCurrent');await change('phaseAutoAll','checked',true);await click('#phaseSave');await change('phaseJump','value','0');await click('#countdownStart');await evaluate('lessonNow+=181000');await sleep(250);assert.equal(await evaluate('lessonPhases.snapshot().active'),2);assert.equal(await label('countdownDisplay'),'00:59');assert.equal(await evaluate('alarmStarts'),6);
      await change('phaseJump','value','1');await change('timerAutoNext','checked',false);assert.equal(await evaluate('lessonPhases.snapshot().items[1].autoNext'),false);
      await click('#phaseCurrent');await shot('lesson-editor-desktop');const exported=JSON.parse(await evaluate('lessonPhases.exportPlan()'));assert.equal(exported.plan.items[0].autoNext,true);assert.equal(exported.plan.overview.enabled,true);await click('#phaseCancel');
      const saved=await evaluate('classroomView.snapshot()');fs.writeFileSync(path.join(__dirname,'lesson-flow-test.html'),await evaluate('classroomView.exportHtml()'));await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'lesson-flow-test.html')).href});await sleep(700);assert.deepEqual(await evaluate('lessonPhases.snapshot()'),saved.phases);
      await send('Emulation.setDeviceMetricsOverride',{width:320,height:900,deviceScaleFactor:1,mobile:true});await sleep(150);assert.equal(await evaluate('document.documentElement.scrollWidth'),320);await shot('lesson-flow-mobile');const zeroPlan={...plan,items:[plan.items[0],{...plan.items[1],minutes:0,autoNext:true}]};await evaluate('lessonPhases.restore('+JSON.stringify(zeroPlan)+')');await change('phaseJump','value','0');await evaluate('window.zeroNow=Date.now();Date.now=()=>zeroNow');await click('#countdownStart');await evaluate('zeroNow+=61000');await sleep(250);assert.equal(await evaluate('lessonPhases.snapshot().active'),1);assert.equal(await label('countdownDisplay'),'00:00');assert.equal(await label('countdownStart'),'Erneut starten');await evaluate('zeroNow+=600000');await sleep(250);assert.equal(await evaluate('lessonPhases.snapshot().active'),1);assert.deepEqual(errors,[]);console.log('LESSON_FLOW_ONLY: editable overview, edge navigation, optional/per-phase automatic countdown, background catch-up, plan/HTML persistence and mobile verified.');return;
    }
    if(process.env.CITY_LIGHTS_ONLY) {
      assert.deepEqual(await evaluate('Array.from(document.getElementById("age").options,o=>o.text)'),['Normal','Retro']);assert.equal(await label('styleName'),'Normal');assert.equal(await evaluate('document.getElementById("gameLights").textContent.trim()'),'');assert.equal(await evaluate('document.getElementById("gameLights").children.length'),3);
      await click('#demo');for(const signal of ['green','yellow','red']){await click('[data-demo="'+signal+'"]');await step(.2);assert.equal(await evaluate('document.getElementById("gameLights").dataset.signal'),signal);}
      await change('showHud','checked',false);assert.equal(await evaluate('document.getElementById("gameLights").hidden'),false);await change('showGameLights','checked',false);assert.equal(await evaluate('document.getElementById("gameLights").hidden'),true);
      await click('#saveView');await change('showGameLights','checked',true);await click('#loadView');assert.equal(await evaluate('document.getElementById("gameLights").hidden'),true);await click('#shareView');const sharedLights=await value('shareLink');const saved=await evaluate('classroomView.snapshot()');fs.writeFileSync(path.join(__dirname,'city-lights-test.html'),await evaluate('classroomView.exportHtml()'));await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'city-lights-test.html')).href});await sleep(700);assert.equal(await evaluate('document.getElementById("gameLights").hidden'),true);await change('showGameLights','checked',true);await change('showHud','checked',true);
      await click('[data-world=city]');
      for(const style of ['primary','college']){
        await change('age','value',style);await evaluate('window.sheet=document.createElement("canvas");sheet.width=1600;sheet.height=1060;window.sheetContext=sheet.getContext("2d")');
        for(let stage=0;stage<=24;stage++){await change('unlockPreview','value',String(stage));await step(.2);await evaluate('(()=>{const x='+stage+'%5*320,y=Math.floor('+stage+'/5)*212;sheetContext.fillStyle="#142337";sheetContext.fillRect(x,y,320,212);sheetContext.drawImage(document.getElementById("scene"),x,y,320,192);sheetContext.fillStyle="white";sheetContext.font="14px sans-serif";sheetContext.fillText("Stufe '+stage+'",x+8,y+207);})()');}
        fs.writeFileSync(path.join(__dirname,'city-review-'+style+'.png'),Buffer.from((await evaluate('sheet.toDataURL()')).split(',')[1],'base64'));await shot('city-lights-'+style);
      }
      await send('Emulation.setDeviceMetricsOverride',{width:360,height:800,deviceScaleFactor:1,mobile:true});await sleep(150);await step(.1);assert.equal(await evaluate('document.documentElement.scrollWidth'),360);assert(await evaluate('(()=>{const a=document.getElementById("gameLights").getBoundingClientRect(),w=document.querySelector(".world").getBoundingClientRect();return a.right<=w.right&&a.bottom<=w.bottom&&a.left>=w.left;})()'));await shot('city-lights-mobile');await send('Page.navigate',{url:sharedLights});await sleep(700);assert.equal(await evaluate('document.getElementById("gameLights").hidden'),true);const old=await evaluate('classroomView.snapshot()');delete old.controls.showGameLights;await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:url+'#ansicht='+encodeURIComponent(JSON.stringify(old))});await sleep(700);assert.equal(await evaluate('document.getElementById("gameLights").hidden'),false);assert.deepEqual(errors,[]);console.log('CITY_LIGHTS_ONLY: all 25 city stages in both styles, Normal/Retro labels, plain synced lights, independent toggle, HTML persistence and mobile verified.');return;
    }
    if(process.env.SAVE_LOCATION_ONLY) {
      await click('#phaseCurrent');
      await evaluate('window.downloads=[];window.savedFiles=[];window.pickerCalls=0;HTMLAnchorElement.prototype.click=function(){downloads.push(this.download)};window.showSaveFilePicker=async options=>{pickerCalls++;return {name:options.suggestedName,createWritable:async()=>({write:async blob=>savedFiles.push(await blob.text()),close:async()=>{},abort:async()=>{}})}}');
      await click('#phaseExport');await sleep(150);assert.equal(await evaluate('pickerCalls'),1);assert.equal(await evaluate('downloads.length'),0);assert.equal(JSON.parse((await evaluate('savedFiles'))[0]).type,'klassenampel-lesson-plan');
      await evaluate('window.showSaveFilePicker=async()=>{throw new DOMException("cancel","AbortError")}');await click('#phaseExport');await sleep(100);assert.equal(await evaluate('downloads.length'),0);assert.match(await label('phaseStorageStatus'),/abgebrochen/);
      await evaluate('window.showSaveFilePicker=undefined;window.showDirectoryPicker=undefined');await click('#phaseExport');await sleep(100);assert.equal(await evaluate('document.getElementById("fileSaveDialog").open'),true);assert.equal(await evaluate('downloads.length'),0);await click('#fileSaveCancel');await sleep(100);assert.equal(await evaluate('downloads.length'),0);
      await evaluate('window.showDirectoryPicker=async()=>({name:"Gesperrter Ordner",queryPermission:async()=>"denied",requestPermission:async()=>"denied"});document.getElementById("phaseStorageChoose").disabled=false');await click('#phaseStorageChoose');await sleep(100);await click('#phaseExport');await sleep(100);assert.equal(await evaluate('document.getElementById("fileSaveDialog").open'),true);assert.equal(await evaluate('downloads.length'),0);assert.match(await label('phaseStorageStatus'),/kein Download/);await click('#fileSaveCancel');
      await click('#phaseExport');await sleep(100);await click('#fileSaveDownload');await sleep(100);assert.equal(await evaluate('downloads.length'),1);
      await evaluate('(async()=>{window.testDirectory=await (await navigator.storage.getDirectory()).getDirectoryHandle("Unterricht",{create:true});window.showDirectoryPicker=async()=>testDirectory;document.getElementById("phaseStorageChoose").disabled=false;})()');await click('#phaseStorageChoose');await sleep(100);assert.equal(await label('phaseStorageFolder'),'Ordner: Unterricht');await click('#phaseExport');await sleep(150);assert.equal(await evaluate('document.getElementById("fileSaveDialog").open'),false);assert.equal(await evaluate('(async()=>JSON.parse(await (await testDirectory.getFileHandle("klassenampel-plan-unterricht.json")).getFile().then(f=>f.text())).type)()'),'klassenampel-lesson-plan');
      await send('Page.reload');await sleep(700);assert.equal(await label('phaseStorageFolder'),'Ordner: Unterricht');await click('#phaseExport');await sleep(150);assert.match(await label('phaseStorageStatus'),/-2.json/);assert.equal(await evaluate('document.getElementById("fileSaveDialog").open'),false);await click('#phaseCurrent');await shot('save-location-plan');assert.deepEqual(errors,[]);console.log('SAVE_LOCATION_ONLY: save-as, cancellation, explicit fallback, direct plan folder choice, real browser filesystem writes and remembered handle after reload verified.');return;
    }
    if(process.env.STORAGE_FOLDER_ONLY) {
      await evaluate('window.writes=[];window.downloads=[];window.folderFiles=new Map();window.showDirectoryPicker=async()=>({name:"Unterricht",queryPermission:async()=>"granted",requestPermission:async()=>"granted",getFileHandle:async(name,options)=>{if(!options?.create&&!folderFiles.has(name))throw new DOMException("missing","NotFoundError");return {createWritable:async()=>({write:async blob=>{folderFiles.set(name,await blob.text());writes.push(name)},close:async()=>{},abort:async()=>{}})}}});HTMLAnchorElement.prototype.click=function(){downloads.push(this.download)}');
      await evaluate('document.getElementById("storageChoose").disabled=false');await click('#storageChoose');await sleep(100);assert.equal(await label('storageFolder'),'Ordner: Unterricht');await click('#exportView');await sleep(100);assert((await evaluate('writes')).includes('klassenampel-ansicht.html'));await click('#exportView');await sleep(100);assert((await evaluate('writes')).includes('klassenampel-ansicht-2.html'));
      await click('#phaseExport');await sleep(100);assert((await evaluate('writes')).some(name=>name.startsWith('klassenampel-plan-')));await evaluate('document.getElementById("taskText").value="Gesicherte Aufgabe"');await click('#backupSave');await sleep(100);const backup=await evaluate('JSON.parse(folderFiles.get("klassenampel-sicherung.json"))');assert.equal(backup.type,'klassenampel-backup');assert(backup.data['klassenampel-view']);assert(!JSON.stringify(backup).includes('queryPermission'));
      await evaluate('window.showDirectoryPicker=async()=>({name:"Nicht freigegeben",queryPermission:async()=>"denied",requestPermission:async()=>"denied"});document.getElementById("storageChoose").disabled=false');await click('#storageChoose');await sleep(100);await click('#exportView');await sleep(100);assert.equal(await evaluate('document.getElementById("fileSaveDialog").open'),true);assert.equal(await evaluate('downloads.length'),0);assert.match(await label('storageStatus'),/nicht verfügbar oder nicht freigegeben/);await click('#fileSaveDownload');await sleep(100);assert((await evaluate('downloads')).includes('klassenampel-ansicht.html'));await click('#storageClear');assert.equal(await label('storageFolder'),'Browser-Downloads');await click('#exportView');await sleep(100);assert((await evaluate('downloads')).includes('klassenampel-ansicht.html'));await evaluate('localStorage.setItem("klassenampel-test-marker","nicht behalten")');
      const restoreBackup=async text=>{await evaluate('(()=>{const dt=new DataTransfer();dt.items.add(new File(['+JSON.stringify(text)+'],"sicherung.json",{type:"application/json"}));const input=document.getElementById("backupFile");input.files=dt.files;input.dispatchEvent(new Event("change"));})()');await sleep(700);};
      await restoreBackup('{invalid');assert.equal(await evaluate('localStorage.getItem("klassenampel-test-marker")'),'nicht behalten');await restoreBackup(JSON.stringify(backup));assert.equal(await evaluate('localStorage.getItem("klassenampel-test-marker")'),null);assert.equal(await value('taskText'),'Gesicherte Aufgabe');
      assert.deepEqual(errors,[]);console.log('STORAGE_FOLDER_ONLY: chosen-folder HTML/plan/backup exports, collision-safe filenames and download fallback verified.');return;
    }
    if(process.env.SETTINGS_FOLDS_ONLY) {
      await click('#menuToggle');await evaluate('document.getElementById("details-fonts").open=true;document.getElementById("details-sharing").open=true');await click('#menuClose');
      const folds=()=>evaluate('Object.fromEntries(Array.from(document.querySelectorAll("#workspaceMenu details"),el=>[el.id,el.open]))');const initial=await folds();
      for(const id of ['task','microphone','mainScreen']){
        await evaluate('document.querySelector('+JSON.stringify('[data-board="'+id+'"] .module-properties')+').click()');assert.equal(Object.values(await folds()).filter(Boolean).length,1);await click('#menuClose');assert.deepEqual(await folds(),initial);
      }
      await evaluate('document.querySelector("[data-board=microphone] .module-properties").click()');await click('#menuToggle');assert.equal(await evaluate('document.getElementById("workspaceMenu").hidden'),false);assert.deepEqual(await folds(),initial);await evaluate('document.getElementById("details-teaching").open=true');const central=await folds();await click('#menuClose');await click('#menuToggle');assert.deepEqual(await folds(),central);await click('#menuClose');
      await evaluate('document.getElementById("countdownSettings").open=false');await sleep(150);await evaluate('document.querySelector("[data-board=countdown] .module-properties").click()');assert.equal(await evaluate('document.getElementById("countdownSettings").open'),true);await click('#menuToggle');assert.equal(await evaluate('document.getElementById("countdownSettings").open'),false);await click('#menuClose');assert.deepEqual(errors,[]);console.log('SETTINGS_FOLDS_ONLY: isolated module folds restore on close, central mode preserves folds, timer context cleaned on switch.');return;
    }
    if(process.env.MODULE_SETTINGS_ONLY) {
      await evaluate('document.querySelectorAll("[data-module-choice]").forEach(el=>{el.checked=true;el.dispatchEvent(new Event("change"))})');
      const targets={task:'appearanceSettings',countdown:'countdownSettings',microphone:'details-calibration',whiteboard:'appearanceSettings',mainScreen:'details-worldPicker'};
      for(const width of [1280,320]){
        await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===320});await sleep(150);
        for(const [id,target]of Object.entries(targets)){
          const before=await evaluate('moduleLayout.snapshot()');await evaluate('document.querySelector('+JSON.stringify('[data-board="'+id+'"] .module-properties')+').click()');await sleep(150);
          assert.equal(await evaluate('document.getElementById('+JSON.stringify(target)+').open'),true);assert.equal(await value('appearanceTarget'),id);
          if(id==='countdown'){assert.equal(await evaluate('document.getElementById("workspaceMenu").hidden'),true);await evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}))');await sleep(150);continue;}
          assert.equal(await evaluate('document.getElementById("workspaceMenu").hidden'),false);
          assert(await evaluate('(()=>{const section=document.getElementById('+JSON.stringify(target)+').getBoundingClientRect(),menu=document.getElementById("workspaceMenu").getBoundingClientRect(),head=document.querySelector(".menu-heading").getBoundingClientRect();return section.top>=head.bottom&&section.top<menu.bottom-50;})()'));
          assert.deepEqual(await evaluate('moduleLayout.snapshot()'),before);await click('#menuClose');assert.equal(await evaluate('document.activeElement.closest("[data-board]").dataset.board'),id);
        }
        await click('#menuToggle');assert.equal(await evaluate('document.getElementById("workspaceMenu").hidden'),false);assert.equal(await evaluate('document.getElementById("details-sharing").closest("#workspaceMenu")!==null'),true);await click('#menuClose');
      }
      assert.deepEqual(errors,[]);console.log('MODULE_SETTINGS_ONLY: per-module destinations, full toolbar menu, desktop/mobile and focus verified.');return;
    }
    if(process.env.TASK_ORDER_ONLY) {
      assert.equal(await evaluate('document.getElementById("showFollowUp").checked'),true);assert.equal(await evaluate('document.getElementById("taskFollowUp").hidden'),false);assert.equal(await evaluate('document.getElementById("taskFollowUp").open'),true);
      assert(await evaluate('(()=>{const ids=["taskText","taskFollowUp","phaseBar","workModeBadge","phasePreparation"];return ids.every((id,i)=>!i||!!(document.getElementById(ids[i-1]).compareDocumentPosition(document.getElementById(id))&Node.DOCUMENT_POSITION_FOLLOWING));})()'));
      assert.equal(await evaluate('document.getElementById("phasePreparation").open'),false);await shot('task-order');await click('#taskFollowUp summary');assert.equal(await evaluate('document.getElementById("taskFollowUp").open'),false);await click('#taskFollowUp summary');assert.equal(await evaluate('document.getElementById("taskFollowUp").open'),true);assert.deepEqual(errors,[]);console.log('TASK_ORDER_ONLY: requested order, default visible/open follow-up and folding verified.');return;
    }
    if(process.env.TIDY_UI_ONLY) {
      async function tap(selector){const r=await evaluate('(()=>{const r=document.querySelector('+JSON.stringify(selector)+').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');await send('Input.dispatchMouseEvent',{type:'mousePressed',...r,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...r,button:'left',clickCount:1});}
      assert.equal(await evaluate('document.getElementById("swapFocus").textContent.trim()'),'');assert.equal(await evaluate('document.getElementById("themeToggle").textContent.trim()'),'');assert.equal(await evaluate('document.getElementById("phasePreparation").open'),false);assert(await evaluate('document.getElementById("phasePreparation").getBoundingClientRect().top>=document.getElementById("taskText").getBoundingClientRect().bottom'));
      assert.equal(await evaluate('document.getElementById("taskFollowUp").open'),true);await tap('#taskFollowUp summary');assert.equal(await evaluate('document.getElementById("taskFollowUp").open'),false);await tap('#taskFollowUp summary');await tap('#phasePreparation summary');await tap('#phaseCurrent');assert.equal(await evaluate('document.getElementById("phaseDialog").open'),true);await click('#phaseClose');
      await click('#demo');await click('#play');await click('#countdownStart');const before=await evaluate('classroomView.snapshot()');await tap('#themeToggle');assert.equal(await evaluate('document.documentElement.dataset.theme'),'light');assert.equal(await evaluate('document.querySelector("[data-theme-icon=moon]").hasAttribute("hidden")'),false);assert.equal(await evaluate('document.querySelector("[data-theme-icon=sun]").hasAttribute("hidden")'),true);assert.equal(await label('play'),'Pause');assert.equal(await label('countdownStart'),'Countdown pausieren');assert.deepEqual(await evaluate('moduleLayout.snapshot()'),before.moduleLayout);assert.equal(await evaluate('classroomView.snapshot().theme'),'light');await shot('tidy-light-task');await tap('#menuToggle');await evaluate('document.querySelectorAll("#workspaceMenu details").forEach(el=>el.open=true)');await shot('tidy-light-menu');await tap('#menuClose');
      await tap('#swapFocus');assert.equal(await evaluate('document.querySelector("[data-focus-icon=world]").hasAttribute("hidden")'),false);await change('whiteboardTool','value','eraser');assert.equal(await evaluate('document.getElementById("whiteboardColor").hidden'),true);assert.equal(await evaluate('document.getElementById("whiteboardColors").hidden'),true);await change('whiteboardEraserMode','value','object');assert.equal(await evaluate('document.getElementById("whiteboardWidth").hidden'),true);await change('whiteboardTool','value','text');assert.equal(await evaluate('document.getElementById("whiteboardColor").hidden'),false);assert.notEqual(await evaluate('getComputedStyle(document.getElementById("whiteboardFontSize")).display'),'none');await change('whiteboardTool','value','select');assert.equal(await evaluate('document.getElementById("whiteboardSelectionTools").hidden'),false);await shot('tidy-light-board');
      await click('#saveView');await tap('#themeToggle');assert.equal(await evaluate('document.documentElement.dataset.theme'),'dark');await click('#loadView');assert.equal(await evaluate('document.documentElement.dataset.theme'),'light');fs.writeFileSync(path.join(__dirname,'tidy-ui-test.html'),await evaluate('classroomView.exportHtml()'));await click('#shareView');const shared=await value('shareLink');await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'tidy-ui-test.html')).href});for(let wait=0;wait<100;wait++){await sleep(100);try{if(await evaluate('Boolean(window.classroomView&&window.moduleLayout&&window.lessonPhases)'))break;}catch{}}assert.equal(await evaluate('document.documentElement.dataset.theme'),'light');await send('Page.navigate',{url:shared});for(let wait=0;wait<100;wait++){await sleep(100);try{if(await evaluate('Boolean(window.classroomView&&window.moduleLayout&&window.lessonPhases)'))break;}catch{}}assert.equal(await evaluate('document.documentElement.dataset.theme'),'light');await send('Page.reload');for(let wait=0;wait<100;wait++){await sleep(100);try{if(await evaluate('Boolean(window.classroomView&&window.moduleLayout&&window.lessonPhases)'))break;}catch{}}assert.equal(await evaluate('document.documentElement.dataset.theme'),'light');
      await tap('#themeToggle');await shot('tidy-dark-board');await send('Emulation.setDeviceMetricsOverride',{width:320,height:800,deviceScaleFactor:1,mobile:true});await sleep(150);await step(.1);assert.equal(await evaluate('document.documentElement.scrollWidth'),320);await shot('tidy-mobile');await tap('#themeToggle');await sleep(150);await shot('tidy-mobile-light');assert.equal(await evaluate('document.documentElement.scrollWidth'),320);assert.deepEqual(errors,[]);console.log('TIDY_UI_ONLY: follow-up box, folded preparation below text, context tools, icon toolbar, theme without timer/layout changes, library/HTML/link/reload and 320 px verified.');return;
    }
    if(process.env.DOCK_PRECISION_ONLY) {
      const rect=selector=>evaluate('(()=>{const r=document.querySelector('+JSON.stringify(selector)+').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}})()');
      const item=(x,y,width,height,z=25)=>({x,y,width,height,z});
      async function restore(items,visible){await evaluate('moduleLayout.restore('+JSON.stringify({version:2,items,visible})+')');await evaluate('window.scrollTo(0,0)');}
      async function begin(id){const r=await rect('[data-board='+id+'] .move-grip'),b=await rect('[data-board='+id+']');const start={x:r.x+12,y:r.y+12};await send('Input.dispatchMouseEvent',{type:'mousePressed',...start,button:'left',clickCount:1});return {dx:start.x-b.x,dy:start.y-b.y};}
      async function move(x,y,release=false){await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y,button:'left',buttons:1});if(release)await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});}
      let sideView=null;
      const both={mainScreen:true,whiteboard:true,task:false,countdown:false,microphone:false};
      await restore({whiteboard:item(.03,100,.46,700,2),mainScreen:item(.6,100,.35,600,1),microphone:item(.03,820,.22,220)},{...both,microphone:true});const board=await rect('#whiteboardModule'),game=await rect('[data-board=mainScreen]');let grip=await begin('mainScreen');const surf=await rect('#whiteboardSurface');await move(surf.x+60,surf.y+60);assert.equal(await evaluate('moduleLayout.snapshot().items.mainScreen.parent'),undefined);assert.equal((await rect('[data-board=mainScreen]')).height,game.height);assert.deepEqual(await rect('#whiteboardModule'),board);
      await move(board.x+grip.dx,board.bottom+12+grip.dy,true);assert.deepEqual(await evaluate('moduleLayout.snapshot().items.mainScreen.dock'),{target:'whiteboard',side:'bottom'});assert.equal(await evaluate('moduleLayout.snapshot().items.mainScreen.parent'),undefined);assert.deepEqual(await rect('#whiteboardModule'),board);assert(Math.abs((await rect('[data-board=mainScreen]')).y-board.bottom-12)<1);await shot('dock-large-below-board');
      // A saved accidental large-screen nesting becomes an outside stack.
      await restore({whiteboard:item(.03,100,.46,700,2),mainScreen:{...item(.05,300,.4,600,1),parent:{target:'whiteboard',surface:true,x:.1,y:.1}}},both);assert.equal(await evaluate('moduleLayout.snapshot().items.mainScreen.parent'),undefined);assert.equal(await evaluate('moduleLayout.snapshot().items.mainScreen.dock.side'),'bottom');
      for(const host of ['mainScreen','whiteboard']){
        const visible={mainScreen:host==='mainScreen',whiteboard:host==='whiteboard',task:true,countdown:false,microphone:false};
        await restore({[host]:item(.05,120,.5,700,1),task:item(.7,140,.22,220)},visible);const target=await rect('[data-board='+host+']');grip=await begin('task');await move(target.right+12+grip.dx,target.y+180+grip.dy,true);const dock=await evaluate('moduleLayout.snapshot().items.task.dock');assert.equal(dock.target,host);assert.equal(dock.side,'right');assert(dock.offset>0);const child=await rect('#taskModule');assert(Math.abs(child.y-target.y-180)<1);assert.equal(child.height,220);
        await evaluate('document.querySelector("[data-board='+host+'] .move-grip").dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true}))');assert(Math.abs((await rect('#taskModule')).y-child.y-10)<1);await shot('dock-side-'+host);if(host==='mainScreen')sideView=await evaluate('classroomView.snapshot()');const same=await evaluate('moduleLayout.snapshot()');await evaluate('moduleLayout.restore('+JSON.stringify(same)+')');assert.deepEqual(await evaluate('moduleLayout.snapshot()'),same);
        // A grip just above the inner canvas edge remains inside, even near an outer neighbour.
        await restore({[host]:item(.01,120,.6,700,1),task:item(.7,140,.22,220)},visible);const inner=await rect(host==='mainScreen'?'.world':'#whiteboardSurface');grip=await begin('task');await move(inner.x+14,inner.y-6,true);assert.equal(await evaluate('moduleLayout.snapshot().items.task.parent.target'),host);assert.equal(await evaluate('moduleLayout.snapshot().items.task.dock'),undefined);const embedded=await rect('#taskModule');assert(embedded.x>=inner.x-1&&embedded.y>=inner.y-1);await shot('dock-inner-top-'+host);
      }
      await restore({mainScreen:item(.4,120,.5,700,1),task:item(.01,140,.22,220)},{mainScreen:true,whiteboard:false,task:true,countdown:false,microphone:false});const leftHost=await rect('[data-board=mainScreen]'),leftChild=await rect('#taskModule');grip=await begin('task');await move(leftHost.x-12-leftChild.width+grip.dx,leftHost.y+160+grip.dy,true);assert.equal(await evaluate('moduleLayout.snapshot().items.task.dock.side'),'left');assert(Math.abs((await rect('#taskModule')).right+12-leftHost.x)<1);
      // An outer neighbour must never steal a module at the inner top edge.
      const innerLayout={mainScreen:item(.01,420,.6,700,1),task:item(.7,130,.22,220)},innerVisible={mainScreen:true,whiteboard:false,task:true,countdown:false,microphone:true};
      await restore(innerLayout,{...innerVisible,microphone:false});const worldTop=await rect('.world'),area=await rect('main');innerLayout.microphone=item((worldTop.x-area.x)/area.width,worldTop.y-area.y-232,.22,220);await restore(innerLayout,innerVisible);const neighbour=await rect('[data-board=microphone]');grip=await begin('task');await move(worldTop.x+14,worldTop.y+6,true);assert.equal(await evaluate('moduleLayout.snapshot().items.task.parent.target'),'mainScreen');assert.equal(await evaluate('moduleLayout.snapshot().items.task.dock'),undefined);assert.deepEqual(await rect('[data-board=microphone]'),neighbour);
      // Near a viewport edge is free movement, not an 18px jump.
      await restore({task:item(.3,160,.22,220)},{mainScreen:false,whiteboard:false,task:true,countdown:false,microphone:false});const root=await rect('main');grip=await begin('task');await move(root.x+12+grip.dx,170+grip.dy,true);assert(Math.abs((await rect('#taskModule')).x-root.x-12)<1);assert.equal(await evaluate('moduleLayout.snapshot().items.task.dock'),undefined);
      await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:url+'#ansicht='+encodeURIComponent(JSON.stringify(sideView))});await sleep(700);assert.deepEqual(await evaluate('moduleLayout.snapshot()'),sideView.moduleLayout);fs.writeFileSync(path.join(__dirname,'dock-precision-test.html'),await evaluate('classroomView.exportHtml()'));await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'dock-precision-test.html')).href});await sleep(700);assert.deepEqual(await evaluate('moduleLayout.snapshot()'),sideView.moduleLayout);
      assert.deepEqual(errors,[]);console.log('DOCK_PRECISION_ONLY: large outside stack/migration, side docking at independent height, top-inside drops, parent carry and reduced edge capture verified.');return;
    }
    if(process.env.PLAN_LIBRARY_ONLY) {
      async function input(id,value){await evaluate('(()=>{const e=document.getElementById('+JSON.stringify(id)+');e.value='+JSON.stringify(value)+';e.dispatchEvent(new Event("input"));})()');}
      async function savePlan(name){await click('#lessonPlanSave');await input('lessonPlanName',name);await click('#lessonPlanConfirm');return await value('lessonPlanSelect');}
      const a={version:1,name:'',items:[{id:'a0',name:'Einstieg',task:'Bild beschreiben',work:'plenum',followUp:'Frage notieren',minutes:2},{id:'a1',name:'Phase 1',task:'Zu zweit vergleichen',work:'pair',followUp:'Beispiel finden',minutes:0}],active:-1};
      await evaluate('lessonPhases.restore('+JSON.stringify(a)+')');await change('phaseJump','value','1');assert.equal(await value('taskText'),'Zu zweit vergleichen');assert.equal(await evaluate('document.getElementById("phaseDialog").open'),false);const idA=await savePlan('Mathe');assert(idA);assert.equal(await evaluate('document.getElementById("lessonPlanSelect").options.length'),2);
      await click('#lessonPlanNew');assert.equal(await evaluate('lessonPhases.snapshot().items.length'),0);assert.equal(await value('taskText'),'');await click('#lessonPlanUndo');assert.equal(await evaluate('lessonPhases.snapshot().active'),1);assert.equal(await value('lessonPlanSelect'),idA);
      await click('#lessonPlanNew');await click('#phaseCurrent');await click('#phaseAdd');await input('phaseName','Projektstart');await input('phaseTask','Projektauftrag B');await input('phaseWork','group');await input('phaseMinutes',1);await click('#phaseSave');await change('phaseJump','value','0');const idB=await savePlan('Projekt');assert.notEqual(idA,idB);assert.equal(await evaluate('document.getElementById("lessonPlanSelect").options.length'),3);
      await change('duration','value','unlimited');await click('#demo');await click('#play');await click('#countdownStart');const before=await evaluate('classroomView.snapshot()');
      await change('lessonPlanSelect','value',idA);assert.equal(await evaluate('lessonPhases.snapshot().active'),-1);await click('#phaseNext');assert.equal(await value('taskText'),'Bild beschreiben');assert.equal(await value('work'),'plenum');assert.equal(await label('countdownDisplay'),'02:00');assert.equal(await label('play'),'Pause');assert.equal(await evaluate('document.getElementById("workspaceMenu").hidden'),true);assert.deepEqual(await evaluate('moduleLayout.snapshot()'),before.moduleLayout);
      await click('#lessonPlanUndo');assert.equal(await value('taskText'),'Projektauftrag B');assert.equal(await value('work'),'group');assert.equal(await label('countdownStart'),'Countdown pausieren');assert.equal(await label('play'),'Pause');assert.equal(await value('lessonPlanSelect'),idB);
      await change('lessonPlanSelect','value',idA);await change('phaseJump','value','1');await input('taskText','Spontane Änderung');await click('#lessonPlanReset');assert.equal(await value('taskText'),'1. Einstieg\n2. Phase 1');assert.equal(await evaluate('lessonPhases.snapshot().active'),-1);await click('#lessonPlanUndo');assert.equal(await value('taskText'),'Spontane Änderung');assert.equal(await evaluate('lessonPhases.snapshot().active'),1);
      await savePlan('Mathe');assert.equal(await evaluate('document.getElementById("lessonPlanSelect").options.length'),3);await click('#lessonPlanReset');await change('phaseJump','value','1');assert.equal(await value('taskText'),'Spontane Änderung');
      await evaluate('window.originalPlanSet=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==="klassenampel-plan-library")throw new DOMException("Full","QuotaExceededError");return originalPlanSet.call(this,key,value)}');await savePlan('Nicht gespeichert');assert.match(await label('lessonPlanStatus'),/voll oder gesperrt/);assert.equal(await evaluate('document.getElementById("lessonPlanSelect").options.length'),3);await evaluate('Storage.prototype.setItem=originalPlanSet');
      const file=await evaluate('lessonPhases.exportPlan()');assert.equal(JSON.parse(file).name,'Mathe');assert(!file.includes('Projektauftrag B'));const current=await evaluate('lessonPhases.snapshot()');
      async function importPlan(text){await evaluate('(()=>{const transfer=new DataTransfer();transfer.items.add(new File(['+JSON.stringify(text)+'],"plan.json",{type:"application/json"}));const input=document.getElementById("phaseFile");input.files=transfer.files;input.dispatchEvent(new Event("change"));})()');await sleep(100);}
      await importPlan('{invalid');assert.deepEqual(await evaluate('lessonPhases.snapshot()'),current);assert.match(await label('lessonPlanStatus'),/nicht geladen/);await click('#lessonPlanNew');await importPlan(file);assert.equal(await value('taskText'),'1. Einstieg\n2. Phase 1');assert.equal(await evaluate('lessonPhases.snapshot().name'),'Mathe');assert.equal(await evaluate('document.getElementById("lessonPlanSelect").options.length'),3);
      await change('lessonPlanSelect','value',idA);await evaluate('document.getElementById("viewName").value="Mit Plan"');await click('#saveView');await change('lessonPlanSelect','value',idB);await click('#loadView');assert.equal(await evaluate('lessonPhases.snapshot().name'),'Mathe');
      const html=await evaluate('classroomView.exportHtml()');assert.equal(await evaluate('new DOMParser().parseFromString(classroomView.exportHtml(),"text/html").getElementById("lessonPlanSelect").options.length'),1);assert(!html.includes('Projektauftrag B'));fs.writeFileSync(path.join(__dirname,'plan-library-test.html'),html);await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'plan-library-test.html')).href});await sleep(700);assert.equal(await evaluate('lessonPhases.snapshot().name'),'Mathe');assert.equal(await evaluate('document.getElementById("lessonPlanSelect").options.length'),1);
      await send('Page.navigate',{url:url});await sleep(700);assert.equal(await evaluate('document.getElementById("lessonPlanSelect").options.length'),3);assert.equal(await value('lessonPlanSelect'),idA);await change('phaseJump','value','1');await shot('plan-selection-desktop');
      await send('Emulation.setDeviceMetricsOverride',{width:320,height:800,deviceScaleFactor:1,mobile:true});await step(.1);assert.equal(await evaluate('document.documentElement.scrollWidth'),320);await evaluate('document.getElementById("taskModule").scrollIntoView({block:"center"})');await shot('plan-selection-mobile');assert.deepEqual(errors,[]);console.log('PLAN_LIBRARY_ONLY: direct plan/phase choices, named save/update/load, reset/new/undo with timers, file import/export, storage error, privacy, restart and mobile verified.');return;
    }
    if(process.env.BRUSH_ERASER_ONLY) {
      await click('#swapFocus');await evaluate('document.getElementById("whiteboardCanvas").scrollIntoView({block:"center"})');
      const pen={type:'stroke',color:'#183846',width:12,points:[{x:100,y:150},{x:800,y:150}],opacity:1};const chalk={...pen,brush:'chalk',points:[{x:100,y:300},{x:800,y:300}]};
      const initial={version:1,eraserMode:'pixel',objects:[pen,chalk,{type:'text',x:80,y:410,size:32,width:300,height:100,text:'Text zum Löschen',color:'#183846'}]};
      await evaluate('whiteboard.restore('+JSON.stringify(initial)+')');await sleep(100);
      const stats=await evaluate('(()=>[...document.querySelectorAll(".whiteboard-object-layer")].map(c=>{const data=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let sum=0,partial=0,solid=0;for(let i=3;i<data.length;i+=4){sum+=data[i];if(data[i]>0&&data[i]<250)partial++;if(data[i]>=250)solid++;}return {sum,partial,solid,png:c.toDataURL()};}))()');assert(stats[1].sum<stats[0].sum*.95,'Chalk must be visibly porous');assert(stats[1].partial>stats[0].partial*2,'Chalk needs grain, not only dashes');
      const chalkPng=stats[1].png;await evaluate('whiteboard.restore(whiteboard.snapshot())');assert.equal(await evaluate('document.querySelectorAll(".whiteboard-object-layer")[1].toDataURL()'),chalkPng);await shot('brush-pen-chalk');
      async function touch(x,y,move=null){const r=await evaluate('(()=>{const r=document.getElementById("whiteboardCanvas").getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()');const p={x:r.x+x/1000*r.w,y:r.y+y/600*r.h};await send('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});if(move)await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:r.x+move.x/1000*r.w,y:r.y+move.y/600*r.h,button:'left',buttons:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...(move?{x:r.x+move.x/1000*r.w,y:r.y+move.y/600*r.h}:p),button:'left',clickCount:1});}
      await change('whiteboardTool','value','eraser');assert.equal(await evaluate('document.getElementById("whiteboardEraserControls").hidden'),false);await touch(400,150,{x:420,y:150});assert.equal(await evaluate('whiteboard.snapshot().objects.length'),4);assert.equal(await evaluate('document.querySelector(".whiteboard-object-layer").getContext("2d").getImageData(624,24,1,1).data[3]'),0);await click('#whiteboardUndo');assert.equal(await evaluate('whiteboard.snapshot().objects.length'),3);
      await change('whiteboardEraserMode','value','object');await touch(400,150);assert.equal(await evaluate('whiteboard.snapshot().objects.length'),2);assert.equal(await evaluate('whiteboard.snapshot().objects[0].brush'),'chalk');await click('#whiteboardUndo');await touch(150,410);assert.equal(await evaluate('whiteboard.snapshot().objects.some(o=>o.type==="text")'),false);await click('#whiteboardUndo');
      await evaluate('(()=>{const c=document.createElement("canvas");c.width=20;c.height=20;c.getContext("2d").fillRect(0,0,20,20);const state=whiteboard.snapshot();state.objects.push({type:"image",src:c.toDataURL(),x:600,y:400,width:100,height:80});whiteboard.restore(state)})()');await sleep(150);await touch(650,430);assert.equal(await evaluate('whiteboard.snapshot().objects.some(o=>o.type==="image")'),false);await click('#whiteboardUndo');assert.equal(await evaluate('whiteboard.snapshot().objects.some(o=>o.type==="image")'),true);
      const saved=await evaluate('classroomView.snapshot()');await click('#saveView');await change('whiteboardEraserMode','value','pixel');await click('#loadView');assert.equal(await value('whiteboardEraserMode'),'object');await click('#shareView');const shared=await value('shareLink');fs.writeFileSync(path.join(__dirname,'brush-eraser-test.html'),await evaluate('classroomView.exportHtml()'));await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'brush-eraser-test.html')).href});await sleep(700);assert.deepEqual(await evaluate('whiteboard.snapshot()'),saved.whiteboard);assert.equal(await evaluate('document.querySelectorAll(".whiteboard-object-layer")[1].toDataURL()'),chalkPng);await send('Page.navigate',{url:shared});await sleep(700);assert.deepEqual(await evaluate('whiteboard.snapshot()'),saved.whiteboard);
      assert.deepEqual(errors,[]);console.log('BRUSH_ERASER_ONLY: porous stable chalk vs smooth pen, real pixel erasing, whole strokes/text/images, undo and library/HTML/link verified.');return;
    }
    if(process.env.TIMER_FORMS_ONLY) {
      await evaluate('window.timerNow=Date.now();Date.now=()=>timerNow');await change('countdownMinutes','value','2');await change('countdownMode','value','bar');assert.equal(await evaluate('Number(document.getElementById("countdownBarFill").getAttribute("width"))'),0);await click('#countdownStart');await evaluate('timerNow+=30000;classroomView.snapshot()');assert.equal(await evaluate('Number(document.getElementById("countdownBarFill").getAttribute("width"))'),250);assert.equal(await evaluate('document.getElementById("countdownBar").getAttribute("aria-valuenow")'),'30');await evaluate('timerNow+=30000;classroomView.snapshot()');
      const before=await evaluate('classroomView.snapshot().remaining');
      for(const mode of ['circle','bar','clock','circle']){await change('countdownMode','value',mode);assert.equal(await label('countdownStart'),'Countdown pausieren');assert.equal(await evaluate('classroomView.snapshot().remaining'),before);assert.equal(await evaluate('document.getElementById("countdownDisplay").hidden'),mode!=='clock');assert.equal(await evaluate('document.getElementById("countdownCircle").hidden'),mode!=='circle');assert.equal(await evaluate('document.getElementById("countdownProgress").hidden'),mode!=='clock');}
      assert.equal(await evaluate('Number(document.getElementById("countdownRing").getAttribute("stroke-dashoffset"))'),50);await change('showCountdownProgress','checked',false);await change('countdownMode','value','bar');assert.equal(await evaluate('document.getElementById("countdownBar").hidden'),false);assert.equal(await evaluate('document.getElementById("countdownProgress").hidden'),true);assert.equal(await evaluate('Number(document.getElementById("countdownBarFill").getAttribute("width"))'),500);assert.equal(await evaluate('document.getElementById("countdownProgress").value'),60);await shot('timer-bar');
      await change('countdownMode','value','circle');await shot('timer-circle');await click('#countdownStart');await evaluate('timerNow+=10000;classroomView.snapshot()');assert.equal(await label('countdownDisplay'),'01:00');await click('#countdownReset');assert.equal(await evaluate('document.getElementById("countdownRing").getAttribute("stroke-dashoffset")'),'0');
      await evaluate('window.timerAlarm=0;const create=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){timerAlarm++;return create.call(this)}');await change('countdownMode','value','bar');await click('#countdownStart');await sleep(100);await evaluate('timerNow+=120000;classroomView.snapshot()');await sleep(100);assert.equal(await evaluate('timerAlarm'),3);assert.equal(await evaluate('document.getElementById("countdownProgress").value'),0);assert.equal(await evaluate('Number(document.getElementById("countdownBarFill").getAttribute("width"))'),1000);await evaluate('classroomView.snapshot()');assert.equal(await evaluate('timerAlarm'),3);
      await change('countdownMode','value','circle');await click('#countdownReset');await click('#saveView');const saved=await evaluate('classroomView.snapshot()');await change('countdownMode','value','clock');await click('#loadView');assert.equal(await value('countdownMode'),'circle');await click('#shareView');const shared=await value('shareLink');fs.writeFileSync(path.join(__dirname,'timer-forms-test.html'),await evaluate('classroomView.exportHtml()'));
      await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'timer-forms-test.html')).href});await sleep(600);assert.equal(await value('countdownMode'),'circle');assert.equal(await evaluate('document.getElementById("countdownDisplay").hidden'),true);
      await send('Page.navigate',{url:shared});await sleep(600);assert.equal(await value('countdownMode'),'circle');await send('Page.reload');await sleep(600);assert.equal(await value('countdownMode'),'circle');
      const legacy=structuredClone(saved);delete legacy.controls.countdownMode;await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:url+'#ansicht='+encodeURIComponent(JSON.stringify(legacy))});await sleep(600);assert.equal(await value('countdownMode'),'clock');
      await send('Emulation.setDeviceMetricsOverride',{width:320,height:800,deviceScaleFactor:1,mobile:true});await change('countdownMode','value','circle');await step(.1);assert.equal(await evaluate('document.documentElement.scrollWidth'),320);await evaluate('document.getElementById("countdownModule").scrollIntoView({block:"center"})');await shot('timer-circle-mobile');await change('countdownMode','value','bar');assert.equal(await evaluate('document.getElementById("countdownBar").hidden'),false);assert(await evaluate('document.getElementById("countdownBar").getBoundingClientRect().width>100'));await shot('timer-bar-mobile');assert.deepEqual(errors,[]);console.log('TIMER_FORMS_ONLY: clock/circle/bar, same running deadline, pause/reset/alarm, saved views/HTML/link/legacy and mobile verified.');return;
    }
    if(process.env.WORLD_SURFACE_ONLY) {
      const rect=selector=>evaluate('(()=>{const r=document.querySelector('+JSON.stringify(selector)+').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}})()');
      const item=(x,y,width,height,z=25)=>({x,y,width,height,z});
      async function drag(id,x,y,release=true){const r=await rect('[data-board='+id+'] .move-grip');const start={x:r.x+12,y:r.y+12};await send('Input.dispatchMouseEvent',{type:'mousePressed',...start,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y,button:'left',buttons:1});if(release)await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});}
      for(const host of ['mainScreen','whiteboard'])for(const child of ['task','countdown','microphone']){
        const layout={version:2,visible:{mainScreen:host==='mainScreen',whiteboard:host==='whiteboard',task:child==='task',countdown:child==='countdown',microphone:child==='microphone'},items:{[host]:item(.01,100,.55,700,1),[child]:item(.68,130,.25,620)}};
        await evaluate('moduleLayout.restore('+JSON.stringify(layout)+')');await evaluate('window.scrollTo(0,0)');const surface=await rect(host==='mainScreen'?'.world':'#whiteboardSurface'),hostBefore=await rect('[data-board='+host+']');
        await drag(child,surface.right-20,surface.bottom-20,false);assert.equal(await evaluate('moduleLayout.snapshot().items.'+child+'.parent.target'),host);assert.equal(await evaluate('document.querySelector('+JSON.stringify(host==='mainScreen'?'.world':'#whiteboardSurface')+').classList.contains("drop-target")'),true);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:surface.right-20,y:surface.bottom-20,button:'left',clickCount:1});
        const placed=await rect('[data-board='+child+']');assert(placed.x>=surface.x-1&&placed.right<=surface.right+1&&placed.y>=surface.y-1&&placed.bottom<=surface.bottom+1,JSON.stringify({host,child,placed,surface}));assert.deepEqual(await rect('[data-board='+host+']'),hostBefore);
        assert(Number(await evaluate('document.querySelector("[data-board='+child+']").style.zIndex'))>Number(await evaluate('document.querySelector("[data-board='+host+']").style.zIndex')));
        await evaluate('document.querySelector("[data-board='+host+'] .move-grip").dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true}))');assert(Math.abs((await rect('[data-board='+child+']')).y-placed.y-10)<1);
        await shot('surface-'+host+'-'+child);
      }
      const saved=await evaluate('classroomView.snapshot()');await click('#saveView');await click('#shareView');const shared=await value('shareLink');fs.writeFileSync(path.join(__dirname,'world-surface-test.html'),await evaluate('classroomView.exportHtml()'));await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'world-surface-test.html')).href});await sleep(700);assert.deepEqual(await evaluate('moduleLayout.snapshot()'),saved.moduleLayout);await send('Page.navigate',{url:shared});await sleep(700);assert.deepEqual(await evaluate('moduleLayout.snapshot()'),saved.moduleLayout);assert.deepEqual(errors,[]);console.log('WORLD_SURFACE_ONLY: task/timer/microphone placed by real edge drops before world and board, fitted, highlighted, carried and exported.');return;
    }
    if(process.env.WORLD_GROWTH_ONLY) {
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
      const original=await score();
      for(const style of ['primary','college']){
        await change('age','value',style);const cards=[];
        for(const world of ['aquarium','city','space','fantasy','nature']){
          await click('[data-world='+world+']');assert.equal(await evaluate('document.getElementById("unlockPreview").options.length'),26);const seen=new Set();
          for(let stage=0;stage<=24;stage++){await change('unlockPreview','value',String(stage));await step(.1);const frame=await evaluate('document.getElementById("scene").toDataURL()');assert(!seen.has(frame),style+' '+world+' stage '+stage+' must visibly develop');seen.add(frame);if(stage>=12)cards.push({world,stage,src:frame});}
          await shot('growth-'+style+'-'+world);assert.equal(await score(),original);
          await send('Emulation.setEmulatedMedia',{features:[]});await step(7);await shot('growth-'+style+'-'+world+'-later');await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
        }
        const sheet=await evaluate('(async()=>{const cards='+JSON.stringify(cards)+';const canvas=document.createElement("canvas");canvas.width=2340;canvas.height=700;const c=canvas.getContext("2d");c.fillStyle="#102337";c.fillRect(0,0,2340,700);for(let i=0;i<cards.length;i++){const img=new Image();img.src=cards[i].src;await img.decode();const x=i%13*180,y=Math.floor(i/13)*140;c.imageSmoothingEnabled=false;c.drawImage(img,x,y+20,180,115);c.font="12px system-ui";c.fillStyle="#edf6f6";c.fillText(cards[i].world+" · "+cards[i].stage,x+4,y+14);}return canvas.toDataURL();})()');fs.writeFileSync(path.join(__dirname,'growth-stages-'+style+'.png'),Buffer.from(sheet.split(',')[1],'base64'));
      }
      await send('Emulation.setEmulatedMedia',{features:[]});await send('Emulation.setDeviceMetricsOverride',{width:360,height:800,deviceScaleFactor:1,mobile:true});
      for(const style of ['primary','college']){await change('age','value',style);for(const world of ['city','space','fantasy','nature']){await click('[data-world='+world+']');await change('unlockPreview','value','24');await step(.1);assert.equal(await evaluate('document.documentElement.scrollWidth'),360);await shot('growth-mobile-'+style+'-'+world);}}
      assert.deepEqual(errors,[]);console.log('WORLD_GROWTH_ONLY: all 250 world/style stages are distinct, preview preserves score, full scenes/motion and 360 px checked.');return;
    }
    if(process.env.PHASES_ONLY) {
      async function fill(id,value){await evaluate('(()=>{const e=document.getElementById('+JSON.stringify(id)+');e.value='+JSON.stringify(value)+';e.dispatchEvent(new Event("input",{bubbles:true}));})()');}
      assert.equal(await evaluate('document.getElementById("showFollowUp").checked'),true);assert.equal(await evaluate('document.getElementById("taskFollowUp").hidden'),false);
      await change('duration','value','unlimited');await click('#demo');await click('#play');await click('#countdownStart');
      await click('#phaseCurrent');assert.equal(await evaluate('document.getElementById("phaseFields").disabled'),true);await click('#phaseAdd');
      for(const [id,value]of Object.entries({phaseName:'Einstieg',phaseTask:'Beschreibt das Bild.',phaseWork:'plenum',phaseFollowUp:'Formuliert eine Frage.',phaseMinutes:2}))await fill(id,value);
      await click('#phaseAdd');for(const [id,value]of Object.entries({phaseName:'Phase 1',phaseTask:'Vergleicht eure Ideen.',phaseWork:'pair',phaseFollowUp:'Findet ein Gegenbeispiel.',phaseMinutes:0}))await fill(id,value);
      await click('#phaseAdd');for(const [id,value]of Object.entries({phaseName:'Sicherung',phaseTask:'Sammelt die Ergebnisse.',phaseWork:'group',phaseMinutes:3}))await fill(id,value);
      await click('#phaseDuplicate');assert.equal(await evaluate('document.getElementById("phaseList").options.length'),4);await click('#phaseUp');await click('#phaseDown');await click('#phaseDelete');assert.equal(await evaluate('document.getElementById("phaseList").options.length'),3);
      await shot('phase-editor-desktop');await click('#phaseSave');assert.equal(await evaluate('document.getElementById("phaseJump").selectedOptions[0].textContent'),'Ablauf · 3 Phasen');assert.equal(await label('countdownStart'),'Countdown pausieren');assert.equal(await label('play'),'Pause');
      await click('#phaseNext');assert.match(await evaluate('document.getElementById("phaseJump").selectedOptions[0].textContent'),/1 \/ 3 · Einstieg/);assert.equal(await value('taskText'),'Beschreibt das Bild.');assert.equal(await label('workModeLabel'),'Plenum');assert.equal(await value('followUpTask'),'Formuliert eine Frage.');assert.equal(await label('countdownDisplay'),'02:00');assert.equal(await label('countdownStart'),'Countdown starten');
      await fill('taskText','Beschreibt zwei Details.');await click('#countdownStart');await click('#phaseNext');assert.equal(await label('workModeLabel'),'Partnerarbeit');assert.equal(await label('countdownStart'),'Countdown pausieren');
      await click('#phasePrevious');assert.equal(await value('taskText'),'Beschreibt zwei Details.');await click('#phaseNext');await click('#phaseNext');assert.equal(await label('workModeLabel'),'Gruppenarbeit');assert.equal(await label('countdownDisplay'),'03:00');assert.equal(await evaluate('document.getElementById("phaseNext").disabled'),true);assert.equal(await label('play'),'Pause');
      const before=await evaluate('classroomView.snapshot()');await click('#phaseCurrent');await fill('phaseTask','Nicht übernehmen');await click('#phaseCancel');assert.deepEqual(await evaluate('lessonPhases.snapshot()'),before.phases);
      await click('#phaseCurrent');await fill('phaseMinutes',181);await click('#phaseSave');assert.equal(await evaluate('document.getElementById("phaseDialog").open'),true);await click('#phaseCancel');
      const localPlan=await evaluate('lessonPhases.snapshot()');await send('Page.reload');await sleep(600);assert.deepEqual(await evaluate('lessonPhases.snapshot()'),localPlan);assert.equal(await evaluate('document.getElementById("phaseJump").selectedOptions[0].textContent'),'3 / 3 · Sicherung');
      await evaluate('document.getElementById("viewName").value="Unterricht mit Phasen"');await click('#saveView');const saved=await evaluate('classroomView.snapshot()');await change('showFollowUp','checked',false);await click('#phasePrevious');await click('#loadView');assert.deepEqual(await evaluate('lessonPhases.snapshot()'),saved.phases);assert.equal(await evaluate('document.getElementById("showFollowUp").checked'),true);
      await click('#shareView');const shared=await value('shareLink');await click('#phaseCurrent');const exported=await evaluate('classroomView.exportHtml()');assert.equal(await evaluate('new DOMParser().parseFromString(classroomView.exportHtml(),"text/html").getElementById("phaseDialog").hasAttribute("open")'),false);fs.writeFileSync(path.join(__dirname,'phases-test.html'),exported);
      await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'phases-test.html')).href});await sleep(600);assert.deepEqual(await evaluate('lessonPhases.snapshot()'),saved.phases);assert.equal(await evaluate('document.getElementById("phaseJump").selectedOptions[0].textContent'),'3 / 3 · Sicherung');await click('#phasePrevious');assert.equal(await label('workModeLabel'),'Partnerarbeit');
      await send('Page.navigate',{url:shared});await sleep(600);assert.deepEqual(await evaluate('lessonPhases.snapshot()'),saved.phases);await click('#phasePrevious');await shot('phase-live-desktop');
      await send('Emulation.setDeviceMetricsOverride',{width:320,height:800,deviceScaleFactor:1,mobile:true});await step(.1);await click('#phaseCurrent');await shot('phase-editor-mobile');assert.equal(await evaluate('document.documentElement.scrollWidth'),320);assert(await evaluate('document.getElementById("phaseDialog").scrollWidth<=document.getElementById("phaseDialog").clientWidth'));await click('#phaseCancel');
      const legacy=structuredClone(saved);delete legacy.phases;delete legacy.controls.showFollowUp;await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:url+'#ansicht='+encodeURIComponent(JSON.stringify(legacy))});await sleep(600);assert.equal(await evaluate('lessonPhases.snapshot().items.length'),0);assert.equal(await evaluate('document.getElementById("showFollowUp").checked'),true);
      legacy.controls.showFollowUp=false;await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:url+'#ansicht='+encodeURIComponent(JSON.stringify(legacy))});await sleep(600);assert.equal(await evaluate('document.getElementById("taskFollowUp").hidden'),true);
      await evaluate('lessonPhases.restore({items:[{name:"Alt",task:"Text",work:"unbekannt",minutes:999}],active:99})');assert.equal(await evaluate('lessonPhases.snapshot().active'),-1);assert.equal(await evaluate('lessonPhases.snapshot().items[0].minutes'),180);
      assert.deepEqual(errors,[]);console.log('PHASES_ONLY: planning, add/copy/order/delete, navigation, live edits, optional time, cancel/validation, Plenum, default follow-up, library/HTML/link/legacy and mobile verified.');return;
    }
    if(process.env.WORLD_PICKER_ONLY) {
      async function tap(selector){const r=await evaluate('(()=>{const r=document.querySelector('+JSON.stringify(selector)+').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');await send('Input.dispatchMouseEvent',{type:'mousePressed',...r,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...r,button:'left',clickCount:1});}
      await change('duration','value','unlimited');await click('#demo');await click('#play');await click('#countdownStart');
      const layout=await evaluate('moduleLayout.snapshot()'),initial=await evaluate('klassenampel.snapshot()');
      for(const world of ['city','space','fantasy','nature','aquarium','lava','neutral']){
        await tap('#worldPickerToggle');assert.equal(await evaluate('document.getElementById("worldPickerDialog").open'),true);
        assert.equal(await evaluate('document.activeElement.dataset.world'),await evaluate('klassenampel.snapshot().world'));
        await tap('#worldPickerDialog [data-world='+world+']');
        assert.equal(await evaluate('klassenampel.snapshot().world'),world);assert.equal(await evaluate('document.getElementById("worldPickerDialog").open'),false);
        assert.equal(await label('play'),'Pause');assert.equal(await label('countdownStart'),'Countdown pausieren');
        assert.equal(await score(),initial.score);assert.deepEqual(await evaluate('moduleLayout.snapshot()'),layout);
        assert.equal(await evaluate('document.activeElement.id'),'worldPickerToggle');
      }
      await tap('#worldPickerToggle');await tap('[data-quick-style=college]');assert.equal(await value('age'),'college');assert.equal(await evaluate('document.getElementById("worldPickerDialog").open'),true);
      await tap('#worldPickerDialog [data-world=aquarium]');await step(.1);assert.equal(await evaluate('document.getElementById("scene").dataset.renderer'),'retro');
      await tap('#worldPickerToggle');await shot('world-picker-desktop');
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27,nativeVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27,nativeVirtualKeyCode:27});await sleep(100);assert.equal(await evaluate('document.getElementById("worldPickerDialog").open'),false);
      await tap('#worldPickerToggle');assert.equal(await evaluate('new DOMParser().parseFromString(classroomView.exportHtml(),"text/html").getElementById("worldPickerDialog").hasAttribute("open")'),false);await tap('#worldPickerClose');
      await click('#saveView');await tap('#worldPickerToggle');await tap('#worldPickerDialog [data-world=city]');await click('#loadView');assert.equal(await evaluate('klassenampel.snapshot().world'),'aquarium');
      await tap('#worldPickerToggle');assert.equal(await evaluate('document.querySelector("#worldPickerDialog [aria-pressed=true][data-world]").dataset.world'),'aquarium');await tap('#worldPickerClose');
      for(const width of [360,320]){await send('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile:true});await step(.1);assert.equal(await evaluate('document.documentElement.scrollWidth'),width);await tap('#worldPickerToggle');const size=await evaluate('(()=>{const d=document.getElementById("worldPickerDialog"),r=d.getBoundingClientRect();return {left:r.left,right:r.right,scroll:d.scrollWidth,width:d.clientWidth}})()');assert(size.left>=0&&size.right<=width);assert.equal(size.scroll,size.width);await shot('world-picker-mobile-'+width);await tap('#worldPickerClose');}
      await click('[data-world=neutral]');await click('#startScreensaver');assert.equal(await evaluate('document.body.classList.contains("screensaver")'),true);await tap('#worldPickerToggle');await tap('#worldPickerDialog [data-world=nature]');assert.equal(await evaluate('document.body.classList.contains("screensaver")'),false);
      assert.deepEqual(errors,[]);console.log('WORLD_PICKER_ONLY: real clicks, seven worlds, style sync, focus/Escape, timers/layout, saved views/export, 320/360 px and screensaver verified.');return;
    }
    if(process.env.AQUARIUM_ONLY) {
      await change('duration','value','unlimited');await click('#demo');await click('#play');
      await evaluate('jump(7201)');await step(.1);
      assert.equal(await label('play'),'Pause');assert.equal(await label('gameTimeLabel'),'Spielzeit');assert.equal(await label('timeLeft'),'120:01');
      assert.equal(await label('items'),'24');assert.equal(await label('nextItem'),'Alle Freischaltungen erreicht');
      const saved=await evaluate('window.klassenampel.snapshot()');assert.equal(saved.unlimited,true);assert.equal(saved.remaining,0);
      const view=await evaluate('window.classroomView.snapshot()');assert.equal(view.game.unlimited,true);assert.equal(view.controls.duration,'unlimited');
      const exported=await evaluate('window.classroomView.exportHtml()');assert(exported.includes('unlimited\":true'));

      await click('#play');const paused=await score();await step(3);assert.equal(await score(),paused);
      await evaluate('window.klassenampel.restore('+JSON.stringify(saved)+')');assert.equal(await value('duration'),'unlimited');assert.equal(await label('play'),'Fortsetzen');
      for(const style of ['primary','college']){
        await change('age','value',style);
        for(let stage=0;stage<=24;stage++){await change('unlockPreview','value',String(stage));await step(.1);}
        await shot('aquarium-065-'+style);await click('#worldAction');await step(7);await shot('aquarium-065-'+style+'-after');
      }
      await evaluate('window.klassenampel.restore({world:"aquarium",score:720,remaining:300,elapsed:0,green:0})');
      assert.equal(await label('gameTimeLabel'),'Restzeit');assert.equal(await label('timeLeft'),'05:00');
      await change('unlockPreview','value','live');await click('#play');await click('[data-demo="red"]');await step(5.1);assert.equal(await score(),705);await click('#undoPenalty');assert.equal(await score(),720);
      await send('Emulation.setDeviceMetricsOverride',{width:360,height:800,deviceScaleFactor:1,mobile:true});await step(.1);assert.equal(await evaluate('document.documentElement.scrollWidth'),360);await shot('aquarium-065-mobile');
      assert.equal(errors.length,0,JSON.stringify(errors));console.log('AQUARIUM_ONLY passed: unlimited, pause, restore, finite migration, 25 stages x 2 styles, penalty/undo');return;
    }
    if(process.env.RETRO_ONLY) {
      assert.deepEqual(await evaluate("[...document.getElementById('age').options].map(option=>option.textContent)"),['Normal','Retro']);
      await change('penStrength','value','mild');await change('penEnabled','checked',false);await click('#demo');await click('#play');await click('#countdownStart');
      await change('age','value','college');await step(.1);assert.equal(await label('styleName'),'Retro');assert.equal(await evaluate("document.getElementById('scene').dataset.renderer"),'retro');
      assert.equal(await evaluate("document.getElementById('penEnabled').checked"),false);assert.equal(await value('penStrength'),'mild');assert.equal(await label('play'),'Pause');assert.equal(await label('countdownStart'),'Countdown pausieren');
      await click('#play');await click('#countdownStart');const initialScore=await score();
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
      await evaluate("window.retroGradientCalls=0;const context=document.getElementById('scene').getContext('2d');window.originalGradient=context.createLinearGradient;context.createLinearGradient=function(){retroGradientCalls++;return originalGradient.apply(this,arguments)}");
      const previews=[],progression=[];
      for(const world of ['aquarium','city','space','fantasy','nature']){
        await click('[data-world='+world+']');const frames=[];
        for(let count=0;count<=12;count++){
          await change('unlockPreview','value',String(count));await step(.1);const frame=await evaluate("document.getElementById('scene').toDataURL()");frames.push(frame);progression.push({world,count,src:frame});
          if([0,6,12].includes(count))fs.writeFileSync(path.join(__dirname,'retro-'+world+'-'+count+'.png'),Buffer.from(frame.split(',')[1],'base64'));
        }
        assert.equal(new Set(frames).size,13,world+' must have 13 visibly different progression states');previews.push({world,src:frames[12]});
        await step(1);assert.equal(await evaluate("document.getElementById('scene').toDataURL()"),frames[12],'Reduced motion must freeze retro animation');assert.equal(await score(),initialScore);
      }
      assert.equal(await evaluate('retroGradientCalls'),0,'Independent retro path must not call playful canvas gradients');
      await evaluate("document.getElementById('scene').getContext('2d').createLinearGradient=originalGradient");
      const montage=await evaluate(`(async()=>{const scenes=${JSON.stringify(previews)};const c=document.createElement('canvas');c.width=1200;c.height=1170;const ctx=c.getContext('2d');ctx.fillStyle='#101e2e';ctx.fillRect(0,0,c.width,c.height);for(let i=0;i<scenes.length;i++){const image=new Image();image.src=scenes[i].src;await image.decode();const x=i%2*600,y=Math.floor(i/2)*390;ctx.imageSmoothingEnabled=false;ctx.drawImage(image,x,y+30,600,360);ctx.fillStyle='#dcebf0';ctx.font='18px system-ui';ctx.fillText(scenes[i].world+' · Retro · Stufe 12',x+14,y+22);}return c.toDataURL()})()`);
      fs.writeFileSync(path.join(__dirname,'retro-overview.png'),Buffer.from(montage.split(',')[1],'base64'));
      const stages=await evaluate(`(async()=>{const scenes=${JSON.stringify(progression)};const c=document.createElement('canvas');c.width=1950;c.height=650;const ctx=c.getContext('2d');ctx.fillStyle='#101e2e';ctx.fillRect(0,0,c.width,c.height);for(let i=0;i<scenes.length;i++){const image=new Image();image.src=scenes[i].src;await image.decode();const x=i%13*150,y=Math.floor(i/13)*130;ctx.imageSmoothingEnabled=false;ctx.drawImage(image,x,y+20,150,100);ctx.fillStyle='#dcebf0';ctx.font='12px system-ui';ctx.fillText(scenes[i].world+' '+scenes[i].count,x+3,y+14);}return c.toDataURL()})()`);
      fs.writeFileSync(path.join(__dirname,'retro-progression.png'),Buffer.from(stages.split(',')[1],'base64'));
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
      for(const world of ['aquarium','city','space','fantasy','nature']){
        await click('[data-world='+world+']');await change('unlockPreview','value','12');await step(.1);const before=await evaluate("document.getElementById('scene').toDataURL()");await step(1);assert.notEqual(await evaluate("document.getElementById('scene').toDataURL()"),before,world+' animates');await click('#worldAction');await step(.1);assert((await label('actionStatus')).length>10);
        await change('age','value','primary');await step(.1);assert.equal(await label('styleName'),'Normal');assert.equal(await evaluate("document.getElementById('scene').dataset.renderer"),'playful');assert.notEqual(await evaluate("document.getElementById('scene').toDataURL()"),before);await change('age','value','college');await step(7);
      }
      await evaluate("document.getElementById('viewName').value='Retro-Vorlage'");await click('#saveView');await click('#shareView');const shared=await value('shareLink');const saved=await evaluate('classroomView.snapshot()');
      fs.writeFileSync(path.join(__dirname,'retro-test.html'),await evaluate('classroomView.exportHtml()'));await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'retro-test.html')).href});await sleep(600);assert.equal(await label('styleName'),'Retro');assert.equal(await value('penStrength'),'mild');assert.equal(await evaluate("document.getElementById('penEnabled').checked"),false);
      await send('Page.navigate',{url:shared});await sleep(600);assert.equal(await evaluate('klassenampel.snapshot().style'),'retro');assert.deepEqual(await evaluate('classroomView.snapshot().controls'),saved.controls);
      const legacy=structuredClone(saved);delete legacy.game.style;delete legacy.game.penaltyProfile;delete legacy.controls.penaltyProfile;legacy.controls.age='college';legacy.controls.penStrength='strong';
      await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:url+'#ansicht='+encodeURIComponent(JSON.stringify(legacy))});await sleep(600);assert.equal(await label('styleName'),'Retro');assert.equal(await value('penaltyProfile'),'college');assert.equal(await value('penStrength'),'strong');
      await change('age','value','primary');assert.equal(await value('penStrength'),'strong');
      await change('age','value','college');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await sleep(250);
      for(const world of ['aquarium','city','space','fantasy','nature']){await click('[data-world='+world+']');await change('unlockPreview','value','12');await step(.1);assert((await evaluate('document.documentElement.scrollWidth'))<=390);await shot('retro-mobile-'+world);}
      assert.deepEqual(errors,[]);console.log('0.6.0: independent retro scenes, all 65 progression states, motion/actions, separate consequence profiles, legacy views, HTML/link and mobile verified.');return;
    }
    if(process.env.TOOLBAR_ONLY) {
      await send('Browser.grantPermissions',{origin:new URL(url).origin,permissions:['automaticFullscreen']});
      const header=()=>evaluate("(()=>{const r=document.querySelector('.masthead').getBoundingClientRect();return {height:r.height,top:r.top,width:r.width,display:getComputedStyle(document.querySelector('.masthead')).display}})()");
      assert((await header()).height<=56);assert.equal(await evaluate("document.querySelector('.masthead').contains(document.getElementById('projector'))"),false);assert.equal(await evaluate("document.getElementById('details-modules').contains(document.getElementById('projector'))"),true);
      await click('#demo');await click('#play');await click('#countdownStart');await evaluate('window.scrollTo(0,document.body.scrollHeight)');assert((await header()).top>=0&&(await header()).top<1);await click('#menuToggle');await evaluate("document.getElementById('details-modules').open=true");await click('#projector');assert.equal(await evaluate("document.body.classList.contains('projector')"),true);assert.equal(await evaluate("getComputedStyle(document.getElementById('workspaceMenu')).display"),'block');await click('#projector');await click('#menuClose');
      const full=await evaluate('document.fullscreenEnabled');assert(full,'Test browser must support real fullscreen');const fullPoint=await evaluate("(()=>{const r=document.getElementById('fullscreen').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");await send('Input.dispatchMouseEvent',{type:'mousePressed',...fullPoint,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...fullPoint,button:'left',clickCount:1});for(let i=0;i<20&&!(await evaluate('Boolean(document.fullscreenElement)'));i++)await sleep(50);assert.equal(await evaluate('Boolean(document.fullscreenElement)'),true);assert.equal((await header()).display,'none');await evaluate('document.exitFullscreen()');await sleep(100);assert((await header()).height>0);
      assert.equal(await label('play'),'Pause');assert.equal(await label('countdownStart'),'Countdown pausieren');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await evaluate('window.scrollTo(0,0)');await sleep(200);assert((await header()).height<=56);assert((await evaluate('document.documentElement.scrollWidth'))<=390);await shot('compact-toolbar-mobile');
      await click('#menuToggle');await click('[data-world=neutral]');await click('#startScreensaver');assert((await header()).height>0);assert.notEqual(await evaluate("getComputedStyle(document.getElementById('menuToggle')).display"),'none');await click('#menuToggle');assert.equal(await evaluate("getComputedStyle(document.getElementById('workspaceMenu')).display"),'block');await click('#menuClose');await click('#exitScreensaver');assert((await header()).height<=56);await click('#menuToggle');await evaluate("document.querySelectorAll('#workspaceMenu details').forEach(el=>el.open=true);document.getElementById('workspaceMenu').scrollTop=100000");await sleep(100);const close=await evaluate("(()=>{const r=document.getElementById('menuClose').getBoundingClientRect(),m=document.getElementById('workspaceMenu').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,top:r.top,bottom:r.bottom,menuTop:m.top,menuBottom:m.bottom}})()");assert(close.top>=close.menuTop&&close.bottom<=close.menuBottom);await shot('menu-close-sticky-mobile');await send('Input.dispatchMouseEvent',{type:'mousePressed',x:close.x,y:close.y,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:close.x,y:close.y,button:'left',clickCount:1});assert.equal(await evaluate("document.getElementById('workspaceMenu').hidden"),true);assert.deepEqual(errors,[]);console.log('0.6.3: compact sticky toolbar on desktop/mobile, real fullscreen hide/restore, optional presentation in menu, screensaver and running timers verified.');return;
    }
    if(process.env.GROUP_DRAG_ONLY) {
      const rect=selector=>evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}})()`);
      const item=(x,y,width,height)=>({x,y,width,height,z:25});
      const config={version:2,visible:{mainScreen:false,whiteboard:false,microphone:true,task:true,countdown:true},items:{task:item(.05,170,.24,180),microphone:{...item(.05,362,.24,220),dock:{target:'task',side:'bottom'}},countdown:{...item(.05,594,.24,280),dock:{target:'microphone',side:'bottom'}}}};
      const reset=async value=>{await evaluate('moduleLayout.restore('+JSON.stringify(value||config)+')');await sleep(100);};
      async function tap(id){const r=await rect('[data-board='+id+'] .move-grip'),p={x:r.x+12,y:r.y+12};await send('Input.dispatchMouseEvent',{type:'mouseMoved',...p});await send('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1});}
      async function drag(id,x,y,release=true){const r=await rect('[data-board='+id+'] .move-grip'),b=await rect('[data-board='+id+']'),start={x:r.x+12,y:r.y+12},end={x:x+start.x-b.x,y:y+start.y-b.y};await send('Input.dispatchMouseEvent',{type:'mouseMoved',...start});await send('Input.dispatchMouseEvent',{type:'mousePressed',...start,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseMoved',...end,button:'left',buttons:1});if(release)await send('Input.dispatchMouseEvent',{type:'mouseReleased',...end,button:'left',clickCount:1});return end;}
      await reset();const before={};for(const id of ['task','microphone','countdown'])before[id]=await rect('[data-board='+id+']');await drag('task',before.task.x+500,before.task.y+15);for(const id of ['task','microphone','countdown']){const after=await rect('[data-board='+id+']');assert(Math.abs(after.x-before[id].x-500)<1);assert(Math.abs(after.y-before[id].y-15)<1);}assert.equal(await evaluate('moduleLayout.snapshot().items.countdown.dock.target'),'microphone');
      await reset();await tap('task');const topBefore=await rect('[data-board=task]');await drag('task',topBefore.x+650,topBefore.y);let mic=await rect('[data-board=microphone]'),clock=await rect('[data-board=countdown]');assert(Math.abs(mic.y-topBefore.y)<1);assert(Math.abs(clock.y-mic.bottom-12)<1);assert.equal(await evaluate('moduleLayout.snapshot().items.microphone.dock'),undefined);assert.equal(await evaluate('moduleLayout.snapshot().items.countdown.dock.target'),'microphone');assert.equal(await evaluate("document.querySelector('[data-board=task]').dataset.connection"),'loose');
      await reset();await tap('microphone');const singleBefore=await evaluate('moduleLayout.snapshot()');const oldTop=await rect('[data-board=task]');const middle=await rect('[data-board=microphone]');const end=await drag('microphone',middle.x+650,middle.y,false);assert.equal(await evaluate("document.querySelector('[data-board=microphone]').classList.contains('module-solo')"),true);await shot('single-module-drag');await send('Input.dispatchMouseEvent',{type:'mouseReleased',...end,button:'left',clickCount:1});assert.equal(await evaluate('moduleLayout.snapshot().items.countdown.dock.target'),'task');clock=await rect('[data-board=countdown]');assert(Math.abs(clock.y-oldTop.bottom-12)<1);assert.deepEqual(await rect('[data-board=task]'),oldTop);assert.equal(await evaluate('moduleLayout.snapshot().items.microphone.dock'),undefined);
      const closed=await evaluate('moduleLayout.snapshot()');await click('#layoutUndo');assert.deepEqual(await evaluate('moduleLayout.snapshot()'),singleBefore);
      // A column saved with the upper box attached upwards behaves identically.
      const reverse=structuredClone(config);delete reverse.items.microphone.dock;reverse.items.microphone.y=400;reverse.items.task.dock={target:'microphone',side:'top'};await reset(reverse);const reverseTop=await rect('[data-board=task]'),reverseMic=await rect('[data-board=microphone]');await drag('task',reverseTop.x+500,reverseTop.y);assert(Math.abs((await rect('[data-board=microphone]')).x-reverseMic.x-500)<1,JSON.stringify({reverseTop,reverseMic,after:await rect('[data-board=microphone]'),state:await evaluate('moduleLayout.snapshot()')}));
      // Fixed followers remain in place; cancellation restores the complete column.
      const fixed=structuredClone(config);fixed.locked={microphone:true};await reset(fixed);const fixedMic=await rect('[data-board=microphone]');await drag('task',700,170);assert.deepEqual(await rect('[data-board=microphone]'),fixedMic);
      await reset();await tap('microphone');const cancelBefore=await evaluate('moduleLayout.snapshot()');const cancelAt=await drag('microphone',700,362,false);await evaluate("document.querySelector('[data-board=microphone] .move-grip').dispatchEvent(new PointerEvent('pointercancel',{pointerId:1}))");await send('Input.dispatchMouseEvent',{type:'mouseReleased',...cancelAt,button:'left',clickCount:1});assert.deepEqual(await evaluate('moduleLayout.snapshot()'),cancelBefore);
      await evaluate('moduleLayout.restore('+JSON.stringify(closed)+')');const expected=await evaluate('moduleLayout.snapshot()');const file=path.join(__dirname,'group-drag-test.html');fs.writeFileSync(file,await evaluate('classroomView.exportHtml()'));await send('Page.navigate',{url:pathToFileURL(file).href});await sleep(700);assert.deepEqual(await evaluate('moduleLayout.snapshot()'),expected);assert.equal(await evaluate("document.querySelectorAll('.module-solo').length"),0);assert.deepEqual(errors,[]);console.log('0.6.3: column carry, second-grip single movement, top/middle gap closure, old edge orientation, fixed followers, undo/cancel and export verified.');return;
    }
    if(process.env.WORLD_NAME_ONLY) {
      assert.equal(await evaluate("document.getElementById('worldTitle').hidden"),true);assert.equal(await evaluate("document.getElementById('worldText').hidden"),true);await click('#menuToggle');await evaluate("document.getElementById('details-modules').open=true");assert(await evaluate("document.getElementById('details-modules').contains(document.getElementById('showWorldName'))"));await click('#showWorldName');assert.equal(await evaluate("document.getElementById('worldTitle').hidden"),false);assert.equal(await evaluate("document.getElementById('worldText').hidden"),false);assert(await evaluate("document.getElementById('styleName').getBoundingClientRect().height>0&&document.getElementById('worldDesc').getBoundingClientRect().height>0"));await click('#menuClose');
      for(const style of ['primary','college']){await change('age','value',style);for(const [world,name]of [['aquarium','Aquarium'],['city','Städtebau'],['space','Weltraum'],['fantasy','Fantasy'],['nature','Natur'],['neutral','Neutral'],['lava','Lavalampe']]){await click('[data-world='+world+']');assert.equal(await label('worldTitle'),name);assert.equal(await evaluate("document.getElementById('worldTitle').hidden"),false);}}
      await click('[data-world=city]');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await sleep(200);await step(.2);await shot('world-name-mobile');assert((await evaluate('document.documentElement.scrollWidth'))<=390);
      await click('#saveView');await send('Page.reload');await sleep(800);assert.equal(await evaluate("document.getElementById('showWorldName').checked"),true);assert.equal(await evaluate("document.getElementById('worldTitle').hidden"),false);
      await click('#shareView');const shared=await value('shareLink');const snapshot=await evaluate('classroomView.snapshot()');const file=path.join(__dirname,'world-name-test.html');fs.writeFileSync(file,await evaluate('classroomView.exportHtml()'));await send('Page.navigate',{url:pathToFileURL(file).href});await sleep(700);assert.equal(await evaluate("document.getElementById('worldTitle').hidden"),false);assert.equal(await evaluate('classroomView.snapshot().controls.showWorldName'),true);
      await send('Page.navigate',{url:shared});await sleep(700);assert.equal(await evaluate('classroomView.snapshot().controls.showWorldName'),true);await click('#menuToggle');await evaluate("document.getElementById('details-modules').open=true");await click('#showWorldName');assert.equal(await evaluate("document.getElementById('worldTitle').hidden"),true);assert.equal(await evaluate('classroomView.snapshot().controls.showWorldName'),false);assert.equal(await evaluate("document.getElementById('worldText').hidden"),true);assert.equal(await evaluate("document.getElementById('styleName').getBoundingClientRect().height"),0);assert.equal(await evaluate("document.getElementById('worldDesc').getBoundingClientRect().height"),0);
      const legacy=structuredClone(snapshot);delete legacy.controls.showWorldName;await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:url+'#ansicht='+encodeURIComponent(JSON.stringify(legacy))});await sleep(700);assert.equal(await evaluate("document.getElementById('worldTitle').hidden"),true);assert.equal(await evaluate("document.querySelectorAll('[data-board]').length"),5);assert.deepEqual(errors,[]);console.log('0.6.3: optional world name, both styles/all worlds, local save, HTML/link, old views and mobile verified.');return;
    }
    if(process.env.SPACE_MODULES_ONLY) {
      const rect=selector=>evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}})()`);
      async function restore(items,locked={}){await evaluate('moduleLayout.restore('+JSON.stringify({version:2,items,visible:{mainScreen:false,whiteboard:false,microphone:true,task:true,countdown:true},locked})+')');await sleep(100);}
      const item=(x,y,width,height,z=25)=>({x,y,width,height,z});
      const nativeBoxes=await evaluate("[...document.querySelectorAll('[data-board]')].filter(e=>!e.hidden).map(e=>{const r=e.getBoundingClientRect();return {id:e.dataset.board,x:r.x,y:r.y,width:r.width,height:r.height}})");const nativeGrip=await rect('#taskModule .move-grip');await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:nativeGrip.x+12,y:nativeGrip.y+12});await send('Input.dispatchMouseEvent',{type:'mousePressed',x:nativeGrip.x+12,y:nativeGrip.y+12,button:'left',clickCount:1});for(const before of nativeBoxes){const after=await rect('[data-board='+before.id+']');for(const key of ['x','y','width','height'])assert(Math.abs(before[key]-after[key])<1,'Native box moved at pointerdown: '+before.id+' '+key);}await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:nativeGrip.x+12,y:nativeGrip.y+12,button:'left',clickCount:1});await click('#layoutUndo');

      async function drag(id,x,y,release=true){const r=await rect('[data-board='+id+'] .move-grip');const b=await rect('[data-board='+id+']');const start={x:r.x+12,y:r.y+12},end={x:x+(start.x-b.x),y:y+(start.y-b.y)};await send('Input.dispatchMouseEvent',{type:'mouseMoved',...start});await send('Input.dispatchMouseEvent',{type:'mousePressed',...start,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseMoved',...end,button:'left',buttons:1});if(release)await send('Input.dispatchMouseEvent',{type:'mouseReleased',...end,button:'left',clickCount:1});return end;}
      const noOverlap=async()=>{const boxes=await evaluate("[...document.querySelectorAll('[data-board]')].filter(e=>!e.hidden&&e.getBoundingClientRect().width).map(e=>{const r=e.getBoundingClientRect();return {id:e.dataset.board,left:r.left,right:r.right,top:r.top,bottom:r.bottom}})");for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];assert(a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1,JSON.stringify([a,b]));}};
      await restore({task:item(.05,170,.24,180),countdown:item(.05,362,.24,280),microphone:item(.65,180,.25,250)});
      assert.equal(await evaluate("document.querySelector('[data-board=task]').dataset.connection"),'loose');
      const root=await rect('main');const a=await rect('#taskModule'),b=await rect('#countdownModule');const end=await drag('microphone',a.x,(a.bottom+b.y)/2-125,false);
      await noOverlap();let afterA=await rect('#taskModule'),afterB=await rect('#countdownModule');assert(afterA.y<a.y);assert(afterB.y>b.y);await shot('modules-insertion-preview');await send('Input.dispatchMouseEvent',{type:'mouseReleased',...end,button:'left',clickCount:1});
      assert.equal(await evaluate('moduleLayout.snapshot().items.microphone.dock.target'),'task');assert.equal(await evaluate('moduleLayout.snapshot().items.countdown.dock.target'),'microphone');
      assert.equal(await evaluate("getComputedStyle(document.querySelector('[data-board=countdown]')).borderColor"),await evaluate("getComputedStyle(document.querySelector('[data-board=microphone]')).borderColor"));assert.equal(await evaluate("document.querySelector('[data-board=task]').dataset.connection"),'connected');await noOverlap();
      const saved=await evaluate('moduleLayout.snapshot()');await click('#layoutUndo');assert.equal(await evaluate("document.querySelector('[data-board=task]').dataset.connection"),'loose');
      // A horizontal row opens space on both sides too.
      await restore({task:item(.08,200,.22,280),countdown:item(.31,200,.22,280),microphone:item(.70,200,.22,280)});const hA=await rect('#taskModule'),hB=await rect('#countdownModule');await drag('microphone',(hA.right+hB.x)/2-hA.width/2,hA.y);await noOverlap();assert((await rect('#taskModule')).x<hA.x);assert((await rect('#countdownModule')).x>hB.x);
      // A fixed neighbour is never moved, even if the insertion must go further down.
      await restore({task:item(.05,170,.24,180),countdown:item(.05,362,.24,280),microphone:item(.65,180,.25,250)},{task:true});const locked=await rect('#taskModule'),lb=await rect('#countdownModule');await drag('microphone',locked.x,(locked.bottom+lb.y)/2-125);assert.deepEqual(await rect('#taskModule'),locked);await noOverlap();
      // Moving away releases the magnetic chain; cancellation restores all displaced neighbours.
      await evaluate('moduleLayout.restore('+JSON.stringify(saved)+')');const before=await evaluate('moduleLayout.snapshot()');await evaluate("document.querySelector('[data-board=microphone] .move-grip').setPointerCapture=()=>{}");const grip=await rect('[data-board=microphone] .move-grip');await evaluate(`(()=>{const h=document.querySelector('[data-board=microphone] .move-grip');h.dispatchEvent(new PointerEvent('pointerdown',{button:0,pointerId:77,clientX:${grip.x+12},clientY:${grip.y+12}}));h.dispatchEvent(new PointerEvent('pointermove',{pointerId:77,clientX:900,clientY:300}));h.dispatchEvent(new PointerEvent('pointercancel',{pointerId:77}));})()`);assert.deepEqual(await evaluate('moduleLayout.snapshot()'),before);await evaluate("delete document.querySelector('[data-board=microphone] .move-grip').setPointerCapture");
      const m=await rect('[data-board=microphone]');await drag('microphone',root.x+root.width*.65,m.y);assert.equal(await evaluate('moduleLayout.snapshot().items.microphone.dock'),undefined);assert.equal(await evaluate("document.querySelector('[data-board=task]').dataset.connection"),'loose');await noOverlap();
      // Resizing a small module also makes its neighbour move out of the way.
      await restore({task:item(.05,170,.24,180),countdown:item(.05,362,.24,280),microphone:item(.65,180,.25,250)});const sizeGrip=await rect('#taskModule .module-size'),oldCountdown=await rect('#countdownModule');const resizeStart={x:sizeGrip.x+12,y:sizeGrip.y+12};await send('Input.dispatchMouseEvent',{type:'mousePressed',...resizeStart,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:resizeStart.x,y:resizeStart.y+100,button:'left',buttons:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:resizeStart.x,y:resizeStart.y+100,button:'left',clickCount:1});await noOverlap();assert((await rect('#countdownModule')).y>oldCountdown.y);
      // Independent connected groups get distinct colours, without visible status labels.
      await evaluate('moduleLayout.restore('+JSON.stringify({version:2,visible:{mainScreen:true,whiteboard:true,microphone:true,task:true,countdown:true},items:{mainScreen:item(.01,140,.45,650,1),whiteboard:item(.52,140,.45,900,2),task:{...item(.02,200,.22,180),parent:{target:'mainScreen',x:.03,y:.1}},countdown:{...item(.54,400,.22,280),parent:{target:'whiteboard',x:.04,y:.3}},microphone:item(.02,1100,.22,250)}})+')');assert.notEqual(await evaluate("getComputedStyle(document.querySelector('[data-board=task]')).borderColor"),await evaluate("getComputedStyle(document.querySelector('[data-board=countdown]')).borderColor"));assert.equal(await evaluate("document.querySelectorAll('.module-connection').length"),0);
      // Only a large surface accepts an intentional foreground child, including the Tafel.
      await evaluate('moduleLayout.restore('+JSON.stringify({version:2,visible:{mainScreen:false,whiteboard:true,microphone:false,task:true,countdown:false},items:{whiteboard:item(.01,140,.67,1100,2),task:item(.72,160,.24,180)}})+')');await evaluate('window.scrollTo(0,0)');const surface=await rect('#whiteboardSurface');await drag('task',surface.x+20,surface.y+20);assert.equal(await evaluate('moduleLayout.snapshot().items.task.parent.target'),'whiteboard');assert.equal(await evaluate("getComputedStyle(document.querySelector('[data-board=task]')).borderColor"),await evaluate("getComputedStyle(document.querySelector('[data-board=whiteboard]')).borderColor"));assert(Number(await evaluate("document.getElementById('taskModule').style.zIndex"))>Number(await evaluate("document.getElementById('whiteboardModule').style.zIndex")));
      const child=await rect('#taskModule');await evaluate("document.querySelector('[data-board=whiteboard] .move-grip').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}))");assert(Math.abs((await rect('#taskModule')).y-child.y-10)<1);
      const snapshot=await evaluate('classroomView.snapshot()');const html=await evaluate('classroomView.exportHtml()');assert.equal(await evaluate("new DOMParser().parseFromString(classroomView.exportHtml(),'text/html').querySelectorAll('.module-connection').length"),0);const file=path.join(__dirname,'spacing-test.html');fs.writeFileSync(file,html);await send('Page.navigate',{url:pathToFileURL(file).href});await sleep(700);assert.deepEqual(await evaluate('moduleLayout.snapshot()'),snapshot.moduleLayout);assert.equal(await evaluate("document.querySelectorAll('.module-connection').length"),0);
      await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await sleep(200);await evaluate('window.scrollTo(0,0)');await restore({task:item(.05,240,.85,180),countdown:item(.05,432,.85,280),microphone:item(.05,750,.85,250)});const mobileA=await rect('#taskModule'),mobileB=await rect('#countdownModule');await drag('microphone',mobileA.x,(mobileA.bottom+mobileB.y)/2-125);await noOverlap();assert((await evaluate('document.documentElement.scrollWidth'))<=390);await shot('modules-spacing-mobile');await evaluate('moduleLayout.autoArrange()');await noOverlap();assert.deepEqual(errors,[]);console.log('0.6.2: live vertical/horizontal insertion, shared connection borders, no overlaps, fixed neighbour, cancellation/undo, Tafel embedding, export and mobile verified.');return;
    }
    if(process.env.DROP_CROP_ONLY) {
      await click('#swapFocus');await evaluate("document.getElementById('whiteboardCanvas').scrollIntoView({block:'center'})");
      const rect=selector=>evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()`);
      const photo=await evaluate("(()=>{const c=document.createElement('canvas');c.width=400;c.height=200;const g=c.getContext('2d');g.fillStyle='red';g.fillRect(0,0,200,200);g.fillStyle='blue';g.fillRect(200,0,200,200);return c.toDataURL('image/png').split(',')[1]})()");
      const photoPath=path.join(profile,'colors.png');fs.writeFileSync(photoPath,Buffer.from(photo,'base64'));
      async function drop(file){const r=await rect('#whiteboardCanvas');for(const type of ['dragEnter','dragOver','drop'])await send('Input.dispatchDragEvent',{type,x:r.x+r.width*.5,y:r.y+r.height*.5,data:{items:[],files:[file],dragOperationsMask:1}});}
      await drop(photoPath);for(let i=0;i<30&&!(await evaluate('whiteboard.snapshot().objects.length'));i++)await sleep(100);
      assert.equal(await evaluate('whiteboard.snapshot().objects.length'),1);const original=await evaluate('whiteboard.snapshot().objects[0]');
      const handle=await rect('[data-image-corner=se]');const x=handle.x+handle.width/2,y=handle.y+handle.height/2;
      await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:x+35,y:y+20,button:'left',buttons:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:x+35,y:y+20,button:'left',clickCount:1});
      const resized=await evaluate('whiteboard.snapshot().objects[0]');assert(resized.width>original.width);assert(Math.abs(resized.width/resized.height-2)<.001);
      await click('#whiteboardCrop');await sleep(150);assert.equal(await evaluate("document.getElementById('cropDialog').open"),true);
      const crop=await rect('#cropPreview');await send('Input.dispatchMouseEvent',{type:'mousePressed',x:crop.x+crop.width*.5,y:crop.y+2,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:crop.x+crop.width-2,y:crop.y+crop.height-2,button:'left',buttons:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:crop.x+crop.width-2,y:crop.y+crop.height-2,button:'left',clickCount:1});await shot('crop-dialog');await click('#cropApply');
      const cropped=await evaluate('whiteboard.snapshot().objects[0]');assert(cropped.crop.x>.49);assert(cropped.crop.width<.51);assert.equal(cropped.src,original.src);assert(cropped.width<resized.width*.52);
      const pixel=await evaluate("Array.from(document.querySelector('.whiteboard-object-layer').getContext('2d').getImageData(20,20,1,1).data)");assert(pixel[2]>180&&pixel[0]<80,JSON.stringify(pixel));
      const saved=await evaluate('whiteboard.snapshot()');await evaluate('whiteboard.restore('+JSON.stringify(saved)+')');assert.deepEqual(await evaluate('whiteboard.snapshot()'),saved);
      await change('whiteboardObjects','value','0');await click('#whiteboardCrop');await sleep(100);await click('#cropReset');await click('#cropCancel');assert.deepEqual(await evaluate('whiteboard.snapshot()'),saved);
      await click('#whiteboardCrop');await sleep(100);await click('#cropReset');await click('#cropApply');assert.equal(await evaluate('whiteboard.snapshot().objects[0].crop'),undefined);await click('#whiteboardUndo');assert.deepEqual(await evaluate('whiteboard.snapshot()'),saved);
      const streams=['q 1 0 0 rg 30 40 100 50 re f Q BT /F1 24 Tf 30 150 Td (PDF Seite 1) Tj ET','q 0 0 1 rg 30 40 100 50 re f Q BT /F1 24 Tf 30 150 Td (PDF Seite 2) Tj ET'];
      const pdfObjects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Resources << /Font << /F1 7 0 R >> >> /Contents 4 0 R >>','<< /Length '+streams[0].length+' >>\nstream\n'+streams[0]+'\nendstream','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Resources << /Font << /F1 7 0 R >> >> /Contents 6 0 R >>','<< /Length '+streams[1].length+' >>\nstream\n'+streams[1]+'\nendstream','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
      let pdf='%PDF-1.4\n',offsets=[0];for(let i=0;i<pdfObjects.length;i++){offsets.push(Buffer.byteLength(pdf));pdf+=(i+1)+' 0 obj\n'+pdfObjects[i]+'\nendobj\n';}const xref=Buffer.byteLength(pdf);pdf+='xref\n0 8\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF';
      const pdfPath=path.join(profile,'board.pdf');fs.writeFileSync(pdfPath,pdf);

      await drop(pdfPath);for(let i=0;i<80&&(await evaluate("document.getElementById('pdfInsert').disabled"));i++)await sleep(100);assert.equal(await evaluate("document.getElementById('pdfInsert').disabled"),false,await label('pdfStatus'));await click('#pdfInsert');await click('#pdfClose');assert.equal(await evaluate('whiteboard.snapshot().objects.length'),2);
      await click('#whiteboardCrop');await sleep(100);await change('cropLeft','value','25');await change('cropWidth','value','50');await click('#cropApply');assert.equal(await evaluate('whiteboard.snapshot().objects[1].crop.width'),.5);
      const exported=await evaluate('classroomView.exportHtml()');const expected=await evaluate('whiteboard.snapshot()');const file=path.join(__dirname,'drop-crop-test.html');fs.writeFileSync(file,exported);await send('Page.navigate',{url:pathToFileURL(file).href});await sleep(900);assert.deepEqual(await evaluate('whiteboard.snapshot()'),expected);assert.equal(await evaluate("document.getElementById('cropDialog').open"),false);
      await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await sleep(200);assert((await evaluate('document.documentElement.scrollWidth'))<=390);await shot('drop-crop-mobile');assert.deepEqual(errors,[]);console.log('0.6.1: native image/PDF drops, proportional mouse resize, visual crop, pixel output, cancel/reset/undo and standalone restore verified.');return;
    }
    if(process.env.BOARD_PLUS_ONLY) {
      await click('#demo');await click('#play');await click('#countdownStart');await step(1);
      const oldTime=await label('timeLeft');
      await click('#swapFocus');assert.equal(await evaluate("document.getElementById('swapFocus').title"),'Spielwelt im Mittelpunkt');assert.equal(await evaluate("document.getElementById('whiteboardModule').hidden"),false);
      assert.equal(await label('play'),'Pause');assert.equal(await label('countdownStart'),'Countdown pausieren');assert.equal(await label('timeLeft'),oldTime);
      const rect=selector=>evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()`);
      assert((await rect('#whiteboardModule')).y<(await rect('[data-board=mainScreen]')).y);
      await click('#workModeBadge');assert.equal(await label('workModeLabel'),'Gruppenarbeit');await click('#workModeBadge');assert.equal(await label('workModeLabel'),'Plenum');await click('#workModeBadge');assert.equal(await label('workModeLabel'),'Stillarbeit');await click('#workModeBadge');assert.equal(await label('workModeLabel'),'Partnerarbeit');
      await click('#whiteboardAddText');await evaluate("document.querySelector('.whiteboard-text-field').value='Tafel mit Ebenen';document.querySelector('.whiteboard-text-field').dispatchEvent(new Event('input'))");
      await evaluate("document.getElementById('whiteboardEdit').open=true");
      await click('#whiteboardBold');await click('#whiteboardItalic');await click('#whiteboardUnderline');await change('whiteboardTextFont','value','Georgia');await change('whiteboardTextAlign','value','center');await change('whiteboardFontSize','value','40');await click('[aria-label="Farbe Rot"]');
      let text=await evaluate('whiteboard.snapshot().objects[0]');assert.equal(text.bold,true);assert.equal(text.italic,true);assert.equal(text.underline,true);assert.equal(text.align,'center');assert.equal(text.fontFamily,'Georgia');assert.equal(text.color,'#d84d65');
      const width=text.width;await click('#whiteboardGrow');assert((await evaluate('whiteboard.snapshot().objects[0].width'))>width);
      await evaluate("document.getElementById('whiteboardCanvas').scrollIntoView({block:'center'})");
      await change('whiteboardTool','value','marker');
      const board=await rect('#whiteboardCanvas');
      await send('Input.dispatchMouseEvent',{type:'mousePressed',x:board.x+board.width*.5,y:board.y+board.height*.6,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:board.x+board.width*.7,y:board.y+board.height*.65,button:'left',buttons:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:board.x+board.width*.7,y:board.y+board.height*.65,button:'left',clickCount:1});
      assert.equal(await evaluate("whiteboard.snapshot().objects.find(o=>o.type==='stroke').brush"),'marker');
      await change('whiteboardObjects','value','1');await change('whiteboardWidth','value','12');assert.equal(await evaluate('whiteboard.snapshot().objects[1].width'),12);await click('#whiteboardGrow');
      await change('whiteboardTool','value','chalk');
      const point=async(type,x,y)=>evaluate(`document.getElementById('whiteboardCanvas').dispatchEvent(new PointerEvent('${type}',{clientX:${board.x}+${board.width}*${x},clientY:${board.y}+${board.height}*${y},button:0,pointerId:9,bubbles:true}))`);
      await evaluate("document.getElementById('whiteboardCanvas').setPointerCapture=()=>{}");await point('pointerdown',.5,.8);await point('pointermove',.7,.8);await point('pointerup',.7,.8);
      assert.equal(await evaluate('whiteboard.snapshot().objects[2].brush'),'chalk');
      // Insert a two-page PDF with valid byte offsets.
      const streams=['q 1 0 0 rg 30 40 100 50 re f Q BT /F1 24 Tf 30 150 Td (PDF Seite 1) Tj ET','q 0 0 1 rg 30 40 100 50 re f Q BT /F1 24 Tf 30 150 Td (PDF Seite 2) Tj ET'];
      const pdfObjects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Resources << /Font << /F1 7 0 R >> >> /Contents 4 0 R >>','<< /Length '+streams[0].length+' >>\nstream\n'+streams[0]+'\nendstream','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Resources << /Font << /F1 7 0 R >> >> /Contents 6 0 R >>','<< /Length '+streams[1].length+' >>\nstream\n'+streams[1]+'\nendstream','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
      let pdf='%PDF-1.4\n',offsets=[0];for(let i=0;i<pdfObjects.length;i++){offsets.push(Buffer.byteLength(pdf));pdf+=(i+1)+' 0 obj\n'+pdfObjects[i]+'\nendobj\n';}const xref=Buffer.byteLength(pdf);pdf+='xref\n0 8\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF';
      const pdfPath=path.join(profile,'board.pdf');fs.writeFileSync(pdfPath,pdf);
      const doc=await send('DOM.getDocument'),input=await send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'#whiteboardPdf'});await send('DOM.setFileInputFiles',{nodeId:input.nodeId,files:[pdfPath]});
      for(let i=0;i<60&&(await evaluate("document.getElementById('pdfInsert').disabled"));i++)await sleep(150);
      assert.equal(await evaluate("document.getElementById('pdfInsert').disabled"),false,await label('pdfStatus'));
      assert.equal(await label('pdfPageCount'),'von 2');assert((await evaluate("document.getElementById('pdfPreview').getContext('2d').getImageData(100,260,1,1).data[0]"))>200);
      await click('#pdfInsert');await change('pdfPage','value','2');for(let i=0;i<30&&(await evaluate("document.getElementById('pdfInsert').disabled"));i++)await sleep(100);await click('#pdfInsert');await click('#pdfClose');
      assert.equal(await evaluate("whiteboard.snapshot().objects.filter(o=>o.sourceName).length"),2);
      const badPdfPath=path.join(profile,'broken.pdf');fs.writeFileSync(badPdfPath,'Not a PDF');const badDoc=await send('DOM.getDocument'),badInput=await send('DOM.querySelector',{nodeId:badDoc.root.nodeId,selector:'#whiteboardPdf'});await send('DOM.setFileInputFiles',{nodeId:badInput.nodeId,files:[badPdfPath]});
      for(let i=0;i<30&&!(await label('pdfStatus')).includes('nicht geöffnet');i++)await sleep(100);assert.match(await label('pdfStatus'),/nicht geöffnet/);assert.equal(await evaluate('whiteboard.snapshot().objects.length'),5);await click('#pdfClose');
      await change('whiteboardObjects','value','4');await click('#whiteboardBack');assert.match(await evaluate('whiteboard.snapshot().objects[0].sourceName'),/Seite 2/);await click('#whiteboardFront');assert.match(await evaluate('whiteboard.snapshot().objects.at(-1).sourceName'),/Seite 2/);
      await change('whiteboardObjects','value','0');await click('#whiteboardFront');assert.equal(await evaluate('whiteboard.snapshot().objects.at(-1).type'),'text');assert.equal(await evaluate("Number(document.querySelector('.whiteboard-text-box').style.zIndex)"),10);
      const snapshot=await evaluate('classroomView.snapshot()');await click('#saveView');fs.writeFileSync(path.join(__dirname,'board-plus-test.html'),await evaluate('classroomView.exportHtml()'));
      await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'board-plus-test.html')).href});await sleep(900);assert.deepEqual(await evaluate('whiteboard.snapshot()'),snapshot.whiteboard);assert.equal(await evaluate("document.getElementById('swapFocus').title"),'Spielwelt im Mittelpunkt');
      await send('Network.enable');await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
      const localDoc=await send('DOM.getDocument'),localInput=await send('DOM.querySelector',{nodeId:localDoc.root.nodeId,selector:'#whiteboardPdf'});await send('DOM.setFileInputFiles',{nodeId:localInput.nodeId,files:[pdfPath]});
      for(let i=0;i<60&&(await evaluate("document.getElementById('pdfInsert').disabled"));i++)await sleep(100);
      assert.equal(await evaluate("document.getElementById('pdfInsert').disabled"),false,'PDF import from exported standalone HTML must work offline');await click('#pdfClose');
      await send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
      await evaluate('window.scrollTo(0,document.body.scrollHeight)');const swap=await rect('#swapFocus');assert(swap.y>=0&&swap.y<250);
      await send('Input.dispatchMouseEvent',{type:'mousePressed',x:swap.x+swap.width/2,y:swap.y+swap.height/2,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:swap.x+swap.width/2,y:swap.y+swap.height/2,button:'left',clickCount:1});
      assert.equal(await evaluate('window.scrollY'),0);assert.equal(await evaluate("document.getElementById('swapFocus').title"),'Tafel im Mittelpunkt');assert((await rect('[data-board=mainScreen]')).y<(await rect('#whiteboardModule')).y);
      await click('#swapFocus');await evaluate('window.scrollTo(0,0)');await shot('board-plus');
      await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await sleep(250);await click('#swapFocus');await click('#swapFocus');
      assert((await evaluate('document.documentElement.scrollWidth'))<=390);assert.equal(await evaluate('window.scrollY'),0);await shot('board-plus-mobile');
      assert.deepEqual(errors,[]);console.log('0.5.3: Fokuswechsel ohne Zeitpause, klickbare Arbeitsformen, Textformatierung, Pinsel, Objektgröße/Ebenen, lokales mehrseitiges PDF und HTML-Restore geprüft.');return;
    }
    if(process.env.TIME_TASK_ONLY) {
      await evaluate("window.testClock=Date.now();Date.now=()=>testClock");
      assert.equal(await label('workModeLabel'),'Partnerarbeit');
      await change('work','value','group');assert.equal(await label('workModeLabel'),'Gruppenarbeit');
      await change('showWorkMode','checked',false);assert(await evaluate("document.getElementById('workModeBadge').hidden"));
      await change('showWorkMode','checked',true);await change('showFollowUp','checked',true);
      await evaluate("document.getElementById('taskFollowUp').open=true;document.getElementById('followUpTask').value='Kontrolliere deine Ergebnisse.';document.getElementById('followUpTask').dispatchEvent(new Event('input'))");
      await click('#countdownStart');await evaluate('testClock+=30000;classroomView.snapshot()');
      assert.equal(await label('countdownDisplay'),'04:30');
      await click('#countdownPlus');assert.equal(await label('countdownDisplay'),'05:30');assert.equal(await label('countdownStart'),'Countdown pausieren');
      assert.equal(await evaluate("document.getElementById('countdownProgress').max"),360);assert.equal(await evaluate("document.getElementById('countdownProgress').value"),330);
      await click('[data-countdown-preset="2"]');assert.equal(await label('countdownDisplay'),'05:30');
      await click('#countdownMinus');assert.equal(await label('countdownDisplay'),'04:30');
      await click('#countdownStart');await evaluate('testClock+=10000;classroomView.snapshot()');assert.equal(await label('countdownDisplay'),'04:30');
      for(const minutes of [2,5,10,15]){await click('[data-countdown-preset="'+minutes+'"]');assert.equal(await label('countdownDisplay'),String(minutes).padStart(2,'0')+':00');assert.equal(await evaluate("document.getElementById('countdownProgress').value/document.getElementById('countdownProgress').max"),1);}
      await evaluate("window.alarmStarts=0;const oldOscillator=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){const node=oldOscillator.call(this),start=node.start.bind(node);node.start=(...args)=>{alarmStarts++;return start(...args)};return node}");
      await change('countdownMinutes','value','1');await click('#countdownStart');await sleep(100);await evaluate('testClock+=30000;classroomView.snapshot()');await click('#countdownMinus');await sleep(120);
      assert.equal(await label('countdownDisplay'),'00:00');assert.equal(await evaluate('alarmStarts'),3);await evaluate('classroomView.snapshot()');assert.equal(await evaluate('alarmStarts'),3);
      await click('#countdownPlus');assert.equal(await label('countdownDisplay'),'01:00');assert.equal(await label('countdownStart'),'Countdown starten');
      assert.equal(await evaluate("document.getElementById('countdownProgress').value/document.getElementById('countdownProgress').max"),1);
      await change('countdownMinutes','value','180');await click('#countdownPlus');assert.equal(await label('countdownDisplay'),'180:00');
      await click('[data-countdown-preset="5"]');await change('showCountdownProgress','checked',false);assert(await evaluate("document.getElementById('countdownProgress').hidden"));
      await evaluate("document.getElementById('viewName').value='Arbeitsphase'");await click('#saveView');const id=await value('savedViews');const saved=await evaluate('classroomView.snapshot()');
      await change('showFollowUp','checked',false);await change('work','value','silent');await change('showCountdownProgress','checked',true);await click('[data-countdown-preset="2"]');
      await change('savedViews','value',id);await click('#loadView');
      assert.equal(await value('followUpTask'),'Kontrolliere deine Ergebnisse.');assert.equal(await label('workModeLabel'),'Gruppenarbeit');assert.equal(await label('countdownDisplay'),'05:00');assert(await evaluate("document.getElementById('countdownProgress').hidden"));assert.equal(await evaluate("document.getElementById('taskFollowUp').hidden"),false);
      await change('showCountdownProgress','checked',true);await click('#shareView');const shared=await value('shareLink');
      fs.writeFileSync(path.join(__dirname,'time-task-test.html'),await evaluate('classroomView.exportHtml()'));
      await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'time-task-test.html')).href});await sleep(500);assert.equal(await value('followUpTask'),'Kontrolliere deine Ergebnisse.');assert.equal(await label('workModeLabel'),'Gruppenarbeit');assert.equal(await evaluate('classroomView.snapshot().countdownTotal'),300);
      await send('Page.navigate',{url:shared});await sleep(500);assert.equal(await value('followUpTask'),'Kontrolliere deine Ergebnisse.');
      await click('#autoArrange');await step(.1);await shot('v052-desktop');
      await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await sleep(250);
      const mobileBoxes=await evaluate("[...document.querySelectorAll('#moduleLayer > [data-board]')].filter(e=>!e.hidden).map(e=>{const r=e.getBoundingClientRect();return {id:e.dataset.board,x:r.x,y:r.y,right:r.right,bottom:r.bottom}})");
      for(let i=0;i<mobileBoxes.length;i++)for(let j=i+1;j<mobileBoxes.length;j++){const a=mobileBoxes[i],b=mobileBoxes[j];assert(a.right<=b.x+1||b.right<=a.x+1||a.bottom<=b.y+1||b.bottom<=a.y+1,'Mobile automatic layout overlap');}
      await evaluate("document.getElementById('taskModule').scrollIntoView({block:'start'})");await shot('v052-mobile');
      assert((await evaluate('document.documentElement.scrollWidth'))<=390);
      const legacy=structuredClone(saved);delete legacy.followUpTask;delete legacy.countdownTotal;for(const key of ['showWorkMode','showFollowUp','showCountdownProgress'])delete legacy.controls[key];
      await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:url+'#ansicht='+encodeURIComponent(JSON.stringify(legacy))});await sleep(500);
      assert.equal(await value('followUpTask'),'');assert.equal(await evaluate("document.getElementById('taskFollowUp').hidden"),false);assert.equal(await evaluate("document.getElementById('workModeBadge').hidden"),false);assert.equal(await evaluate("document.getElementById('countdownProgress').hidden"),false);
      assert.deepEqual(errors,[]);console.log('0.5.2: Zeitkorrekturen ohne Pause/Reset, Vorgaben, Zeitbalken, Ablaufalarm, Arbeitsform, Zusatzauftrag, Bibliothek/HTML/Link, alte Ansichten und Mobilansicht geprüft.');return;
    }
    if(process.env.LIBRARY_ONLY) {
      await click('[data-module-choice=whiteboard]');await click('#whiteboardAddText');
      await evaluate("document.querySelector('.whiteboard-text-field').value='Tafel A';document.querySelector('.whiteboard-text-field').dispatchEvent(new Event('input'));document.getElementById('taskText').value='Aufgabe A';document.getElementById('viewName').value='Mathematik'");
      await evaluate("{const c=document.createElement('canvas');c.width=20;c.height=10;c.getContext('2d').fillRect(0,0,20,10);const saved=whiteboard.snapshot();saved.objects.push({type:'image',src:c.toDataURL(),x:400,y:200,width:200,height:100,opacity:.6});whiteboard.restore(saved);}");
      await click('#autoArrange');await click('#saveView');
      const first=await evaluate("document.getElementById('savedViews').value"),snapA=await evaluate('classroomView.snapshot()');
      await evaluate("document.getElementById('taskText').value='Aufgabe B';document.querySelector('.whiteboard-text-field').value='Tafel B';document.querySelector('.whiteboard-text-field').dispatchEvent(new Event('input'));document.getElementById('viewName').value='Deutsch'");
      await change('countdownMinutes','value','2');await click('[data-world=space]');await click('#saveView');
      const second=await value('savedViews');assert.notEqual(first,second);
      assert.equal(await evaluate("document.getElementById('savedViews').options.length"),3);
      await change('savedViews','value',first);await click('#countdownStart');await click('#loadView');
      assert.equal(await value('taskText'),'Aufgabe A');assert.equal(await evaluate("whiteboard.snapshot().objects[0].text"),'Tafel A');assert.equal(await label('countdownDisplay'),'05:00');
      assert.deepEqual(await evaluate('whiteboard.snapshot()'),snapA.whiteboard);
      assert.equal(await evaluate('klassenampel.snapshot().world'),'aquarium');assert.deepEqual(await evaluate('moduleLayout.snapshot()'),snapA.moduleLayout);
      await click('#undoLoadView');assert.equal(await value('taskText'),'Aufgabe B');assert.equal(await evaluate('klassenampel.snapshot().world'),'space');
      await click('#loadView');await evaluate("document.getElementById('viewName').value='Mathematik neu'");await click('#renameView');
      assert.equal(await evaluate("document.getElementById('savedViews').selectedOptions[0].textContent"),'Mathematik neu');
      await evaluate("document.getElementById('taskText').value='Aufgabe A ersetzt'");await click('#replaceView');
      await change('savedViews','value',second);await click('#loadView');assert.equal(await value('taskText'),'Aufgabe B');
      await change('savedViews','value',first);await click('#loadView');assert.equal(await value('taskText'),'Aufgabe A ersetzt');
      // A failed write must not remove existing entries or report success.
      await evaluate("window.originalStorageSet=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='klassenampel-view-library')throw new DOMException('Full','QuotaExceededError');return originalStorageSet.call(this,key,value)}");
      await click('#saveView');assert.match(await label('viewStatus'),/voll oder gesperrt/);assert.equal(await evaluate("document.getElementById('savedViews').options.length"),3);
      await evaluate("Storage.prototype.setItem=originalStorageSet");
      const html=await evaluate('classroomView.exportHtml()');assert(!html.includes('<option value="'+second+'"'));
      fs.writeFileSync(path.join(__dirname,'library-test.html'),html);
      await send('Page.reload');await sleep(600);assert.equal(await evaluate("document.getElementById('savedViews').options.length"),3);
      await change('savedViews','value',second);await click('#deleteView');assert.equal(await value('taskText'),'Aufgabe A ersetzt');assert.equal(await evaluate("document.getElementById('savedViews').options.length"),2);
      await click('#menuToggle');await evaluate("document.getElementById('details-sharing').open=true");await shot('saved-library');
      await evaluate("localStorage.removeItem('klassenampel-view-library')");await send('Page.reload');await sleep(600);
      assert.equal(await evaluate("document.getElementById('savedViews').options[1].textContent"),'Bisher gespeicherte Ansicht');
      assert.deepEqual(errors,[]);console.log('Bibliothek: mehrere Ansichten, direktes Öffnen mit Tafel/Layout/Timer, Rückgängig, Umbenennen/Ersetzen/Löschen, Speicherfehler, Neustart und Altdatenübernahme geprüft.');return;
    }
    if(process.env.VERSION5_ONLY) {
      assert.equal(await evaluate("document.title"),'KlassenAmpel 0.11.0');
      assert.equal(await evaluate("document.querySelectorAll('[data-board]').length"),5);
      assert(await evaluate("document.querySelector('[data-board=mainScreen]').contains(document.getElementById('roundSettings'))"));
      assert(await evaluate("document.querySelector('[data-board=mainScreen]').contains(document.querySelector('.discovery'))"));
      assert(await evaluate("document.getElementById('workspaceMenu').hidden"));
      await step(.2);await shot('v05-desktop');
      await click('#menuToggle');await click('[data-module-choice=whiteboard]');
      assert.equal(await evaluate("document.getElementById('workspaceMenu').hidden"),false);
      assert.equal(await evaluate("document.getElementById('whiteboardModule').hidden"),false);
      await click('#autoArrange');await sleep(100);
      const arranged=await evaluate('moduleLayout.snapshot()');
      await evaluate("document.getElementById('details-fonts').open=true;document.getElementById('details-calibration').open=true");await sleep(150);
      assert.deepEqual(await evaluate('moduleLayout.snapshot().items'),arranged.items,'Menu settings never move the workspace');
      await shot('v05-menu');
      const boxes=await evaluate("[...document.querySelectorAll('#moduleLayer > [data-board]')].filter(e=>!e.hidden).map(e=>{const r=e.getBoundingClientRect();return {id:e.dataset.board,x:r.x,y:r.y,right:r.right,bottom:r.bottom}})");
      for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];assert(a.right<=b.x+1||b.right<=a.x+1||a.bottom<=b.y+1||b.bottom<=a.y+1,'Automatic group layout overlap');}
      await change('appearanceTarget','value','mainScreen');
      await evaluate("document.getElementById('moduleColor').value='#9673b6';document.getElementById('moduleColor').dispatchEvent(new Event('input'));document.getElementById('moduleOpacity').value=30;document.getElementById('moduleOpacity').dispatchEvent(new Event('input'));document.getElementById('moduleLocked').checked=true;document.getElementById('moduleLocked').dispatchEvent(new Event('change'))");
      const fixed=await evaluate('moduleLayout.snapshot().items.mainScreen');
      await evaluate("document.querySelector('[data-board=mainScreen] > .move-grip').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}))");
      assert.deepEqual(await evaluate('moduleLayout.snapshot().items.mainScreen'),fixed);
      await change('moduleLocked','checked',false);await click('#menuClose');
      // Move the task into the explicit game scene target using real mouse input.
      await evaluate("document.querySelector('[data-board=mainScreen]').scrollIntoView({block:'start'})");
      const rect=selector=>evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()`);
      const t=await rect('#taskModule'),w=await rect('.world');
      const start={x:t.x+14,y:t.y+14},end={x:w.x+40,y:w.y+80};
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',...start});await send('Input.dispatchMouseEvent',{type:'mousePressed',...start,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseMoved',...end,button:'left',buttons:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...end,button:'left',clickCount:1});
      assert.equal(await evaluate('moduleLayout.snapshot().items.task.parent.target'),'mainScreen');
      const childBefore=await rect('#taskModule');
      await evaluate("document.querySelector('[data-board=mainScreen] > .move-grip').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',shiftKey:true,bubbles:true}))");
      const childAfter=await rect('#taskModule');assert(Math.abs(childAfter.y-childBefore.y-30)<1);
      await click('#whiteboardAddText');await evaluate("document.querySelector('.whiteboard-text-field').value='Version 0.5';document.querySelector('.whiteboard-text-field').dispatchEvent(new Event('input'))");
      const snap=await evaluate('classroomView.snapshot()');
      await click('#saveView');await click('#shareView');const shared=await value('shareLink');
      fs.writeFileSync(path.join(__dirname,'v05-test.html'),await evaluate('classroomView.exportHtml()'));
      await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'v05-test.html')).href});await sleep(600);
      assert.deepEqual(await evaluate('moduleLayout.snapshot()'),snap.moduleLayout);assert.deepEqual(await evaluate('whiteboard.snapshot()'),snap.whiteboard);
      assert.equal(await evaluate("document.querySelectorAll('.module-size').length"),5);
      await send('Page.navigate',{url:shared});await sleep(600);assert.deepEqual(await evaluate('moduleLayout.snapshot()'),snap.moduleLayout);
      // Old 18-part layouts only restore supported groups; settings remain in the menu.
      const legacy=structuredClone(snap);legacy.moduleLayout={version:1,items:{task:{x:.1,y:100,width:.25,height:180,z:22},fonts:{x:.5,y:100,width:.2,height:100,z:23}},appearance:{task:40}};
      await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:url+'#ansicht='+encodeURIComponent(JSON.stringify(legacy))});await sleep(600);
      assert.equal(await evaluate('moduleLayout.snapshot().version'),2);assert.equal(await evaluate('moduleLayout.snapshot().items.fonts'),undefined);assert.equal(await evaluate('moduleLayout.snapshot().appearance.task'),40);
      await click('#autoArrange');await click('#layoutUndo');assert.equal(await evaluate('moduleLayout.snapshot().automatic'),false);
      await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});await click('#autoArrange');await sleep(150);await step(.1);await shot('v05-mobile');
      assert((await evaluate('document.documentElement.scrollWidth'))<=390);
      await click('#menuToggle');await shot('v05-menu-mobile');await click('#menuClose');
      assert.deepEqual(errors,[]);console.log('0.5.0: five semantic modules, fixed settings menu, grouping, automatic layout, locking, colors, undo, 0.4 migration, HTML/link and mobile verified.');return;
    }
    if(process.env.TEXT_INPUT_ONLY) {
      await click('[data-module-choice=whiteboard]');
      await evaluate("document.getElementById('whiteboardAddText').scrollIntoView({block:'center'})");
      const button=await evaluate("(()=>{const r=document.getElementById('whiteboardAddText').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
      await send('Input.dispatchMouseEvent',{type:'mousePressed',...button,button:'left',clickCount:1});
      await send('Input.dispatchMouseEvent',{type:'mouseReleased',...button,button:'left',clickCount:1});
      await sleep(150);
      assert.equal(await evaluate("document.querySelectorAll('.whiteboard-text-field').length"),1);
      const field=await evaluate("(()=>{const r=document.querySelector('.whiteboard-text-field').getBoundingClientRect();return {x:r.x+35,y:r.y+40,width:r.width,height:r.height}})()");
      assert(field.width>100&&field.height>50);
      await send('Input.dispatchMouseEvent',{type:'mousePressed',x:field.x,y:field.y,button:'left',clickCount:1});
      await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:field.x,y:field.y,button:'left',clickCount:1});
      assert.equal(await evaluate("document.activeElement.className"),'whiteboard-text-field');
      await send('Input.insertText',{text:'Dies ist ein echter Tastaturtest.'});
      assert.equal(await evaluate("document.querySelector('.whiteboard-text-field').value"),'Dies ist ein echter Tastaturtest.');
      assert.equal(await evaluate('whiteboard.snapshot().objects[0].text'),'Dies ist ein echter Tastaturtest.');
      await shot('text-input-real');
      assert.deepEqual(errors,[]);
      console.log('Textfeld über echten Mausklick erzeugt, fokussiert und per Tastatureingabe beschrieben.');
      return;
    }
    if(process.env.DOCK_TEXT_ONLY) {
      const config=await evaluate('classroomView.snapshot()');
      config.moduleLayout={version:1,visible:{mainScreen:false},items:{
        // Test outer edges away from a background canvas; embedding is covered separately.
        task:{x:.04,y:160,width:.22,height:220,z:22},
        countdown:{x:.62,y:160,width:.22,height:220,z:21}
      }};
      await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:url+'#ansicht='+encodeURIComponent(JSON.stringify(config))});await sleep(800);
      const rect=selector=>evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right}})()`);
      const a=await rect('#taskModule'),b=await rect('#countdownModule'),grip=await rect('#taskModule .move-grip');
      const start={x:grip.x+12,y:grip.y+12},end={x:b.x-a.width-12+7+(start.x-a.x),y:b.y+6+(start.y-a.y)};
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',...start});
      await send('Input.dispatchMouseEvent',{type:'mousePressed',...start,button:'left',clickCount:1});
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',...end,button:'left',buttons:1});
      await send('Input.dispatchMouseEvent',{type:'mouseReleased',...end,button:'left',clickCount:1});
      assert.deepEqual(await evaluate('moduleLayout.snapshot().items.task.dock'),{target:'countdown',side:'left'});
      let first=await rect('#taskModule'),second=await rect('#countdownModule');
      assert(Math.abs(first.right+12-second.x)<1);assert(Math.abs(first.y-second.y)<1);
      await evaluate("document.querySelector('#countdownModule .move-grip').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))");
      first=await rect('#taskModule');second=await rect('#countdownModule');
      assert(Math.abs(first.right+12-second.x)<1);
      assert.equal(await evaluate("document.getElementById('whiteboardText')"),null);
      await click('#whiteboardAddText');
      await evaluate("{const field=document.querySelector('.whiteboard-text-field');field.value="+JSON.stringify('Direkt auf der Tafel\nZweite Zeile')+";field.dispatchEvent(new Event('input'));}");
      await evaluate("document.querySelector('.text-field-grip').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));document.querySelector('.text-field-size').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));");
      assert.equal(await evaluate('whiteboard.snapshot().objects[0].width'),330);
      const snapshot=await evaluate('classroomView.snapshot()');
      const html=await evaluate('classroomView.exportHtml()');
      assert(await evaluate("new DOMParser().parseFromString(classroomView.exportHtml(),'text/html').querySelectorAll('.whiteboard-text-field').length===0"));
      fs.writeFileSync(path.join(__dirname,'dock-text-test.html'),html);
      await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'dock-text-test.html')).href});await sleep(500);
      assert.equal(await evaluate('document.querySelectorAll(".whiteboard-text-field").length'),1);
      assert.equal(await evaluate("document.querySelector('.whiteboard-text-field').value"),'Direkt auf der Tafel\nZweite Zeile');
      assert.deepEqual(await evaluate('moduleLayout.snapshot().items.task.dock'),snapshot.moduleLayout.items.task.dock);
      first=await rect('#taskModule');second=await rect('#countdownModule');
      assert(Math.abs(first.right+12-second.x)<1);
      await evaluate("document.querySelector('#countdownModule .module-size').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',shiftKey:true,bubbles:true}))");
      assert.equal(await evaluate('Boolean(moduleLayout.snapshot().items.task.dock)'),true);
      await evaluate("document.querySelector('#countdownModule .module-size').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',shiftKey:true,bubbles:true}))");
      first=await rect('#taskModule');second=await rect('#countdownModule');
      assert(first.height<second.height); // Shared edges do not stretch unrelated content heights in 0.5.
      await evaluate("document.getElementById('whiteboardModule').scrollIntoView({block:'center'})");
      await shot('inline-text-fields');
      assert.deepEqual(errors,[]);
      console.log('Magnetisches Andocken außen, feste Nachbarbindung, automatische Größenanpassung, Textfelder auf der Tafel und Export-Wiederherstellung geprüft.');
      return;
    }
    if(process.env.MODULES_ONLY) {
      await click('[data-module-choice=whiteboard]');
      assert.equal(await evaluate("document.getElementById('boardToggle')"),null);
      assert.equal(await evaluate("document.querySelectorAll('[data-board]').length"),await evaluate("document.querySelectorAll('.module-size').length"));
      const rect=selector=>evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()`);
      const mic=await rect('[data-board=microphone] .move-grip');
      const world=await rect('.world');
      await send('Input.dispatchMouseEvent',{type:'mousePressed',x:mic.x+12,y:mic.y+12,button:'left',clickCount:1});
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:world.x+world.width*.4,y:world.y+world.height*.45,button:'left',buttons:1});
      await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:world.x+world.width*.4,y:world.y+world.height*.45,button:'left',clickCount:1});
      assert.equal(await evaluate("document.querySelector('[data-board=microphone]').parentElement.id"),'moduleLayer');
      assert(await evaluate("document.querySelector('[data-module-home=microphone]').hidden"));
      assert.equal(await evaluate("document.querySelector('[data-module-home=microphone]').getBoundingClientRect().height"),0);
      await evaluate("document.querySelector('[data-board=whiteboard] .module-size').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))");
      assert(await evaluate("moduleLayout.isFree('whiteboard')"));
      await evaluate("document.getElementById('whiteboardModule').scrollIntoView({block:'center'})");
      await click('#whiteboardAddText');
      await evaluate("const field=document.querySelector('.whiteboard-text-field');field.value='Gemeinsam lernen';field.dispatchEvent(new Event('input'))");
      assert.equal(await evaluate("whiteboard.snapshot().objects[0].text"),'Gemeinsam lernen');
      await change('whiteboardTool','value','pen');
      const area=await rect('#whiteboardCanvas');
      await send('Input.dispatchMouseEvent',{type:'mousePressed',x:area.x+area.width*.1,y:area.y+area.height*.4,button:'left',clickCount:1});
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:area.x+area.width*.3,y:area.y+area.height*.6,button:'left',buttons:1});
      await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:area.x+area.width*.3,y:area.y+area.height*.6,button:'left',clickCount:1});
      assert.equal(await evaluate("whiteboard.snapshot().objects.filter(o=>o.type==='stroke').length"),1);
      const photo=await evaluate("(()=>{const c=document.createElement('canvas');c.width=80;c.height=50;const g=c.getContext('2d');g.fillStyle='orange';g.fillRect(0,0,80,50);return c.toDataURL()})()");
      const photoPath=path.join(__dirname,'whiteboard-photo.png');
      fs.writeFileSync(photoPath,Buffer.from(photo.split(',')[1],'base64'));
      const doc=await send('DOM.getDocument');
      const input=await send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'#whiteboardPhoto'});
      await send('DOM.setFileInputFiles',{nodeId:input.nodeId,files:[photoPath]});
      await sleep(300);
      assert.equal(await evaluate("whiteboard.snapshot().objects.filter(o=>o.type==='image').length"),1);
      const photoArea=await rect('#whiteboardCanvas');
      const oldPhotoX=await evaluate("whiteboard.snapshot().objects.find(o=>o.type==='image').x");
      await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
      await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:photoArea.x+photoArea.width*.5,y:photoArea.y+photoArea.height*.5,id:1}]});
      await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:photoArea.x+photoArea.width*.55,y:photoArea.y+photoArea.height*.53,id:1}]});
      await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await send('Emulation.setTouchEmulationEnabled',{enabled:false});
      assert((await evaluate("whiteboard.snapshot().objects.find(o=>o.type==='image').x"))>oldPhotoX);
      const snapshot=await evaluate('classroomView.snapshot()');
      await click('#saveView');await click('#shareView');
      const shared=await value('shareLink');
      const html=await evaluate('classroomView.exportHtml()');
      fs.writeFileSync(path.join(__dirname,'modules-test.html'),html);
      await shot('modules-whiteboard');
      await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'modules-test.html')).href});await sleep(500);
      assert.deepEqual(await evaluate('whiteboard.snapshot()'),snapshot.whiteboard);
      assert.deepEqual(await evaluate('moduleLayout.snapshot()'),snapshot.moduleLayout);
      assert.equal(await evaluate("document.querySelectorAll('.module-size').length"),5);
      await click('#whiteboardUndo');
      await send('Page.navigate',{url:shared});await sleep(500);
      assert.deepEqual(await evaluate('whiteboard.snapshot()'),snapshot.whiteboard);
      await click('#resetLayout');
      assert.equal(await evaluate('Object.keys(moduleLayout.snapshot().items).length'),0);
      await click('#whiteboardClear');
      assert.equal(await evaluate('whiteboard.snapshot().objects.length'),0);
      await click('#whiteboardUndo');
      assert.equal(await evaluate('whiteboard.snapshot().objects.length'),3);
      assert.deepEqual(errors,[]);
      console.log('Normale Ansicht: alle Module verschiebbar und skalierbar; Tafel mit Text, Zeichnung, lokalem Foto, Undo, Speichern, HTML und Ansichtslink geprüft.');
      return;
    }

    if(process.env.ALARM_ONLY) {
      await evaluate("window.alarmStarts=0;const original=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){const node=original.call(this),start=node.start.bind(node);node.start=(...args)=>{alarmStarts++;return start(...args)};return node}");
      await click('#countdownStart');await sleep(250);
      await evaluate("window.clock=Date.now();Date.now=()=>clock+301000");
      await sleep(350);
      assert.equal(await label('countdownDisplay'),'00:00');
      assert.equal(await evaluate('alarmStarts'),3);
      await sleep(450);
      assert.equal(await evaluate('alarmStarts'),3);
      await change('countdownSound','checked',false);
      await click('#countdownReset');await click('#countdownStart');
      await evaluate("clock+=301000");await sleep(350);
      assert.equal(await evaluate('alarmStarts'),3);
      assert.equal(await label('countdownDisplay'),'00:00');
      await click('#countdownReset');await click('#countdownStart');await click('#countdownStart');
      await evaluate("clock+=301000");await sleep(350);
      assert.equal(await evaluate('alarmStarts'),3);
      assert.equal(await label('countdownDisplay'),'05:00');
      const html=await evaluate('classroomView.exportHtml()');
      fs.writeFileSync(path.join(__dirname,'alarm-test.html'),html);
      await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'alarm-test.html')).href});
      await sleep(350);
      assert.equal(await evaluate("document.getElementById('countdownSound').checked"),false);
      assert.deepEqual(errors,[]);
      console.log('Countdown-Signal: drei Töne einmalig bei Ablauf, stumm ohne Ton, Pause ohne Auslösung und Export der Einstellung geprüft.');
      return;
    }
    if(process.env.LAVA_ONLY) {
      await click('[data-world=lava]');
      await step(.1);
      assert(await evaluate("document.getElementById('unlockPreview').disabled"));
      const average=()=>evaluate("(()=>{const c=document.getElementById('scene'),ctx=c.getContext('2d'),scale=Math.min(c.clientWidth/340,c.clientHeight/590),dpr=c.width/c.clientWidth,x=c.width/2-35*scale*dpr,y=c.height/2+125*scale*dpr,d=ctx.getImageData(x,y,70*scale*dpr,25*scale*dpr).data,s=[0,0,0];for(let i=0;i<d.length;i+=4){s[0]+=d[i];s[1]+=d[i+1];s[2]+=d[i+2]}return s})()");
      await click('#demo');
      await step(2);
      const green=await average();assert(green[1]>green[0]);
      const first=await evaluate("document.getElementById('scene').toDataURL()");
      await step(3);
      assert.notEqual(await evaluate("document.getElementById('scene').toDataURL()"),first);
      await click('[data-demo=yellow]');await step(2);
      const yellow=await average();assert(yellow[0]>yellow[1]&&yellow[1]>yellow[2]);
      await click('[data-demo=red]');await step(2);
      const red=await average();assert(red[0]>red[1]*1.5);
      const preview=await evaluate("document.getElementById('scene').toDataURL()");
      fs.writeFileSync(path.join(__dirname,'lavalampe.png'),Buffer.from(preview.split(',')[1],'base64'));
      assert.equal(await score(),29);
      const exported=await evaluate('classroomView.exportHtml()');
      fs.writeFileSync(path.join(__dirname,'lava-test.html'),exported);
      await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'lava-test.html')).href});
      await sleep(350);
      assert.equal(await evaluate('klassenampel.snapshot().world'),'lava');
      await send('Emulation.setDeviceMetricsOverride',{width:360,height:800,deviceScaleFactor:1,mobile:true});
      await step(.1);
      await sleep(180);
    for(let resizeWait=0;resizeWait<15&&(await evaluate('document.documentElement.scrollWidth'))>360;resizeWait++)await sleep(100);
    if((await evaluate('document.documentElement.scrollWidth'))>360)console.log(await evaluate("JSON.stringify([...document.querySelectorAll('body *')].map(el=>{const r=el.getBoundingClientRect();return {tag:el.tagName,id:el.id,cls:el.className,width:r.width,right:r.right}}).filter(r=>r.right>400).slice(0,25))"));
    assert.equal(await evaluate('document.documentElement.scrollWidth'),360);
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
      await step(8);
      const still=await evaluate("document.getElementById('scene').toDataURL()");
      await step(2);
      assert.equal(await evaluate("document.getElementById('scene').toDataURL()"),still);
      assert.deepEqual(errors,[]);
      console.log('Lavalampe: Bewegung, Grün/Gelb/Rot über Demo, unveränderter Punktestand, Export, Mobilansicht und reduzierte Bewegung geprüft.');
      return;
    }
    if(process.env.SCREENSAVER_ONLY) {
      assert.equal(await evaluate("document.getElementById('details-screensaver')"),null);
      assert(await evaluate("document.getElementById('neutralOptions').hidden"));
      await click('[data-world=neutral]');
      assert.equal(await evaluate("document.getElementById('neutralOptions').hidden"),false);
      await click('[data-world=lava]');
      assert(await evaluate("document.getElementById('neutralOptions').hidden"));
      await click('[data-world=neutral]');
      await click('#startScreensaver');await step(.1);
      assert(await evaluate("document.body.classList.contains('screensaver')"));
      assert.equal(await evaluate('klassenampel.snapshot().world'),'neutral');
      const before=await evaluate("document.getElementById('scene').toDataURL()");
      await step(12);
      assert.notEqual(await evaluate("document.getElementById('scene').toDataURL()"),before);
      assert.equal(await evaluate("document.querySelector('[data-board=microphone]').getBoundingClientRect().width"),0);
      assert(await evaluate("document.getElementById('exitScreensaver').getBoundingClientRect().width>0"));
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
      await step(.1);
      const still=await evaluate("document.getElementById('scene').toDataURL()");
      await step(12);
      assert.equal(await evaluate("document.getElementById('scene').toDataURL()"),still);
      const exported=await evaluate('classroomView.exportHtml()');
      fs.writeFileSync(path.join(__dirname,'screensaver-test.html'),exported);
      await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'screensaver-test.html')).href});
      await sleep(350);
      assert(await evaluate("document.body.classList.contains('screensaver')"));
      assert(await evaluate("document.getElementById('neutralAnimation').checked"));
      await evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))");
      assert.equal(await evaluate("document.body.classList.contains('screensaver')"),false);
      await click('#startScreensaver');await click('#exitScreensaver');
      assert.equal(await evaluate("document.body.classList.contains('screensaver')"),false);
      assert.deepEqual(errors,[]);
      console.log('Neutraler Bildschirmschoner: Animation, reduzierte Bewegung, Bedienansicht, HTML-Export und beide Rückwege geprüft.');
      return;
    }
    if(process.env.PREVIEW_ONLY) {
      for(const world of ['aquarium','city','space','fantasy','nature']) {
        await click(`[data-world=${world}]`);
        assert.equal(await evaluate("document.getElementById('unlockPreview').options.length"),14);
        for(const count of [0,1,6,12]) {
          await change('unlockPreview','value',String(count));await step(.1);
          assert.equal(await score(),29);
          assert.equal(await evaluate('klassenampel.snapshot().previewCount'),count);
          assert.match(await label('worldDesc'),/Vorschau/);
        }
      }
      const exported=await evaluate('classroomView.exportHtml()');
      fs.writeFileSync(path.join(__dirname,'preview-test.html'),exported);
      await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'preview-test.html')).href});
      await sleep(350);
      assert.equal(await value('unlockPreview'),'12');
      assert.equal(await score(),29);
      await change('unlockPreview','value','live');await step(.1);
      assert.equal(await evaluate('klassenampel.snapshot().previewCount'),null);
      await click('[data-world=neutral]');
      assert(await evaluate("document.getElementById('unlockPreview').disabled"));
      assert.deepEqual(errors,[]);
      console.log('Manuelle Freischaltungsvorschau in fünf Welten: alle Ausbaustufen ohne Punkteänderung, HTML-Export und Rückkehr zum Spielstand geprüft.');
      return;
    }
    if(process.env.WORLDS_ONLY) {
      const previews=[];
      for(const mode of ['primary','college']) {
        await change('age','value',mode);
        for(const world of ['aquarium','space','fantasy','nature']) {
          const frames=[];
          for(const points of [0,30,60,90,120,150,180,210,240,270,300,330,360]) {
            await evaluate(`klassenampel.restore({world:'${world}',score:${points},remaining:900})`);
            await step(.1);
            frames.push(await evaluate("document.getElementById('scene').toDataURL()"));
          }
          assert.equal(new Set(frames).size,13);
          const scene=frames.at(-1);
          fs.writeFileSync(path.join(__dirname,'refined-'+world+'-'+mode+'.png'),Buffer.from(scene.split(',')[1],'base64'));
          if(mode==='primary')previews.push({world,src:scene});
          await step(1);
          assert.notEqual(await evaluate("document.getElementById('scene').toDataURL()"),scene);
          await click('#worldAction');await step(.1);
          assert((await label('actionStatus')).length>10);
          assert.equal(await score(),360);
          await step(7);
        }
      }
      const sheet=await evaluate(`(async()=>{
        const scenes=${JSON.stringify(previews)};
        const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=840;
        const ctx=canvas.getContext('2d');
        for(let i=0;i<scenes.length;i++){
          const img=new Image();img.src=scenes[i].src;await img.decode();
          const x=i%2*600,y=Math.floor(i/2)*420;
          ctx.drawImage(img,x,y,600,420);
          ctx.fillStyle='#102337dd';ctx.fillRect(x+15,y+15,150,35);
          ctx.fillStyle='#f0eee4';ctx.font='20px system-ui';
          ctx.fillText({aquarium:'Aquarium',space:'Weltraum',fantasy:'Fantasy',nature:'Natur'}[scenes[i].world],x+27,y+39);
        }
        return canvas.toDataURL();
      })()`);
      fs.writeFileSync(path.join(__dirname,'refined-worlds.png'),Buffer.from(sheet.split(',')[1],'base64'));
      await send('Emulation.setDeviceMetricsOverride',{width:360,height:800,deviceScaleFactor:1,mobile:true});
      for(const world of ['aquarium','space','fantasy','nature']) {
        await click(`[data-world=${world}]`);await step(.1);
        assert.equal(await evaluate('document.documentElement.scrollWidth'),360);
      }
      assert.deepEqual(errors,[]);
      console.log('Vier Welten, 13 Fortschrittsstände, beide Grafikstile, Animationen, Aktionen und 360-px-Ansicht geprüft.');
      return;
    }
    if(process.env.CITY_ONLY) {
      const frames=[];
      await click('[data-world=city]');
      for(const mode of ['primary','college']) {
        await change('age','value',mode);
        for(const points of [0,30,90,180,360]) {
          await evaluate(`klassenampel.restore({world:'city',score:${points},remaining:900})`);
          await step(.1);
          frames.push(await evaluate("document.getElementById('scene').toDataURL()"));
        }
        const city=await evaluate("document.getElementById('scene').toDataURL()");
        fs.writeFileSync(path.join(__dirname,'bauhaus-'+mode+'.png'),Buffer.from(city.split(',')[1],'base64'));
        await click('#worldAction');await step(.1);
        assert.notEqual(await evaluate("document.getElementById('scene').toDataURL()"),city);
        await step(7);
      }
      assert.equal(new Set(frames).size,10);
      await send('Emulation.setDeviceMetricsOverride',{width:360,height:800,deviceScaleFactor:1,mobile:true});
      await step(.1);
      assert.equal(await evaluate('document.documentElement.scrollWidth'),360);
      await shot('bauhaus-mobile');
      for(const world of ['aquarium','space','fantasy','nature','neutral']) {
        await click(`[data-world=${world}]`);await step(.1);
      }
      assert.deepEqual(errors,[]);
      console.log('Bauhaus-Stadt: fünf Ausbaustufen in beiden Grafikstilen, Abendlicht, 360-px-Ansicht und Wechsel zwischen allen Welten geprüft.');
      return;
    }
    if(process.env.BACKGROUND_ONLY) {
      await click('#demo');await click('#play');
      await evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))");
      assert.equal(await label('play'),'Pause');
      await evaluate("jump(1)");
      await sleep(350);
      assert.equal(await score(),30);
      assert.equal(await label('timeLeft'),'14:59');
      await evaluate("jump(60)");
      await sleep(350);
      assert.equal(await score(),90);
      assert.equal(await label('timeLeft'),'13:59');
      await click('#play');
      await evaluate("jump(10)");
      await sleep(350);
      assert.equal(await score(),90);
      assert.equal(await label('timeLeft'),'13:59');
      await click('#countdownStart');
      await evaluate("Date.now=()=>9999999999999");
      await sleep(350);
      assert.equal(await label('countdownDisplay'),'00:00');
      assert.deepEqual(errors,[]);
      console.log('Hintergrund ohne Animationsframes: Spielzeit und Punkte laufen weiter, Pause bleibt wirksam, Countdown endet korrekt.');
      return;
    }
    await evaluate("document.getElementById('taskText').value='Lest Seite 12.\\nBearbeitet die Aufgaben 1 bis 3.'; document.getElementById('taskText').dispatchEvent(new Event('input'))");
    await change('countdownMinutes','value','1');
    await click('#countdownStart');
    await evaluate("Date.now=()=>9999999999999");
    await sleep(300);
    assert.equal(await label('countdownDisplay'),'00:00');
    assert.match(await label('countdownStatus'),/abgelaufen/);
    await click('#countdownReset');
    assert.equal(await label('countdownDisplay'),'01:00');
    assert(await evaluate("document.getElementById('worldTitle').hidden"));
    assert(await evaluate("document.getElementById('moduleDock').contains(document.getElementById('taskModule'))"));
    await evaluate("document.querySelector('[data-drag=taskModule]').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))");
    const moved=await evaluate("document.getElementById('taskModule').offsetLeft");
    const handle=await evaluate("(()=>{const r=document.querySelector('[data-drag=taskModule]').getBoundingClientRect();return {x:r.x+20,y:r.y+12}})()");
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',...handle});
    await send('Input.dispatchMouseEvent',{type:'mousePressed',...handle,button:'left',clickCount:1});
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:handle.x-35,y:handle.y+20,button:'left',buttons:1});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:handle.x+35,y:handle.y+20,button:'left',clickCount:1});
    assert((await evaluate("document.getElementById('taskModule').offsetLeft"))<moved-25);
    await evaluate("document.querySelector('[data-drag=taskModule]').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}))");
    const finalLeft=await evaluate("document.getElementById('taskModule').offsetLeft");
    await change('fontFamily','value','Georgia');
    await evaluate("document.getElementById('fontFamily').dispatchEvent(new Event('input'))");
    for(const [id,size] of [['uiFontSize','19'],['taskFontSize','28'],['clockFontSize','60']]) {
      await change(id,'value',size);
      await evaluate(`document.getElementById('${id}').dispatchEvent(new Event('input'))`);
    }
    assert.equal(await evaluate("getComputedStyle(document.getElementById('taskText')).fontSize"),'28px');
    assert.equal(await evaluate("getComputedStyle(document.getElementById('countdownDisplay')).fontSize"),'60px');
    await dragModule('countdownModule',true);
    assert.equal(await evaluate("document.getElementById('countdownModule').parentElement.id"),'moduleLayer');
    await click('[data-collapse=countdownModule]');
    assert(await evaluate("document.querySelector('#countdownModule .module-body').hidden"));
    await click('[data-collapse=taskModule]');
    assert(await evaluate("document.querySelector('#taskModule .module-body').hidden"));
    await click('[data-collapse=taskModule]');
    await click('#saveView');
    await click('#shareView');
    const shared=await value('shareLink');
    assert(shared.includes('#ansicht='));
    const exported=await evaluate("classroomView.exportHtml()");
    assert(exported.includes('id="viewConfig"'));
    fs.writeFileSync(path.join(__dirname,'export-test.html'),exported);
    await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'export-test.html')).href});
    await sleep(400);
    assert.match(await value('taskText'),/Seite 12/);
    assert.equal(await label('countdownDisplay'),'01:00');
    assert(Math.abs((await evaluate("document.getElementById('taskModule').offsetLeft"))-finalLeft)<2);
    assert.equal(await value('fontFamily'),'Georgia');
    assert.equal(await evaluate("getComputedStyle(document.getElementById('taskText')).fontSize"),'28px');
    assert.equal(await score(),29);
    assert.equal(await evaluate("document.getElementById('countdownModule').parentElement.id"),'moduleLayer');
    assert.equal(await value('uiFontSize'),'19');
    assert.equal(await value('clockFontSize'),'60');
    await click('#resetFonts');
    assert.equal(await evaluate("getComputedStyle(document.getElementById('taskText')).fontSize"),'20px');
    if(process.env.FONTS_ONLY) {
      assert.deepEqual(errors,[]);
      console.log('Schriftart, drei Schriftgrößen, Zurücksetzen und Wiederherstellung über HTML und Link erfolgreich.');
      return;
    }
    assert(await evaluate("document.querySelector('#countdownModule .module-body').hidden"));
    await click('[data-collapse=countdownModule]');
    await dragModule('countdownModule',false);
    assert(await evaluate("document.getElementById('moduleLayer').contains(document.getElementById('countdownModule'))"));
    await send('Page.navigate',{url:shared});
    await sleep(400);
    assert.match(await value('taskText'),/Seite 12/);
    assert.equal(await label('countdownDisplay'),'01:00');
    assert.equal(await evaluate("document.getElementById('countdownModule').parentElement.id"),'moduleLayer');
    await evaluate("localStorage.removeItem('klassenampel-view')");
    await send('Page.navigate',{url});
    await sleep(400);
    await click('#play');
    assert.match(await label('announcement'),/Mikrofon oder Demo/);
    await click('#demo');
    await click('#play');
    await step(1);
    assert.equal(await score(),30);
    assert.equal(await label('items'),'1');
    assert.equal(await label('timeLeft'),'14:59');
    assert.match(await label('announcement'),/Clownfisch/);
    await step(15);
    assert.equal(await score(),45);
    await click('[data-demo=yellow]');
    await step(2);
    assert.equal(await score(),45);
    await click('[data-demo=red]');
    await step(4.9);
    assert.equal(await score(),45);
    await step(.1);
    assert.equal(await score(),29);
    assert.equal(await label('items'),'0');
    assert.match(await label('penStatus'),/20 s/);
    await step(19.9);
    assert.equal(await score(),29);
    await step(.1);
    assert.equal(await score(),14);
    await click('[data-demo=green]');
    await step(2);
    await click('#undoPenalty');
    assert.equal(await score(),31);
    await click('#play');
    const paused = await label('timeLeft');
    await step(2);
    assert.equal(await label('timeLeft'),paused);
    await change('penEnabled','checked',false);
    await change('age','value','college');
    assert.equal(await value('age'),'college');
    assert.equal(await evaluate("document.getElementById('penEnabled').checked"),false);
    await change('penaltyProfile','value','college');
    assert.equal(await evaluate("document.getElementById('penEnabled').checked"),true);
    await change('age','value','primary');
    assert.equal(await evaluate("document.getElementById('penEnabled').checked"),true);
    await change('penaltyProfile','value','primary');
    assert.equal(await evaluate("document.getElementById('penEnabled').checked"),false);
    await click('#play');
    await click('[data-demo=red]');
    await step(25);
    assert.equal(await score(),31);

    // Seed the older save format with enough points to display all six landmarks.
    await evaluate("localStorage.setItem('klassenampel-v02', JSON.stringify({score:180,world:'aquarium',age:'primary',work:'silent'}))");
    await send('Page.reload');
    for(let wait=0;wait<100;wait++){await sleep(100);try{if(await evaluate('Boolean(window.classroomView&&window.moduleLayout&&window.whiteboard&&window.lessonPhases)'))break;}catch{}}
    assert.equal(await score(),180);
    const signatures=[];
    for(const mode of ['primary','college']) {
      await change('age','value',mode);
      for(const world of ['aquarium','city','space','fantasy','nature']) {
        await click(`[data-world=${world}]`);
        await step(.1);
        assert.equal(await evaluate("document.querySelector('[data-world][aria-pressed=true]').dataset.world"),world);
        const frame=await evaluate("document.getElementById('scene').toDataURL()");
        assert(frame.length>4000);
        signatures.push(frame);
        await step(1);
        assert.notEqual(await evaluate("document.getElementById('scene').toDataURL()"),frame);
        if(world==='aquarium'&&mode==='primary') await shot('cartoon-desktop');
        const beforeAction=await evaluate("document.getElementById('scene').toDataURL()");
        await click('#worldAction');
        await step(.1);
        assert.notEqual(await evaluate("document.getElementById('scene').toDataURL()"),beforeAction);
        assert((await label('actionStatus')).length>15);
        assert.equal(await score(),180);
        if(world==='city'&&mode==='primary') await shot('city-event');
        await step(6.2);
        assert.equal(await label('actionStatus'),'');
      }
    }
    assert.equal(new Set(signatures).size,10);
    await click('[data-world=neutral]');
    await step(.1);
    const neutralFrame=await evaluate("document.getElementById('scene').toDataURL()");
    await step(3);
    assert.equal(await evaluate("document.getElementById('scene').toDataURL()"),neutralFrame);
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.discovery')).display"),'none');
    assert.equal(await evaluate("getComputedStyle(document.getElementById('pointsBadge').parentElement).display"),'none');
    assert(await evaluate("classroomView.snapshot().game.world==='neutral'"));
    await click('[data-world=nature]');
    await step(.1);
    assert.notEqual(await evaluate("getComputedStyle(document.querySelector('.discovery')).display"),'none');
    const fullWidth=await evaluate("document.getElementById('scene').width");
    await change('age','value','primary');
    await step(.1);
    assert.equal(await evaluate("document.getElementById('scene').dataset.renderer"),'playful');
    assert.notEqual(await evaluate("document.getElementById('scene').width"),fullWidth);
    await click('#projector');
    assert.equal(await evaluate("getComputedStyle(document.querySelector('[data-board=microphone]')).display"),'none');
    await click('#projector');
    await send('Emulation.setDeviceMetricsOverride',{width:360,height:800,deviceScaleFactor:1,mobile:true});await sleep(150);
    await change('age','value','college');
    await click('[data-world=fantasy]');
    await step(.1);
    assert.equal(await evaluate('document.documentElement.scrollWidth'),360);
    await shot('pixel-mobile');
    await change('duration','value','5');
    await click('#demo'); await click('#play');
    await step(180);
    assert.equal(await score(),360);
    assert.match(await label('actionStatus'),/Drache/);
    await step(120);
    assert.equal(await label('timeLeft'),'00:00');
    assert.equal(await label('play'),'Neue Runde');
    assert.equal(await score(),480);
    assert.match(await label('announcement'),/Runde beendet/);
    await click('#play');
    assert.equal(await label('timeLeft'),'05:00');
    await click('#reset');
    assert.equal(await score(),0);
    await send('Page.removeScriptToEvaluateOnNewDocument',{identifier});
    await send('Page.reload');
    await sleep(350);
    assert.equal(await score(),0);
    await click('#start');
    for(let i=0;i<30&&!((await label('micState')).includes('Mikrofon aktiv'));i++) await sleep(150);
    assert.match(await label('micState'),/Mikrofon aktiv/);
    assert.equal(await label('start'),'Mikrofon stoppen');
    await sleep(750);
    assert.match(await label('status'),/^Rot/);
    await change('sensitivity','value','1');
    await sleep(650);
    assert.match(await label('status'),/^Grün/);
    await click('#play');
    await sleep(1250);
    assert(await score()>=1);
    await click('#calibrate'); await sleep(5150);
    assert.match(await label('calibration'),/Grundpegel ermittelt/);
    await click('#start');
    assert.match(await label('micState'),/Mikrofon aus/);
    await send('Page.navigate',{url:pathToFileURL(path.join(__dirname,'../index.html')).href});
    await sleep(350);
    assert.equal(await label('play'),'Runde starten');
    await click('#demo'); await click('#play');
    await sleep(1300);
    assert(await score()>=1);
    assert.deepEqual(errors,[]);
    console.log('Edge: 10 animierte Szenen, 360 px, alte Spielstände, Timer, Demo, Probe-Mikrofon, Kalibrierung, Punkte, Konsequenzen und Reset erfolgreich.');
  } finally {
    ws?.close();
    browser.kill();
    server.closeAllConnections();
    server.close();
  }
}
verify().catch(error=>{ console.error(error); process.exitCode=1; });
