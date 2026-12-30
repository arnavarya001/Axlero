/* Run: node TEST_LOCAL.cjs. Mock API only; does not open or modify Figma. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const code=fs.readFileSync(path.join(__dirname,'code.js'),'utf8');
let id=1;
class N {
 constructor(type,name,w=1440,h=900){Object.assign(this,{id:String(id++),type,name,width:w,height:h,x:0,y:0,rotation:0,layoutMode:'NONE',visible:true,locked:false,children:[],data:{},reactions:[]});}
 appendChild(n){if(n.parent)n.parent.children=n.parent.children.filter(v=>v!==n);this.children.push(n);n.parent=this;}
 setPluginData(k,v){this.data[k]=v;}
 getPluginData(k){return this.data[k]||'';}
 findAll(pred){return this.children.flatMap(c=>[...(pred(c)?[c]:[]),...c.findAll(pred)]);}
 resize(w,h){this.width=w;this.height=h;}
 async setReactionsAsync(r){this.reactions=structuredClone(r);}
 remove(){this.parent.children=this.parent.children.filter(x=>x!==this);this.removed=true;}
 async loadAsync(){}
}
function mock({duplicate=false,wrongSize=false,manual=false,missing=false}={}){
 const ui=new N('PAGE','04–05 · Design System & UI'),doc=new N('PAGE','06–07 · Prototype & Handoff'),research=new N('PAGE','01–03 · Research & Wireframes');
 ui.flowStartingPoints=[];doc.flowStartingPoints=[];research.flowStartingPoints=[];
 const root=new N('DOCUMENT','CareBridge – Axlero');
 for(const p of [ui,doc,research])root.appendChild(p);
 const posts=[];
 const figma={
  root,currentPage:ui,ui:{postMessage:m=>posts.push(m)},viewport:{scrollAndZoomIntoView(){}},
  async setCurrentPageAsync(p){this.currentPage=p;},
  createNodeFromSvg(svg){const n=new N('FRAME','SVG',Number(svg.match(/<svg[^>]* width="([^"]+)"/)[1]),Number(svg.match(/<svg[^>]* height="([^"]+)"/)[1]));this.currentPage.appendChild(n);return n;},
  createRectangle(){const n=new N('RECTANGLE','Rectangle',100,100);this.currentPage.appendChild(n);return n;},
  showUI(){},closePlugin(){}
 };
 const context=vm.createContext({figma,__html__:'',console});
 const assets=vm.runInNewContext(code.split('/* CareBridge Auto Designer')[0]+'\nASSETS');
 for(const a of assets.filter(a=>a.kind!=='board'&&!(missing&&a.key==='s20'))){
  const n=new N('FRAME',a.base+' 1',a.w,a.h);
  n.x=100;n.y=100;ui.appendChild(n);
  if(a.key==='s1'&&wrongSize)n.width=1000;
  if(a.key==='s1'&&manual){let custom=new N('RECTANGLE','User link');custom.reactions=[{trigger:{type:'ON_CLICK'},actions:[{type:'NODE',destinationId:'manual',navigation:'NAVIGATE'}]}];n.appendChild(custom);}
  if(a.key==='s1'&&duplicate)ui.appendChild(new N('FRAME',a.base+' 2',a.w,a.h));
 }
 const other=new N('FRAME','Existing design foundations',1000,600);other.x=-200;other.y=-200;ui.appendChild(other);
 const original=ui.children.map(n=>n.id);
 research.appendChild(new N('FRAME','Original research'));
 return {figma,ui,doc,research,other,original,posts,context};
}
const last=(p,type)=>p.filter(m=>m.type===type).at(-1);
const collision=(a,b)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;
(async()=>{
 const m=mock(); vm.runInContext(code,m.context); await m.figma.ui.onmessage({type:"scan"});
 assert.equal(last(m.posts,'scan').summary.screens,20);
 assert.equal(last(m.posts,'scan').summary.kit,true);
 assert.equal(last(m.posts,'scan').summary.boards,0);
 await m.figma.ui.onmessage({type:'build'});
 let r=last(m.posts,'done').report;
 assert.equal(r.arranged,23);assert.equal(r.imported,2);assert.equal(r.added,137);assert.equal(r.skipped,0);assert.equal(r.flow,true);
 const all=m.ui.children;
 assert.equal(all.length,22);
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)assert(!collision(all[i],all[j]),'overlap: '+all[i].name+' '+all[j].name);
 assert.equal(m.other.x,-200);assert.equal(m.other.y,-200);
 assert.equal(m.research.children.length,1);
 assert.equal(m.doc.children.length,2);
 const screens=all.filter(n=>/^s\d+$/.test(n.getPluginData('cbAsset')));
 assert.equal(screens.length,20);
 const dashboard=screens.find(n=>n.getPluginData('cbAsset')==='s1');
 assert.equal(m.ui.flowStartingPoints[0].nodeId,dashboard.id);
 let reachable=new Set([dashboard.id]);
 while(true){let count=reachable.size;for(const n of screens.filter(s=>reachable.has(s.id)))for(const h of n.children)for(const reaction of h.reactions)for(const act of reaction.actions)reachable.add(act.destinationId);if(reachable.size===count)break;}
 assert.equal(reachable.size,20);
 for(const oid of m.original)assert(all.some(n=>n.id===oid),'an original was removed');
 await m.figma.ui.onmessage({type:'build'});
 r=last(m.posts,'done').report;
 assert.equal(r.imported,0);assert.equal(r.added,0);assert.equal(r.kept,137);assert.equal(r.skipped,0);
 assert.equal(m.ui.children.length,22);assert.equal(m.doc.children.length,2);
 console.log('PASS: 20-screen layout, 2 boards, 137 links, all 20 reachable; preserved originals; second run idempotent');
 for(const opts of [{duplicate:true},{wrongSize:true}]){
  const b=mock(opts);vm.runInContext(code,b.context);await new Promise(r=>setImmediate(r));const n=b.ui.children.length;
  await b.figma.ui.onmessage({type:'build'});
  assert(last(b.posts,'error'));assert.equal(b.ui.children.length,n);assert.equal(b.doc.children.length,0);
 }
 console.log('PASS: duplicate and modified frame safeguards stop before edits');
 const b=mock({manual:true,missing:true});vm.runInContext(code,b.context);await new Promise(r=>setImmediate(r));await b.figma.ui.onmessage({type:'build'});
 const q=last(b.posts,'done').report;assert.equal(q.imported,3);assert(q.skipped>0);assert(q.issues.some(x=>x.includes('manual interactions')));assert.equal(b.ui.children.filter(n=>/^s\d+$/.test(n.getPluginData('cbAsset'))).length,20);
 console.log('PASS: missing frame reconstructed, existing manual interaction preserved');
})().catch(e=>{console.error(e);process.exitCode=1;});
