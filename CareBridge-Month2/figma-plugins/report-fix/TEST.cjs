const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const code=fs.readFileSync(__dirname+'/code.js','utf8');
let i=0;
class N{
 constructor(type,name,w=1440,h=900){Object.assign(this,{id:String(++i),type,name,width:w,height:h,x:0,y:0,rotation:0,layoutMode:'NONE',locked:false,visible:true,children:[],data:{},reactions:[]});}
 appendChild(n){if(n.parent)n.parent.children=n.parent.children.filter(c=>c!==n);this.children.push(n);n.parent=this;}
 getPluginData(k){return this.data[k]||''}setPluginData(k,v){this.data[k]=v}
 findAll(f){return this.children.flatMap(c=>[...(f(c)?[c]:[]),...c.findAll(f)])}
 resize(w,h){this.width=w;this.height=h}
 get absoluteBoundingBox(){return {x:this.x+(this.parent?.type==='FRAME'?this.parent.absoluteBoundingBox.x:0),y:this.y+(this.parent?.type==='FRAME'?this.parent.absoluteBoundingBox.y:0),width:this.width,height:this.height}}
 async setReactionsAsync(r){this.reactions=structuredClone(r)}
 async loadAsync(){} remove(){this.parent.children=this.parent.children.filter(c=>c!==this);this.removed=true}
}
const page=new N('PAGE','04–05 · Design System & UI'),names=['01 · Dashboard','02 · Find a Doctor','07 · My Appointments','12 · My Prescriptions','13 · Test Results','14 · Help and Support'];
const original=names.map((name,j)=>{let n=new N('FRAME',name);n.x=j*1600;page.appendChild(n);return n});
const source=original[4];let originalLink=new N('RECTANGLE','Old sidebar',216,50);originalLink.x=16;originalLink.y=137;source.appendChild(originalLink);originalLink.reactions=[{trigger:{type:'ON_CLICK'},actions:[{type:'NODE',destinationId:original[0].id,navigation:'NAVIGATE'}]}];
const logs=[];
const figma={root:{children:[page]},currentPage:page,ui:{postMessage:m=>logs.push(m)},viewport:{scrollAndZoomIntoView(){}},showUI(){},closePlugin(){},async setCurrentPageAsync(p){this.currentPage=p;},createNodeFromSvg(){let n=new N('FRAME','SVG');page.appendChild(n);return n;},createRectangle(){let n=new N('RECTANGLE','Rectangle');page.appendChild(n);return n;}};
const ctx=vm.createContext({figma,__html__:'',console});
vm.runInContext(code,ctx);
(async()=>{
 await figma.ui.onmessage({type:'run'});
 let r=logs.filter(x=>x.type==='done').at(-1).report;
 assert.equal(r.created,3);assert.equal(r.added,27);assert.equal(r.skipped,0);
 assert.equal(page.children.length,9);assert.equal(originalLink.reactions[0].actions[0].destinationId,original[0].id);
 const details=page.children.slice(6);
 for(const [j,n] of details.entries()){assert.equal(n.children.length,8);assert(n.y>=1120);assert.equal(source.children[j+1].reactions[0].actions[0].destinationId,n.id);assert.equal(n.children[0].reactions[0].actions[0].destinationId,source.id);}
 await figma.ui.onmessage({type:'run'});r=logs.filter(x=>x.type==='done').at(-1).report;
 assert.equal(r.created,0);assert.equal(r.added,0);assert.equal(r.kept,27);assert.equal(page.children.length,9);
 console.log('PASS: three report screens, 27 correct links, prior sidebar link unchanged, repeat run idempotent');
})().catch(e=>{console.error(e);process.exitCode=1});
