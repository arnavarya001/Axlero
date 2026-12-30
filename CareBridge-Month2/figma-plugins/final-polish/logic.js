/* CareBridge Final Polish: native Figma development plugin. No network.
   Original frames and existing prototype reactions never removed. */
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,"");
const PALETTE={"brand/primary":"#12665E","brand/deep":"#173B4A","text/primary":"#172C39","text/secondary":"#4F626D","surface/canvas":"#F3F7F8","surface/white":"#FFFFFF","surface/quiet":"#F8FAFB","surface/teal":"#E0F1EE","surface/info":"#E5EFF8","border/default":"#CBD9DD","border/strong":"#718790","state/warning":"#82510B","state/warning-bg":"#FFF0D7","state/error":"#A52B36","state/error-bg":"#FCE9EB","state/disabled":"#E1E8EA","video/dark":"#122B36","video/preview":"#245566"};
const SPACING=[4,8,12,16,24,32,40,48,52];const RADII=[8,10,12,16,24];
const rgb=h=>({r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255});
const hex=c=>"#"+[c.r,c.g,c.b].map(v=>Math.round(v*255).toString(16).padStart(2,"0")).join("").toUpperCase();
const rev=Object.fromEntries(Object.entries(PALETTE).map(([k,v])=>[v,k]));
const colorKeys=Object.keys(PALETTE);
const p=(type,extra={})=>figma.ui.postMessage({type,...extra});
const status=message=>p("status",{message});
const err=e=>String(e?.message||e);
const all=(node,pred=()=>true)=>[node,...("findAll" in node?node.findAll(pred):[])].filter(pred);
function* visibleTree(n){if(!n.visible)return;yield n;if("children" in n)for(const child of n.children)yield* visibleTree(child);}
const screenName=i=>String(i).padStart(2,"0")+" · "+SCREEN_NAMES[i-1];
const interactions=n=>"reactions" in n && Array.isArray(n.reactions)?n.reactions:[];
const qid="cbPolishV1";
const expectedFile="jvgWsWTPXvlxwqhKFkyjUb";
let busy=false,vm={},styles={},masters={},fontFamily="Inter",fontStyles={normal:"Regular",medium:"Medium",bold:"Bold",semi:"Semi Bold"};
function page(){const a=figma.root.children.filter(n=>norm(n.name)==="0405designsystemui");if(a.length!==1)throw Error("Open the CareBridge original group file (04–05 · Design System & UI)."); return a[0];}
function framesOn(pg,required=23){const frames={};for(let i=1;i<=26;i++){const a=pg.children.filter(n=>norm(n.name)===norm(screenName(i)));if(a.length>1)throw Error("Duplicate screen: "+screenName(i));if(a.length===1){const n=a[0];if(n.type!=="FRAME"||n.locked||!n.visible||Math.abs(n.width-1440)>2||Math.abs(n.height-900)>2)throw Error("Unexpected frame: "+n.name);frames[i]=n;}else if(i<=required)throw Error("Missing screen: "+screenName(i));}return frames;}
function requireOriginal(){if(figma.fileKey&&figma.fileKey!==expectedFile)throw Error("This is not the original Axlero file. Close the plugin and open CareBridge – Month 2 | Axlero Group 1.");if(/personal backup/i.test(figma.root.name))throw Error("Do not run in the private backup.");}
async function fonts(){const available=await figma.listAvailableFontsAsync();const candidates=["Inter","Arial"];for(const family of candidates){const av=new Set(available.filter(f=>f.fontName.family===family).map(f=>f.fontName.style));const regular=av.has("Regular")?"Regular":av.has("Normal")?"Normal":null;const bold=av.has("Bold")?"Bold":null;if(regular&&bold){fontFamily=family;fontStyles={normal:regular,medium:av.has("Medium")?"Medium":regular,semi:av.has("Semi Bold")?"Semi Bold":av.has("Semibold")?"Semibold":bold,bold};await Promise.all([...new Set(Object.values(fontStyles))].map(style=>figma.loadFontAsync({family,style})));return;}}throw Error("Inter or Arial font is unavailable.");}
async function foundation(){
 const collections=await figma.variables.getLocalVariableCollectionsAsync();
 let c=collections.find(x=>x.name==="CareBridge · Native tokens");if(!c)c=figma.variables.createVariableCollection("CareBridge · Native tokens");
 const mode=c.defaultModeId||c.modes[0].modeId;
 const existing=(await figma.variables.getLocalVariablesAsync()).filter(v=>v.variableCollectionId===c.id);
 const ensure=(name,type,value,scope)=>{
  let v=existing.find(e=>e.name===name);
  if(v&&v.resolvedType!==type)throw Error("Existing token type conflict: "+name);
  if(!v){v=figma.variables.createVariable(name,c,type);v.setValueForMode(mode,value);v.scopes=scope;try{v.setVariableCodeSyntax("WEB","var(--cb-"+name.replace(/\//g,"-")+")");}catch(_){}}
  vm[name]=v;return v;
 };
 for(const [name,h] of Object.entries(PALETTE))ensure(name,"COLOR",rgb(h),["FRAME_FILL","SHAPE_FILL","TEXT_FILL","STROKE_COLOR"]);
 for(const x of SPACING)ensure("spacing/"+x,"FLOAT",x,["GAP","WIDTH_HEIGHT"]);
 for(const x of RADII)ensure("radius/"+x,"FLOAT",x,["CORNER_RADIUS"]);
 const ts=await figma.getLocalTextStylesAsync();
 for(const [key,size,weight] of [["Body",16,"normal"],["Label",16,"semi"],["Caption",14,"normal"],["Heading",24,"bold"],["Title",32,"bold"]]){
  const name="CareBridge/Native/"+key;let s=ts.find(n=>n.name===name);
  if(!s){s=figma.createTextStyle();s.name=name;s.fontName={family:fontFamily,style:fontStyles[weight]};s.fontSize=size;s.lineHeight={unit:"AUTO"};}
  styles[key]=s;
 }
 return {id:c.id,tokens:Object.keys(vm).length,styles:Object.keys(styles).length};
}
function paint(key){let raw={type:"SOLID",color:rgb(PALETTE[key])};return vm[key]?figma.variables.setBoundVariableForPaint(raw,"color",vm[key]):raw;}
function fill(n,key){n.fills=[paint(key)];}
function stroke(n,key,w=1){n.strokes=[paint(key)];n.strokeWeight=w;n.strokeAlign="INSIDE";}
function bindNumber(n,property,key){try{if(vm[key])n.setBoundVariable(property,vm[key]);}catch(_){}}
function radius(n,r=12){n.cornerRadius=r;bindNumber(n,"cornerRadius","radius/"+r);}
function layout(n,axis="VERTICAL",gap=12,pad=0){
 n.layoutMode=axis;n.primaryAxisSizingMode="AUTO";n.counterAxisSizingMode="AUTO";
 n.itemSpacing=gap;n.paddingTop=n.paddingBottom=n.paddingLeft=n.paddingRight=pad; 
 bindNumber(n,"itemSpacing","spacing/"+gap);for(const side of ["Top","Bottom","Left","Right"])bindNumber(n,"padding"+side,"spacing/"+pad);
 return n;
}
function fixed(n,w,h){n.primaryAxisSizingMode="FIXED";n.counterAxisSizingMode="FIXED";n.resize(w,h);}
function f(name,axis="VERTICAL",gap=12,pad=0,bg=null){const n=figma.createFrame();n.name=name;n.fills=[];layout(n,axis,gap,pad);if(bg)fill(n,bg);return n;}
function c(name,axis="VERTICAL",gap=12,pad=0,bg=null){const n=figma.createComponent();n.name=name;n.fills=[];layout(n,axis,gap,pad);if(bg)fill(n,bg);return n;}
function t(value,size=16,weight="normal",color="text/primary",style=null){const n=figma.createText();n.name="Label";n.fontName={family:fontFamily,style:fontStyles[weight]};n.fontSize=size;n.characters=value;n.textAutoResize="WIDTH_AND_HEIGHT";if(style&&styles[style])n.setPluginData(qid,"style:"+style);fill(n,color);return n;}
function put(parent,...nodes){for(const node of nodes)parent.appendChild(node);return parent;}
function line(parent,text,size=16,weight="normal",color="text/primary",style=null){const n=t(text,size,weight,color,style);parent.appendChild(n);return n;}
function wrapText(n,w){n.textAutoResize="HEIGHT";n.resize(w,n.height);}
function labelProp(comp,txt){try{const key=comp.addComponentProperty("Label","TEXT",txt.characters);txt.componentPropertyReferences={characters:key};}catch(_){}}
function center(n){n.primaryAxisAlignItems="CENTER";n.counterAxisAlignItems="CENTER";return n;}
const variantTheme={Primary:["brand/primary","surface/white",null],Secondary:["surface/white","brand/primary","brand/primary"],Critical:["state/error","surface/white",null],Quiet:["surface/quiet","text/primary","border/default"],Disabled:["state/disabled","text/secondary",null],Hover:["brand/deep","surface/white",null],Focus:["surface/white","brand/primary","border/strong"]};
function iconNode(id){const svg=ICONS[id];if(!svg)return null;const n=figma.createNodeFromSvg(svg);n.name="Icon";n.resize(24,24);return n;}
function buttonMaster(style,ico=null,h=52,fs=16,r=10){
 const key=[style,ico||"none",h,fs,r].join("|");if(masters[key])return masters[key];
 const theme=variantTheme[style];const n=c("CareBridge/Button/"+style+(ico?" / Icon "+ico:"")+" / "+h,"HORIZONTAL",8,16,theme[0]);n.description="Reusable "+style.toLowerCase()+" action. Edit the label in an instance. Fixed height; flexible width.";center(n);radius(n,r);if(theme[2])stroke(n,theme[2],style==="Focus"?2:1);
 if(ico){const i=iconNode(ico);if(i)n.appendChild(i);}
 const label=t("Continue",fs,"semi",theme[1],fs===16?"Label":null);n.appendChild(label);labelProp(n,label);fixed(n,240,h);n.clipsContent=false;n.setPluginData(qid,"button:"+key);masters[key]=n;return n;
}
function labelOf(n){return n.findOne(v=>v.type==="TEXT"&&v.name==="Label");}
async function instButton(master,label,w,h){
 const ins=master.createInstance();const txt=labelOf(ins);
 const props=ins.componentProperties||{};const key=Object.keys(props).find(k=>k.startsWith("Label#")&&props[k].type==="TEXT");
 if(key)ins.setProperties({[key]:label});else if(txt&&txt.type==="TEXT"){const font=txt.fontName;if(font!==figma.mixed)await figma.loadFontAsync(font);txt.characters=label;}
 ins.resize(w,h);return ins;
}
function addVariantSet(pg,name,variants,x,y){
 for(const v of variants)pg.appendChild(v);
 let set=figma.combineAsVariants(variants,pg);set.name=name;set.description="Native variants; use instances from Assets.";
 let xx=16,maxH=0;for(const v of variants){v.x=xx;v.y=16;xx+=v.width+18;maxH=Math.max(maxH,v.height);}
 set.resize(xx,maxH+32);set.x=x;set.y=y;set.setPluginData(qid,"set:"+name);return set;
}
function pill(name,label,fg,bg){const n=c(name,"HORIZONTAL",8,8,bg);center(n);radius(n,16);fixed(n,136,40);let tt=t(label,14,"semi",fg);n.appendChild(tt);labelProp(n,tt);return n;}
function field(name,variant,hint,state){const n=c(name,"VERTICAL",8,12,"surface/white");radius(n,12);stroke(n,state==="Error"?"state/error":state==="Focus"?"brand/primary":"border/strong",state==="Focus"?2:1);fixed(n,360,100);line(n,"Your concern",16,"semi","text/primary","Label");let a=line(n,hint,16,"normal",state==="Error"?"state/error":"text/secondary","Body");labelProp(n,a);if(state==="Error")line(n,"Please complete this field.",14,"normal","state/error","Caption");return n;}
function card(name,title,sub,desc,action){const n=c(name,"VERTICAL",12,20,"surface/white");radius(n,16);stroke(n,"border/default");fixed(n,350,194);line(n,title,20,"bold");line(n,sub,16,"normal","text/secondary","Body");line(n,desc,14,"normal","text/secondary","Caption");if(action)line(n,action,16,"semi","brand/primary","Label");return n;}
function rowCard(name,title,sub,tag){const n=c(name,"HORIZONTAL",16,16,"surface/white");radius(n,12);stroke(n,"border/default");fixed(n,480,88);n.counterAxisAlignItems="CENTER";const content=f("Details","VERTICAL",4,0);line(content,title,16,"semi","text/primary","Label");line(content,sub,14,"normal","text/secondary","Caption");put(n,content);content.layoutSizingHorizontal="FILL";line(n,tag,16,"semi","brand/primary","Label");return n;}
function step(name,label,num,active){const n=c(name,"HORIZONTAL",12,12,active?"brand/primary":"surface/white");radius(n,10);if(!active)stroke(n,"border/strong");fixed(n,240,54);n.counterAxisAlignItems="CENTER";const badge=f("Step number","HORIZONTAL",0,0,active?"surface/white":"surface/teal");center(badge);radius(badge,16);fixed(badge,32,32);line(badge,num,16,"bold","brand/primary");put(n,badge);line(n,label,16,"semi",active?"surface/white":"text/secondary","Label");return n;}
function alert(name,title,body,tone){const bg=tone==="Error"?"state/error-bg":tone==="Warning"?"state/warning-bg":"surface/info";const fg=tone==="Error"?"state/error":tone==="Warning"?"state/warning":"brand/deep";const n=c(name,"VERTICAL",8,16,bg);radius(n,12);fixed(n,500,106);line(n,title,18,"bold",fg);line(n,body,16,"normal","text/primary","Body");return n;}
function dateCell(name,text,sel){const n=c(name,"HORIZONTAL",0,0,sel?"brand/primary":"surface/quiet");radius(n,10);if(!sel)stroke(n,"border/strong");center(n);fixed(n,48,48);line(n,text,16,"semi",sel?"surface/white":"text/primary","Label");return n;}
function paletteCheck(){
 const l=h=>{const v=Object.values(rgb(h)).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2];};
 const pairs=[["surface/white","brand/primary"],["text/primary","surface/canvas"],["text/secondary","surface/white"],["brand/primary","surface/teal"],["state/error","state/error-bg"],["state/warning","state/warning-bg"],["brand/deep","surface/info"],["border/strong","surface/white"]];
 return pairs.map(([a,b],i)=>{const x=l(PALETTE[a]),y=l(PALETTE[b]);const ratio=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);return {foreground:a,background:b,ratio:Number(ratio.toFixed(2)),threshold:i===7?3:4.5,pass:ratio>=(i===7?3:4.5)};});
}
async function library(pg,x,y){
 const existing=pg.children.find(n=>n.getPluginData(qid)==="native-review");if(existing)return {review:existing,existing:true,sets:0,components:0};
 const components=[],sets=[];let yy=y;
 const addSet=(name,variants)=>{const set=addVariantSet(pg,name,variants,x,yy);yy+=set.height+70;sets.push(set);components.push(...variants);return set;};
 const bvs=["Primary","Secondary","Critical","Disabled","Hover","Focus"].map(st=>{const n=buttonMaster(st);n.name="Style="+st;return n;});
 addSet("CareBridge / Button",bvs);
 addSet("CareBridge / Input",[field("State=Default","Describe your concern","Default"),field("State=Focus","Describe your concern","Focus"),field("State=Error","Required field missing","Error")]);
 addSet("CareBridge / Status",[pill("State=Confirmed","Confirmed","brand/primary","surface/teal"),pill("State=Waiting","Waiting","state/warning","state/warning-bg"),pill("State=Interrupted","Interrupted","state/error","state/error-bg")]);
 addSet("CareBridge / Date cell",[dateCell("State=Available","8",false),dateCell("State=Selected","9",true)]);
 addSet("CareBridge / Booking step",[step("State=Default","Date & time","2",false),step("State=Active","Date & time","2",true)]);
 addSet("CareBridge / Alert",[alert("Tone=Info","Good to know","Confirm details before booking.","Info"),alert("Tone=Warning","Doctor delayed","Your own appointment is still saved.","Warning"),alert("Tone=Error","Connection interrupted","Try again or use audio-only.","Error")]);
 const cards=[card("CareBridge / Doctor card","Dr. Riya Mehta","Cardiology · 12 years","Sat, 9 Jan · 10:30 AM","Available"),rowCard("CareBridge / Appointment row","Cardiology visit","Sat, 9 Jan · 10:30 AM","Confirmed"),rowCard("CareBridge / Test result row","Blood panel","Issued 20 Dec 2026","Available"),rowCard("CareBridge / Medication row","Prescription record","Discuss with your clinician","View details")];
 // Native date picker composed of reusable cell instances and seven-column rows.
 const calendar=c("CareBridge / Calendar","VERTICAL",8,16,"surface/white");radius(calendar,16);stroke(calendar,"border/default");line(calendar,"January 2027",24,"bold","text/primary","Heading");
 const cells=sets.find(s=>s.name==="CareBridge / Date cell").children;const normal=cells.find(n=>n.name==="State=Available"),selected=cells.find(n=>n.name==="State=Selected");
 const weekdays=f("Weekdays","HORIZONTAL",8,0);for(const d of ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]){const box=f(d,"HORIZONTAL",0,0);center(box);fixed(box,48,32);line(box,d,14,"semi","text/secondary");put(weekdays,box);}put(calendar,weekdays);
 for(let week=0;week<5;week++){const rr=f("Week "+(week+1),"HORIZONTAL",8,0);for(let day=0;day<7;day++){const value=week*7+day-3;if(value<1||value>31){const empty=f("Empty","HORIZONTAL",0,0);fixed(empty,48,48);put(rr,empty);continue;}const cell=(value===9?selected:normal).createInstance();const tx=labelOf(cell);if(tx){tx.characters=String(value);}put(rr,cell);}put(calendar,rr);}cards.push(calendar);
 const controls=c("CareBridge / Video controls","HORIZONTAL",12,12,"surface/white");radius(controls,12);put(controls,await instButton(bvs[1],"Mute mic",152,52),await instButton(bvs[1],"Video off",152,52),await instButton(bvs[1],"Chat",120,52),await instButton(bvs[2],"End call",152,52));cards.push(controls);
 for(const n of cards){pg.appendChild(n);n.x=x;n.y=yy;yy+=n.height+68;n.description="Reusable native CareBridge component.";n.setPluginData(qid,"component:"+n.name);components.push(n);}
 const review=f("CareBridge · Native Components & QA","VERTICAL",24,32,"surface/canvas");review.x=x+Math.max(...sets.map(n=>n.width),800)+160;review.y=y;review.setPluginData(qid,"native-review");review.clipsContent=false;
 line(review,"CareBridge / editable component library",32,"bold","text/primary","Title");line(review,"Native components, variants, instances, Auto Layout and bound tokens. Original prototype preserved.",16,"normal","text/secondary","Body");
 for(const set of sets){line(review,set.name,20,"bold");const rr=f(set.name,"HORIZONTAL",12,0);for(const v of set.children){const inst=v.createInstance();put(rr,inst);}put(review,rr);}
 line(review,"Medical components",24,"bold","text/primary","Heading");for(const n of cards)put(review,n.createInstance());
 line(review,"Contrast samples — calculated from design tokens",24,"bold","text/primary","Heading");for(const item of paletteCheck())line(review,item.foreground+" / "+item.background+"   "+item.ratio+":1   "+(item.pass?"PASS":"REVIEW"),16,"semi",item.pass?"brand/primary":"state/error");
 line(review,"Manual review still required: actual contrast of every screen, keyboard focus, larger text, usability and screen-reader behavior.",16,"normal","text/secondary","Body");
 pg.appendChild(review);return {review,existing:false,sets:sets.length,components:components.length};
}
function bindPaints(node,report){
 if(node.getPluginData(qid).startsWith("instance:"))return;
 if(node.type==="INSTANCE")return; // Native main component owns its paint.
 if(node.locked||!node.visible)return;
 if(interactions(node).length===0&&!/^CareBridge link|^Report Fix ·/.test(node.name)){
  for(const field of ["fills","strokes"]){
   try{if(!(field in node))continue;const arr=node[field];if(!Array.isArray(arr)||!arr.length)continue;
   let changed=false;const next=arr.map(paintObj=>{
    if(paintObj.type!=="SOLID"||paintObj.visible===false||paintObj.boundVariables?.color||paintObj.opacity!==undefined&&paintObj.opacity<.999)return paintObj;
    const key=rev[hex(paintObj.color)];if(!key||!vm[key])return paintObj;
    changed=true;return figma.variables.setBoundVariableForPaint(paintObj,"color",vm[key]);
   });if(changed){node[field]=next;report.boundPaintLayers++;}}catch(e){report.paintWarnings++;}
  }
 }
 if("children" in node)for(const child of node.children)bindPaints(child,report);
}
const close=(a,b,t=2)=>Math.abs(a-b)<=t;
function matchesBox(n,b,frame,tol=2){
 const bb=n.absoluteBoundingBox,fb=frame.absoluteBoundingBox;if(!bb||!fb)return false;
 return close(bb.x-fb.x,b.x,tol)&&close(bb.y-fb.y,b.y,tol)&&close(bb.width,b.w,tol)&&close(bb.height,b.h,tol);
}
function insideBox(n,b,frame,tol=3){const bb=n.absoluteBoundingBox,fb=frame.absoluteBoundingBox;if(!bb||!fb)return false;return bb.x>=fb.x+b.x-tol&&bb.y>=fb.y+b.y-tol&&bb.x+bb.width<=fb.x+b.x+b.w+tol&&bb.y+bb.height<=fb.y+b.y+b.h+tol;}
const clean=s=>String(s).replace(/\s+/g," ").trim();
function safeTree(n){return !n.locked&&n.visible&&all(n).every(x=>!x.locked&&x.visible&&!interactions(x).length&&x.type!=="INSTANCE"&&x.type!=="COMPONENT");}
function locateButton(frame,b){
 const children=frame.children;
 const matches=children.filter(n=>n.type==="GROUP"||n.type==="FRAME").filter(n=>matchesBox(n,b,frame)&&safeTree(n)&&n.findAll(x=>x.type==="TEXT").length===1&&clean(n.findOne(x=>x.type==="TEXT")?.characters)===clean(b.label));
 if(matches.length===1)return matches;
 // Many imported SVG groups are flattened: require exact background rectangle + one matching label.
 const backgrounds=children.filter(n=>n.type==="RECTANGLE"||n.type==="VECTOR").filter(n=>safeTree(n)&&matchesBox(n,b,frame)&&Array.isArray(n.fills)&&n.fills.some(p=>p.type==="SOLID"&&hex(p.color)===b.fill&&(p.opacity??1)>.99));
 const labels=children.filter(n=>n.type==="TEXT"&&safeTree(n)&&clean(n.characters)===clean(b.label)&&insideBox(n,b,frame));
 if(backgrounds.length!==1||labels.length!==1)return null;
 const start=children.indexOf(backgrounds[0]),end=children.indexOf(labels[0]);if(start<0||end<=start||end-start>12)return null;
 const members=children.slice(start,end+1);if(members.some(n=>!safeTree(n)||!insideBox(n,b,frame)))return null;
 if(members.filter(n=>n.type==="TEXT").length!==1)return null;
 if(!b.icon&&members.length!==2)return null;
 if(b.icon&&members.length<=2)return null;
 return members;
}
function styleFor(b){return b.fill==="#12665E"?"Primary":b.fill==="#A52B36"?"Critical":b.fill==="#F8FAFB"?"Quiet":"Secondary";}
async function adoptButtons(pg,frames,x,y,report){
 let xx=x,yy=y;const used=new Map();
 // Resolve pre-existing masters by exact plugin tag; no duplicate master on repeat.
 for(const n of pg.findAll(v=>v.type==="COMPONENT")){const tag=n.getPluginData(qid);if(tag.startsWith("button:"))masters[tag.slice(7)]=n;}
 for(let i=1;i<=23;i++){
  const frame=frames[i];if(frame.layoutMode!=="NONE"){report.skippedScreens.push(frame.name+" (existing layout preserved)");continue;}
  for(let j=0;j<(BUTTON_MATCHES[String(i)]||[]).length;j++){
   const b=BUTTON_MATCHES[String(i)][j],tag="instance:"+i+":"+j;
   if(frame.children.some(n=>n.getPluginData(qid)===tag)){report.existingInstances++;continue;}
   const originals=locateButton(frame,b);if(!originals){report.unmatchedButtons++;continue;}
   const style=styleFor(b),key=[style,b.icon||"none",b.h,b.fontSize,b.r].join("|");
   let m=masters[key];if(!m){m=buttonMaster(style,b.icon,b.h,b.fontSize,b.r);m.x=xx;m.y=yy;xx+=m.width+28;if(xx>x+1250){xx=x;yy+=90;}}
   let instance;
   try{
    instance=await instButton(m,b.label,b.w,b.h);const index=Math.max(...originals.map(n=>frame.children.indexOf(n)));
    frame.insertChild(index+1,instance);instance.name="Native button · "+b.label;instance.x=b.x;instance.y=b.y;instance.setPluginData(qid,tag);
    const lab=instance.findOne(n=>n.type==="TEXT"&&n.name==="Label");
    if(!lab||clean(lab.characters)!==clean(b.label)||!matchesBox(instance,b,frame,1)||lab.width>b.w-12-(b.icon?32:0))throw Error("Native button geometry differs");
    for(const o of originals)o.visible=false;
    report.adoptedButtons++; used.set(m.id,m);
   }catch(e){if(instance&&!instance.removed)instance.remove();for(const o of originals)if(!o.removed)o.visible=true;report.unmatchedButtons++;report.notes.push("Preserved "+frame.name+" / "+b.label+": "+err(e));}
  }
 }
 report.integratedMasters=used.size;
}
async function link(source,target){const a=interactions(source);if(a.length)return false;await source.setReactionsAsync([{trigger:{type:"ON_CLICK"},actions:[{type:"NODE",destinationId:target.id,navigation:"NAVIGATE",transition:null,preserveScrollPosition:false}]}]);return true;}
async function hotspot(container,target,name,x,y,w,h){const rect=figma.createRectangle();rect.name="Final Polish link · "+name;container.appendChild(rect);rect.resize(w,h);rect.x=x;rect.y=y;rect.fills=[{type:"SOLID",color:{r:1,g:1,b:1},opacity:.01}];rect.strokes=[];rect.setPluginData(qid,"hotspot");await link(rect,target);return rect;}
const EDGE=[
 {i:24,source:7,title:"No appointments",subtitle:"Your upcoming visits will appear here.",message:"You have no upcoming appointments",detail:"Find a clinician and choose a time that works for you. This is a fictional design scenario.",button:"Find a doctor",target:2,back:"Back to dashboard",backTarget:1,trigger:"Demo · No appointments"},
 {i:25,source:5,title:"Booking not confirmed",subtitle:"We could not confirm your requested visit.",message:"Your appointment was not booked",detail:"Return to the review step to retry. No real appointment or payment was made in this demo.",button:"Review and retry",target:5,back:"Choose another time",backTarget:3,trigger:"Demo · Booking failed"},
 {i:26,source:8,title:"Session timed out",subtitle:"The consultation connection has expired.",message:"Your session needs to be restarted",detail:"Return to your appointments or dashboard and join again. No actual consultation data is used.",button:"Return to appointments",target:7,back:"Back to dashboard",backTarget:1,trigger:"Demo · Session timeout"}
];
async function edgeScreen(pg,spec,frames,x,y,report){
 if(frames[spec.i])return;
 const root=f(screenName(spec.i),"VERTICAL",0,0,"surface/canvas");try{fixed(root,1440,900);root.x=x;root.y=y;root.setPluginData(qid,"edge:"+spec.i);root.clipsContent=true;
 const header=figma.createNodeFromSvg(HEADER);header.resize(1440,80);header.name="Header — CareBridge";put(root,header);
 const body=f("Body","HORIZONTAL",0,0,"surface/canvas");fixed(body,1440,820);put(root,body);
 const sidebar=figma.createNodeFromSvg(SIDEBAR);sidebar.resize(248,820);sidebar.name="Navigation sidebar";put(body,sidebar);
 const main=f("Main content","VERTICAL",24,38,"surface/canvas");fixed(main,1192,820);put(body,main);
 const context=line(main,"Patient portal / Appointments",14,"normal","text/secondary","Caption");
 line(main,spec.title,32,"bold","text/primary","Title");line(main,spec.subtitle,16,"normal","text/secondary","Body");
 const box=f("State card","VERTICAL",20,40,"surface/white");radius(box,16);stroke(box,"border/default");fixed(box,1116,410);box.counterAxisAlignItems="CENTER";box.primaryAxisAlignItems="CENTER";put(main,box);
 line(box,spec.message,28,"bold");const d=line(box,spec.detail,18,"normal","text/secondary");wrapText(d,820);d.textAlignHorizontal="CENTER";
 let primary=masters["Primary|none|52|16|10"]||buttonMaster("Primary");let secondary=masters["Secondary|none|52|16|10"]||buttonMaster("Secondary");const a=await instButton(primary,spec.button,360,52),b=await instButton(secondary,spec.back,360,52);put(box,a,b);
 await link(a,frames[spec.target]);await link(b,frames[spec.backTarget]);report.newLinks+=2;
 const nav=[[1,137],[2,195],[7,253],[12,311],[13,369],[14,427]];
 for(const [target,position] of nav){await hotspot(sidebar,frames[target],"Sidebar "+screenName(target),16,position-80,216,49);report.newLinks++;}
 line(main,"Design prototype · Fictional patient data",14,"normal","text/secondary","Caption");
 pg.appendChild(root);frames[spec.i]=root;report.edgeScreens++;bindPaints(root,report);
 }catch(e){if(!root.removed)root.remove();throw e;}
}
async function edgeEntry(s,frames,report){
 const source=frames[s.source],dest=frames[s.i];if(!dest)return;
 const tag="entry:"+s.i;if(source.children.some(n=>n.getPluginData(qid)===tag))return;
 if(source.layoutMode!=="NONE"){report.notes.push("Scenario entry not added in already auto-layout screen: "+source.name);return;}
 // Bottom-left reserved area on 05/07/08. Avoid overlap with visible text/control layers.
 const b={x:500,y:846,w:370,h:44};const fb=source.absoluteBoundingBox;
 function overlaps(n){if(!n.visible||!fb||!n.absoluteBoundingBox)return false;const a=n.absoluteBoundingBox;const x=a.x-fb.x,y=a.y-fb.y;return x<b.x+b.w&&x+a.width>b.x&&y<b.y+b.h&&y+a.height>b.y&&a.width<1100&&a.height<400;}
 if(source.children.some(overlaps)){report.notes.push("Scenario entry space occupied on "+source.name+". New screen still available on canvas.");return;}
 const m=masters["Secondary|none|52|16|10"]||buttonMaster("Secondary");const ins=await instButton(m,s.trigger,b.w,b.h);try{source.appendChild(ins);ins.x=b.x;ins.y=b.y;ins.name=s.trigger;ins.setPluginData(qid,tag);await link(ins,dest);report.newLinks++;}catch(e){if(!ins.removed)ins.remove();report.notes.push("Could not add entry on "+source.name+": "+err(e));}
}
function audit(frames){
 const byId=new Map(Object.values(frames).map(f=>[f.id,f]));const adjacency=new Map();let links=0,bad=[],small=0,instanceCount=0,autoLayoutCount=0,smallText=0;
 for(const frame of Object.values(frames)){let targets=[];for(const n of visibleTree(frame)){if(n.type==="INSTANCE")instanceCount++;if("layoutMode" in n&&n.layoutMode!=="NONE")autoLayoutCount++;if(n.type==="TEXT"&&typeof n.fontSize==="number"&&n.fontSize<16)smallText++;for(const r of interactions(n)){links++;if(n.width<44||n.height<44)small++;for(const a of r.actions||[r.action])if(a?.type==="NODE"&&a.navigation==="NAVIGATE"){if(a.destinationId&&byId.has(a.destinationId))targets.push(a.destinationId);else bad.push(frame.name+" / "+n.name);}}}adjacency.set(frame.id,targets);}
 const visited=new Set(),queue=frames[1]?[frames[1].id]:[];while(queue.length){const id=queue.shift();if(visited.has(id))continue;visited.add(id);for(const v of adjacency.get(id)||[])if(!visited.has(v))queue.push(v);}
 return {screens:Object.keys(frames).length,links,invalidTargets:bad,reachable:visited.size,unreachable:Object.values(frames).filter(n=>!visited.has(n.id)).map(n=>n.name),smallInteractiveTargets:small,textLayersBelow16:smallText,instances:instanceCount,autoLayoutNodes:autoLayoutCount,contrast:paletteCheck()};
}
async function addHandoff(report){
 const pg=figma.root.children.find(n=>norm(n.name)==="0607prototypehandoff");if(!pg){report.notes.push("Handoff page not detected; see the included handoff README.");return;}
 await pg.loadAsync();if(pg.children.some(n=>n.getPluginData(qid)==="handoff")){report.handoff="Existing final-polish board retained";return;}
 const board=f("03 · Final polish & validation","VERTICAL",24,32,"surface/canvas");try{
 board.setPluginData(qid,"handoff");fixed(board,1050,820);board.clipsContent=false;
 line(board,"Final polish / developer handoff",32,"bold","text/primary","Title");
 line(board,"CareBridge · Current implementation checkpoint",16,"normal","text/secondary","Body");
 const metrics=f("Current Figma audit","VERTICAL",10,20,"surface/white");radius(metrics,16);fixed(metrics,986,160);put(board,metrics);
 line(metrics,report.audit.screens+" screens · "+report.audit.links+" interactions · "+report.audit.reachable+" reachable from Dashboard",22,"bold");
 line(metrics,"Missing navigation targets: "+report.audit.invalidTargets.length+" · Small click targets (<44 px): "+report.audit.smallInteractiveTargets,16,"normal","text/secondary");
 line(metrics,"New native components, variants, text styles and local design tokens are on the Design System & UI page.",16,"normal","text/secondary");
 const flows=f("Additional routes","VERTICAL",12,20,"surface/white");radius(flows,16);fixed(flows,986,194);put(board,flows);
 line(flows,"Additional prototype scenarios",24,"bold");
 line(flows,"My appointments → No appointments → Find a doctor / Dashboard",16,"normal");
 line(flows,"Review booking → Booking failed → Review again / Choose another time",16,"normal");
 line(flows,"Waiting room → Session timeout → Appointments / Dashboard",16,"normal");
 const validation=f("Validation status","VERTICAL",12,20,"surface/white");radius(validation,16);fixed(validation,986,260);put(board,validation);
 line(validation,"Still to be verified by the team",24,"bold");
 line(validation,"• Real usability sessions with 2–3 participants; record observations and fixes.",16,"normal");
 line(validation,"• Inspect text, focus indicators, contrast, keyboard and screen-reader requirements.",16,"normal");
 line(validation,"• Test every prototype route and all edge states after this plugin runs.",16,"normal");
 line(validation,"• Keep an authentic named version and upload the handoff assets to the team repository.",16,"normal");
 line(validation,"Prototype only — no real clinical service or patient data.",16,"semi","state/error");
 pg.appendChild(board);board.x=Math.max(0,...pg.children.filter(n=>n!==board).map(n=>n.x+n.width))+180;board.y=0;report.handoff="Added current final-polish board";
 }catch(e){if(!board.removed)board.remove();report.notes.push("Handoff board could not be added: "+err(e));}
}
async function scan(){requireOriginal();const pg=page();await pg.loadAsync();const frames=framesOn(pg);return audit(frames);}
async function run(adopt){
 requireOriginal();const pg=page();await pg.loadAsync();const frames=framesOn(pg);await figma.setCurrentPageAsync(pg);
 const report={boundPaintLayers:0,paintWarnings:0,adoptedButtons:0,existingInstances:0,unmatchedButtons:0,skippedScreens:[],integratedMasters:0,edgeScreens:0,newLinks:0,notes:[]};
 status("Loading fonts and native design tokens…");await fonts();report.foundation=await foundation();
 let right=Math.max(0,...pg.children.map(n=>n.x+n.width))+220, top=Math.min(0,...pg.children.map(n=>n.y));
 status("Building reusable component sets and Auto Layout specimens…");const lib=await library(pg,right,top);report.library={newSets:lib.sets,newComponents:lib.components,alreadyPresent:lib.existing};
 // Reload existing main buttons on reruns before edges.
 for(const n of pg.findAll(v=>v.type==="COMPONENT")){const tag=n.getPluginData(qid);if(tag.startsWith("button:"))masters[tag.slice(7)]=n;}
 right=Math.max(0,...pg.children.map(n=>n.x+n.width))+220;
 if(adopt){status("Integrating exact-match buttons; keeping original layers hidden as a fallback…");await adoptButtons(pg,frames,right,top,report);}
 status("Binding existing visible colors to CareBridge variables…");for(const frame of Object.values(frames))bindPaints(frame,report);
 const kit=pg.children.find(n=>norm(n.name)==="carebridgemedicaluikit");if(kit)bindPaints(kit,report);
 const edgeY=Math.max(...Object.values(frames).map(n=>n.y+n.height))+180, edgeX=frames[1].x;
 status("Adding three missing edge case screens and navigation…");
 for(const [j,s] of EDGE.entries())await edgeScreen(pg,s,frames,edgeX+j*1600,edgeY,report);
 for(const s of EDGE)await edgeEntry(s,frames,report);
 status("Applying native text styles and auditing prototype…");
 report.styledText=0;report.styleWarnings=0;for(const n of pg.findAll(v=>v.type==="TEXT"&&v.getPluginData(qid).startsWith("style:"))){let ancestor=n.parent,insideInstance=false;while(ancestor&&ancestor.type!=="PAGE"){if(ancestor.type==="INSTANCE"){insideInstance=true;break;}ancestor=ancestor.parent;}if(insideInstance)continue;const style=styles[n.getPluginData(qid).slice(6)];if(style&&n.fontSize===style.fontSize&&n.fontName.family===style.fontName.family&&n.fontName.style===style.fontName.style){try{await n.setTextStyleIdAsync(style.id);report.styledText++;}catch(e){report.styleWarnings++;}}}
 report.audit=audit(frames);report.font=fontFamily;try{await addHandoff(report);}catch(e){report.notes.push("Handoff page could not be loaded: "+err(e));}
 figma.currentPage.selection=[lib.review];figma.viewport.scrollAndZoomIntoView([lib.review]);return report;
}
figma.showUI(__html__,{width:460,height:670,themeColors:true});
figma.ui.onmessage=async msg=>{
 if(busy)return;
 if(msg?.type==="close"){figma.closePlugin();return;}
 busy=true;p("busy",{});
 try{
  if(msg?.type==="scan"){p("scan",{report:await scan()});}
  else if(msg?.type==="run"){p("done",{report:await run(msg.adopt===true)});}
  else if(msg?.type==="version"){requireOriginal();if(!figma.saveVersionHistoryAsync)throw Error("Named version API unavailable; use Show version history manually.");const v=await figma.saveVersionHistoryAsync("[Week 4] Final Polish","Native UI kit, prototype edge scenarios and current audit; manual accessibility and usability testing remain.");p("version",{message:"Current checkpoint saved.",version:v});}
 }catch(e){p("error",{message:err(e)});}finally{busy=false;p("idle",{});}
};
