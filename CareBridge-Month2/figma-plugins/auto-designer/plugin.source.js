/* CareBridge Auto Designer — local Figma development plugin.
   Only the two named CareBridge pages are touched. No networking. */
const pad = s => String(s).padStart(2,"0");
const norm = s => String(s).replace(/\.svg$/i,"").replace(/\s+\d+$/,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const byKey = Object.fromEntries(ASSETS.map(a=>[a.key,a]));
const matches = (n,a) => n.getPluginData("cbAsset")===a.key || [norm(a.base),norm(a.name)].includes(norm(n.name));
const pageName = s => String(s).toLowerCase().replace(/[^a-z0-9]/g,"");
const unique = (arr,msg) => {if(arr.length!==1)throw new Error(msg);return arr[0];};
const post = (type,payload={}) => figma.ui.postMessage({type,...payload});
const info = message=>post("progress",{message});
const safeMsg=e=>String(e&&e.message||e);
let busy=false;
function resolvePages(){
  const pages=figma.root.children;
  const ui=unique(pages.filter(p=>pageName(p.name)==="0405designsystemui"),"Expected page missing or duplicated: 04–05 · Design System & UI.");
  const doc=unique(pages.filter(p=>pageName(p.name)==="0607prototypehandoff"),"Expected page missing or duplicated: 06–07 · Prototype & Handoff.");
  return {ui,doc};
}
async function scan(){
  const pages=resolvePages();
  await Promise.all([pages.ui.loadAsync(),pages.doc.loadAsync()]);
  const found={},missing=[],problems=[];
  for(const a of ASSETS){
    const p=a.kind==="board"?pages.doc:pages.ui;
    const items=p.children.filter(n=>matches(n,a));
    if(!items.length){missing.push(a);continue;}
    if(items.length>1){problems.push("Duplicate: "+a.name+" ("+items.length+" matches)");continue;}
    const n=items[0];
    if(n.type!=="FRAME"){problems.push("Not a top-level frame: "+n.name);continue;}
    if(Math.abs(n.width-a.w)>1||Math.abs(n.height-a.h)>1||Math.abs(n.rotation)>0.01||n.layoutMode!=="NONE"){
      problems.push("Unexpected size/rotation/auto layout: "+n.name+" — preserve manually modified artwork.");
      continue;
    }
    if(n.locked||!n.visible){problems.push("Locked or hidden: "+n.name);continue;}
    found[a.key]=n;
  }
  return {pages,found,missing,problems};
}
function summary(s){
  return {
    screens:ASSETS.filter(a=>a.kind==="screen"&&s.found[a.key]).length,
    kit:!!s.found.kit,
    boards:ASSETS.filter(a=>a.kind==="board"&&s.found[a.key]).length,
    missing:s.missing.map(a=>a.name),
    problems:s.problems,
    plannedLinks:LINKS.length
  };
}
function bounds(page,owned){
  // Keep unrelated artwork unchanged and place the managed block to its right.
  const other=page.children.filter(n=>!owned.has(n.id));
  if(!other.length)return {x:0,y:0};
  let x=0;
  for(const n of other)if(typeof n.x==="number"&&typeof n.width==="number")x=Math.max(x,n.x+n.width+260);
  return {x:Math.ceil(x/10)*10,y:0};
}
function reactionDest(n){
  const rs=n.reactions||[];
  const click=rs.find(r=>r.trigger&&r.trigger.type==="ON_CLICK");
  if(!click)return null;
  const acts=click.actions||[click.action];
  const action=acts.find(a=>a&&a.type==="NODE"&&a.navigation==="NAVIGATE");
  return action?action.destinationId:"custom";
}
function hasUnownedInteractions(frame){
  if((frame.reactions||[]).length)return true;
  return frame.findAll(n=>("reactions" in n)&&!n.getPluginData("cbHotspot")&&(n.reactions||[]).length>0).length>0;
}
async function connect(source,target,link){
  const key=link.source+":"+link.label;
  const existing=source.children.filter(n=>n.getPluginData("cbHotspot")===key);
  if(existing.length>1)return "conflict";
  let node=existing[0];
  if(node){
    if(node.type!=="RECTANGLE"||node.locked||!node.visible)return "conflict";
    const actual=reactionDest(node);
    if(actual===target.id)return "kept";
    if((node.reactions||[]).length)return "conflict";
  }
  let created=false;
  try{
    if(!node){
      node=figma.createRectangle();
      created=true;
      source.appendChild(node);
      node.name="CareBridge link · "+link.label+" → "+target.name;
      node.setPluginData("cbHotspot",key);
      node.resize(link.w,link.h);
      node.x=link.x;node.y=link.y;
      node.fills=[{type:"SOLID",color:{r:1,g:1,b:1},opacity:0.01}];
      node.strokes=[];
    }
    const action={type:"NODE",navigation:"NAVIGATE",destinationId:target.id,transition:null,preserveScrollPosition:false};
    await node.setReactionsAsync([{trigger:{type:"ON_CLICK"},actions:[action]}]);
    if(reactionDest(node)!==target.id)throw Error("Prototype reaction did not read back correctly");
    return "added";
  }catch(e){
    // Remove only the new, failed hotspot, never imported artwork.
    if(created&&node&&!node.removed)node.remove();
    throw e;
  }
}
async function build(){
  const s=await scan();
  if(s.problems.length)throw Error("No changes made. Resolve these first:\n"+s.problems.join("\n"));
  const report={reused:Object.keys(s.found).length,imported:0,arranged:0,added:0,kept:0,skipped:0,issues:[],flow:false};
  const frames=s.found;
  // First import everything missing, using bundled original SVGs; don't duplicate existing frames.
  for(const kind of ["ui","doc"]){
    const page=s.pages[kind];await figma.setCurrentPageAsync(page);
    const list=ASSETS.filter(a=>kind==="doc"?a.kind==="board":a.kind!=="board");
    const owned=new Set(list.filter(a=>frames[a.key]).map(a=>frames[a.key].id));
    const origin=bounds(page,owned);
    info(kind==="ui"?"Arranging 20 screens and Medical UI Kit…":"Adding prototype flow and developer handoff…");
    for(const a of list){
      let n=frames[a.key];
      if(!n){
        n=figma.createNodeFromSvg(a.svg);
        page.appendChild(n);
        n.setPluginData("cbAsset",a.key);
        frames[a.key]=n;report.imported++;
      }
      n.setPluginData("cbAsset",a.key);
      n.name=a.name;
      if(a.kind==="kit"){n.x=origin.x;n.y=origin.y;}
      else if(a.kind==="screen"){
        const i=Number(a.key.slice(1))-1;
        n.x=origin.x+1680+(i%5)*1600;
        n.y=origin.y+Math.floor(i/5)*1080;
      }else{
        n.x=origin.x+(a.key==="flow"?0:1680);n.y=origin.y;
      }
      report.arranged++;
    }
  }
  // Links connect only sibling screen frames on the same design page.
  await figma.setCurrentPageAsync(s.pages.ui);
  for(let i=1;i<=20;i++){
    const key="s"+i;
    const source=frames[key];
    const links=LINKS.filter(l=>l.source===key);
    info("Connecting screen "+pad(i)+" / 20…");
    if(hasUnownedInteractions(source)){
      report.skipped+=links.length;
      report.issues.push(source.name+": existing manual interactions preserved; review this screen manually.");
      continue;
    }
    for(const link of links){
      try{
        const status=await connect(source,frames[link.target],link);
        if(status==="added")report.added++;
        else if(status==="kept")report.kept++;
        else{report.skipped++;report.issues.push(source.name+" / "+link.label+": existing link preserved.");}
      }catch(e){
        report.skipped++;
        report.issues.push(source.name+" / "+link.label+": "+safeMsg(e));
      }
    }
  }
  try{
    const existing=[...s.pages.ui.flowStartingPoints];
    if(!existing.some(p=>p.nodeId===frames.s1.id)){
      s.pages.ui.flowStartingPoints=[{nodeId:frames.s1.id,name:"CareBridge · Patient journey"},...existing];
    }
    report.flow=s.pages.ui.flowStartingPoints.some(p=>p.nodeId===frames.s1.id);
    if(!report.flow)report.issues.push("Set Dashboard as the prototype starting point manually.");
  }catch(e){report.issues.push("Dashboard starting point: "+safeMsg(e));}
  // Verify all managed frames have unique geometry, remain on intended pages.
  for(const a of ASSETS){
    const n=frames[a.key];const p=a.kind==="board"?s.pages.doc:s.pages.ui;
    if(!n||n.parent!==p)report.issues.push("Check page placement: "+a.name);
  }
  figma.currentPage.selection=[];
  figma.viewport.scrollAndZoomIntoView([frames.kit,...Array.from({length:20},(_,i)=>frames["s"+(i+1)])]);
  post("done",{report});
}
async function handle(msg){
  if(!msg||busy)return;
  if(msg.type==="close"){figma.closePlugin();return;}
  if(msg.type!=="scan"&&msg.type!=="build")return;
  busy=true;post("busy");
  try{
    if(msg.type==="scan")post("scan",{summary:summary(await scan())});
    else await build();
  }catch(e){post("error",{message:safeMsg(e),duringBuild:msg.type==="build"});}
  finally{busy=false;post("idle");}
}
figma.showUI(__html__,{width:420,height:560,themeColors:true});
figma.ui.onmessage=handle;
