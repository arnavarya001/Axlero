// Standalone corrective patch: adds report details without changing other screens.
const norm=s=>String(s).replace(/\s+\d+$/,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const names={dashboard:"01 · Dashboard",booking:"02 · Find a Doctor",appointments:"07 · My Appointments",prescriptions:"12 · My Prescriptions",results:"13 · Test Results",support:"14 · Help and Support"};
function findFrame(page,name,required=true){
 const hits=page.children.filter(n=>norm(n.name)===norm(name));
 if(!hits.length&&!required)return null;
 if(hits.length!==1)throw Error("Expected one frame: "+name+" (found "+hits.length+")");
 const n=hits[0];if(n.type!=="FRAME"||Math.abs(n.width-1440)>1||Math.abs(n.height-900)>1||n.locked||!n.visible||Math.abs(n.rotation)>0.01||n.layoutMode!=="NONE")throw Error("Unexpected frame geometry or locked/hidden frame: "+n.name);
 return n;
}
let active=false;
const post=(type,data)=>figma.ui.postMessage({type,...data});
function getPage(){
 const hits=figma.root.children.filter(p=>norm(p.name)==="0405designsystemui");
 if(hits.length!==1)throw Error("Open your CareBridge project with its 04–05 Design System & UI page.");
 return hits[0];
}
const nav=[["Overview","dashboard",167],["Book appointment","booking",225],["Appointments","appointments",283],["Prescriptions","prescriptions",341],["Test results","results",399],["Help & support","support",457]];
function dest(n){
 const click=(n.reactions||[]).find(r=>r.trigger?.type==="ON_CLICK");
 if(!click)return null;
 const a=(click.actions||[click.action]).find(a=>a?.type==="NODE"&&a.navigation==="NAVIGATE");
 return a?.destinationId||"custom";
}
function overlaps(a,b){return a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;}
async function link(source,target,label,x,y,w,h,report){
 const key=label+":"+target.name;
 const existing=source.children.filter(n=>n.getPluginData("reportFixLink")===key);
 if(existing.length>1){report.skipped++;report.errors.push("Duplicate link: "+label);return;}
 let n=existing[0];
 if(n&&dest(n)===target.id){report.kept++;return;}
 if(n&&(n.reactions||[]).length){report.skipped++;report.errors.push("Preserved customized link: "+label);return;}
 // Preserve links made in the previous plugin or manually.
 const pos=source.absoluteBoundingBox;
 const box=pos?{x:pos.x+x,y:pos.y+y,width:w,height:h}:null;
 if((source.reactions||[]).length||(box&&source.findAll(m=>m!==n&&"reactions" in m&&(m.reactions||[]).length>0&&m.absoluteBoundingBox&&overlaps(m.absoluteBoundingBox,box)).length)){
  report.skipped++;report.errors.push("Existing overlapping interaction: "+source.name+" / "+label);return;
 }
 let created=false;
 try{
  if(!n){n=figma.createRectangle();created=true;source.appendChild(n);n.setPluginData("reportFixLink",key);n.name="Report Fix · "+label;n.resize(w,h);n.x=x;n.y=y;n.fills=[{type:"SOLID",color:{r:1,g:1,b:1},opacity:0.01}];n.strokes=[];}
  await n.setReactionsAsync([{trigger:{type:"ON_CLICK"},actions:[{type:"NODE",destinationId:target.id,navigation:"NAVIGATE",transition:null,preserveScrollPosition:false}]}]);
  if(dest(n)!==target.id)throw Error("Failed link readback");
  report.added++;
 }catch(e){if(created&&n&&!n.removed)n.remove();report.skipped++;report.errors.push(source.name+" / "+label+": "+String(e?.message||e));}
}
async function run(){
 const page=getPage();await page.loadAsync();
 const old={};for(const [key,name] of Object.entries(names))old[key]=findFrame(page,name);
 // Resolve all existing detail frames before touching the document.
 const frames=REPORTS.map(r=>findFrame(page,r.name,false));
 const ids=new Set(frames.filter(Boolean).map(n=>n.id));
 const bottom=Math.max(0,...page.children.filter(n=>!ids.has(n.id)).map(n=>n.y+n.height))+220;
 await figma.setCurrentPageAsync(page);
 const report={created:0,added:0,kept:0,skipped:0,errors:[]};
 for(let i=0;i<REPORTS.length;i++){
  const r=REPORTS[i];let f=frames[i];
  if(!f){f=figma.createNodeFromSvg(r.svg);page.appendChild(f);f.name=r.name;f.setPluginData("reportFixAsset",r.key);f.x=old.dashboard.x+i*1600;f.y=bottom;frames[i]=f;report.created++;}
  post("status",{message:"Connecting "+r.title+"…"});
  await link(old.results,f,"View "+r.title,1180,r.sourceY,204,52,report);
  await link(f,old.results,"Back to test results",286,784,280,52,report);
  for(const [label,key,y] of nav)await link(f,old[key],"Sidebar "+label,16,y-30,216,50,report);
  await link(f,old.support,"Help & support card",25,800,198,44,report);
 }
 page.selection=[];figma.viewport.scrollAndZoomIntoView([old.results,...frames]);
 post("done",{report});
}
figma.showUI(__html__,{width:365,height:350,themeColors:true});
figma.ui.onmessage=async msg=>{
 if(active)return;
 if(msg?.type==="close"){figma.closePlugin();return;}
 if(msg?.type!=="run")return;
 active=true;post("busy",{});
 try{await run();}
 catch(e){post("error",{message:String(e?.message||e)});}
 finally{active=false;post("idle",{});}
};
