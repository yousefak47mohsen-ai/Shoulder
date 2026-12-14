/* Local MRI viewer: DICOM (uncompressed), NIfTI (.nii/.nii.gz) and PNG/JPG stacks. Everything stays in the browser. */
(function(){
const U16=0xFFFFFFFF;
function parseDicom(buf){
  const dv=new DataView(buf),n=buf.byteLength;let p=0;
  if(n>132&&dv.getUint32(128,false)===0x4449434D)p=132;else if(n<16)return null;
  const o={rows:0,cols:0,bits:16,pr:0,spp:1,slope:1,inter:0,pos:null,ori:null,ps:[1,1],st:1,inst:0,ts:'1.2.840.10008.1.2',pix:null,pi:'MONOCHROME2',desc:''};
  let explicit=true,metaEnd=-1;const txt=(a,l)=>{let s='';for(let i=0;i<l;i++){const c=dv.getUint8(a+i);if(c)s+=String.fromCharCode(c)}return s.trim()};
  while(p+8<=n){
    const g=dv.getUint16(p,true),e=dv.getUint16(p+2,true);
    if(g!==2&&metaEnd<0){metaEnd=1;explicit=o.ts!=='1.2.840.10008.1.2'}
    let vr='',len,hl;
    if(g===0xFFFE){len=dv.getUint32(p+4,true);p+=8;continue}
    if(g===2||explicit){
      vr=String.fromCharCode(dv.getUint8(p+4),dv.getUint8(p+5));
      if(['OB','OW','OF','SQ','UT','UN','OD','OL','UC','UR'].includes(vr)){len=dv.getUint32(p+8,true);hl=12}else{len=dv.getUint16(p+6,true);hl=8}
    }else{len=dv.getUint32(p+4,true);hl=8}
    const v=p+hl,tag=(g<<16|e)>>>0;
    if(tag===0x7FE00010){
      if(len===U16)return null;/* encapsulated (compressed) */
      o.pix=buf.slice(v,v+len);break}
    if(len===U16||vr==='SQ'){p=v;continue}/* descend into sequences */
    if(v+len>n)break;
    if(tag===0x00020010)o.ts=txt(v,len);
    else if(tag===0x00280010)o.rows=dv.getUint16(v,true);
    else if(tag===0x00280011)o.cols=dv.getUint16(v,true);
    else if(tag===0x00280100)o.bits=dv.getUint16(v,true);
    else if(tag===0x00280103)o.pr=dv.getUint16(v,true);
    else if(tag===0x00280002)o.spp=dv.getUint16(v,true);
    else if(tag===0x00280004)o.pi=txt(v,len);
    else if(tag===0x00281053)o.slope=parseFloat(txt(v,len))||1;
    else if(tag===0x00281052)o.inter=parseFloat(txt(v,len))||0;
    else if(tag===0x00200032)o.pos=txt(v,len).split('\\').map(Number);
    else if(tag===0x00200037)o.ori=txt(v,len).split('\\').map(Number);
    else if(tag===0x00280030)o.ps=txt(v,len).split('\\').map(Number);
    else if(tag===0x00180050)o.st=parseFloat(txt(v,len))||1;
    else if(tag===0x00200013)o.inst=parseInt(txt(v,len))||0;
    else if(tag===0x0008103E)o.desc=txt(v,len);
    p=v+len;
  }
  if(!o.pix||!o.rows||!o.cols||o.spp!==1)return null;
  return o;
}
function dicomPixels(o){
  const cnt=o.rows*o.cols,out=new Float32Array(cnt);
  let src;
  if(o.bits===16)src=o.pr?new Int16Array(o.pix,0,cnt):new Uint16Array(o.pix,0,cnt);
  else if(o.bits===8)src=new Uint8Array(o.pix,0,cnt);else return null;
  for(let i=0;i<cnt;i++)out[i]=src[i]*o.slope+o.inter;
  if(o.pi==='MONOCHROME1'){let mx=-1e9;for(let i=0;i<cnt;i++)if(out[i]>mx)mx=out[i];for(let i=0;i<cnt;i++)out[i]=mx-out[i]}
  return out;
}
function buildFromDicom(list){
  const normal=l=>{const a=l.ori;if(!a||a.length<6)return null;return[a[1]*a[5]-a[2]*a[4],a[2]*a[3]-a[0]*a[5],a[0]*a[4]-a[1]*a[3]]};
  /* keep the series with most slices (same size) */
  const groups={};list.forEach(l=>{const k=l.rows+'x'+l.cols+'|'+(l.ori?l.ori.map(x=>x.toFixed(2)).join(','):'')+'|'+l.desc;(groups[k]=groups[k]||[]).push(l)});
  const best=Object.values(groups).sort((a,b)=>b.length-a.length)[0];
  const nm=normal(best[0]);
  const dist=l=>nm&&l.pos?l.pos[0]*nm[0]+l.pos[1]*nm[1]+l.pos[2]*nm[2]:l.inst;
  best.sort((a,b)=>dist(a)-dist(b)||a.inst-b.inst);
  const nx=best[0].cols,ny=best[0].rows,nz=best.length,data=new Float32Array(nx*ny*nz);
  best.forEach((l,k)=>{const px=dicomPixels(l);if(px)data.set(px,k*nx*ny)});
  let sz=best[0].st;if(nz>1&&nm&&best[0].pos&&best[1].pos){const d=Math.abs(dist(best[1])-dist(best[0]));if(d>0)sz=d}
  let acq='unknown';if(nm){const m=Math.max(...nm.map(Math.abs)),i=nm.findIndex(x=>Math.abs(x)===m);acq=['sagittal','coronal','axial'][i]}
  return{nx,ny,nz,data,sp:[best[0].ps[1]||1,best[0].ps[0]||1,sz],acq,name:best[0].desc||'DICOM series',skipped:list.length-best.length};
}
async function parseNifti(file){
  let buf=await file.arrayBuffer();
  if(new Uint8Array(buf)[0]===0x1f&&new Uint8Array(buf)[1]===0x8b){
    if(typeof DecompressionStream==='undefined')throw new Error('This browser cannot open .nii.gz. Unzip it first, or use a newer browser.');
    buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  const dv=new DataView(buf);let le=true;if(dv.getInt32(0,true)!==348){if(dv.getInt32(0,false)===348)le=false;else throw new Error('Not a NIfTI-1 file.')}
  const dim=[];for(let i=0;i<8;i++)dim.push(dv.getInt16(40+i*2,le));
  const dt=dv.getInt16(70,le),pix=[];for(let i=0;i<8;i++)pix.push(dv.getFloat32(76+i*4,le));
  const off=Math.max(352,Math.round(dv.getFloat32(108,le))),slope=dv.getFloat32(112,le)||1,inter=dv.getFloat32(116,le)||0;
  const nx=dim[1],ny=dim[2],nz=dim[3]||1,cnt=nx*ny*nz,data=new Float32Array(cnt);
  const rd={2:[1,'getUint8'],4:[2,'getInt16'],8:[4,'getInt32'],16:[4,'getFloat32'],64:[8,'getFloat64'],512:[2,'getUint16'],768:[4,'getUint32']}[dt];
  if(!rd)throw new Error('Unsupported NIfTI data type ('+dt+').');
  for(let i=0;i<cnt;i++)data[i]=dv[rd[1]](off+i*rd[0],le)*slope+inter;
  return{nx,ny,nz,data,sp:[pix[1]||1,pix[2]||1,pix[3]||1],acq:'unknown',name:file.name};
}
async function imgStack(files){
  const bmps=[];for(const f of files)bmps.push(await createImageBitmap(f));
  const nx=bmps[0].width,ny=bmps[0].height,nz=bmps.length,data=new Float32Array(nx*ny*nz);
  const c=document.createElement('canvas');c.width=nx;c.height=ny;const x=c.getContext('2d',{willReadFrequently:true});
  bmps.forEach((b,k)=>{x.clearRect(0,0,nx,ny);x.drawImage(b,0,0,nx,ny);const d=x.getImageData(0,0,nx,ny).data;for(let i=0;i<nx*ny;i++)data[k*nx*ny+i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11});
  return{nx,ny,nz,data,sp:[1,1,1],acq:'unknown',name:'Image stack',images:true};
}

function mount(root){
  if(root.dataset.ready)return;root.dataset.ready='1';
  const V={vol:null,plane:0,idx:[0,0,0],lo:0,hi:1,min:0,max:1,flip:false};
  root.innerHTML='<div class="panel"><p class="mut" style="margin-top:0">Open your own MRI. Files are read inside this browser only and are never uploaded. Supported: DICOM (uncompressed), NIfTI (.nii, .nii.gz), or a set of PNG/JPG slices. Use anonymised or properly licensed scans only.</p>'+
  '<div class="seg"><label class="btn" style="cursor:pointer"><input id="vFiles" type="file" multiple accept=".dcm,.nii,.gz,.png,.jpg,.jpeg,application/dicom,image/*,*/*" style="display:none"><span class="vb">Choose files</span></label><label style="cursor:pointer"><input id="vDir" type="file" webkitdirectory multiple style="display:none"><span class="vb">Choose a folder</span></label></div><p class="mut" id="vMsg" aria-live="polite"></p></div>'+
  '<div id="vBox" hidden><div class="panel"><div class="seg" id="vPl"></div><canvas id="vCv" style="width:100%;background:#000;border-radius:14px;touch-action:none;display:block"></canvas>'+
  '<div class="row"><span class="mut" id="vPos">Slice</span><input type="range" id="vSl" min="0" value="0" style="flex:1"></div>'+
  '<div class="row"><span class="mut">Brightness</span><input type="range" id="vLv" style="flex:1"><span class="mut">Contrast</span><input type="range" id="vWd" style="flex:1"></div>'+
  '<div class="seg"><button id="vAuto">Auto contrast</button><button id="vInv" aria-pressed="false">Invert</button></div>'+
  '<p class="mut">Scroll with the mouse wheel, drag up or down on the image, or use the slider. Arrow keys also work.</p></div></div>';
  const $=id=>root.querySelector('#'+id),cv=$('vCv'),ctx=cv.getContext('2d');
  root.querySelectorAll('.vb').forEach(s=>{s.className='';s.style.cssText='display:inline-block;padding:9px 14px;border-radius:10px;border:1px solid var(--ln);background:var(--card);color:var(--tx);font-weight:600'});
  const dims=()=>{const v=V.vol;return[v.nx,v.ny,v.nz]};
  /* plane p: slicing axis p. 2: XY (as stored), 1: XZ, 0: YZ */
  function names(){
    const v=V.vol,a=v.acq;
    const order={axial:['sagittal','coronal','axial'],coronal:['sagittal','axial','coronal'],sagittal:['axial','coronal','sagittal']}[a];
    if(!order)return v.images?['','','As provided']:['Plane 1','Plane 2','As stored'];
    return order;
  }
  function getSlice(p,i){
    const v=V.vol,{nx,ny,nz}=v,d=v.data;let w,h,out;
    if(p===2){w=nx;h=ny;out=d.subarray(i*nx*ny,(i+1)*nx*ny)}
    else if(p===1){w=nx;h=nz;out=new Float32Array(w*h);for(let z=0;z<nz;z++)for(let x=0;x<nx;x++)out[(nz-1-z)*nx+x]=d[z*nx*ny+i*nx+x]}
    else{w=ny;h=nz;out=new Float32Array(w*h);for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)out[(nz-1-z)*ny+y]=d[z*nx*ny+y*nx+i]}
    return{w,h,out};
  }
  function draw(){
    const v=V.vol,p=V.plane,i=V.idx[p],s=getSlice(p,i),sp=v.sp;
    const sx=p===0?sp[1]:sp[0],sy=p===2?sp[1]:sp[2],asp=(s.h*sy)/(s.w*sx);
    cv.width=s.w;cv.height=s.h;cv.style.aspectRatio=(s.w*sx)+'/'+(s.h*sy);
    const img=ctx.createImageData(s.w,s.h),lo=V.lo,sc=255/Math.max(1e-6,V.hi-V.lo),inv=$('vInv').getAttribute('aria-pressed')==='true';
    for(let k=0;k<s.out.length;k++){let g=(s.out[k]-lo)*sc;g=g<0?0:g>255?255:g;if(inv)g=255-g;const q=k*4;img.data[q]=img.data[q+1]=img.data[q+2]=g;img.data[q+3]=255}
    ctx.putImageData(img,0,0);
    const sl=$('vSl');sl.max=dims()[p]-1;sl.value=i;$('vPos').textContent='Slice '+(i+1)+' / '+dims()[p];
  }
  function levels(auto){
    const v=V.vol,d=v.data,step=Math.max(1,Math.floor(d.length/100000)),a=[];
    for(let i=0;i<d.length;i+=step)a.push(d[i]);a.sort((x,y)=>x-y);
    V.min=a[0];V.max=a[a.length-1];
    if(auto){V.lo=a[Math.floor(a.length*.01)];V.hi=a[Math.floor(a.length*.995)];if(V.hi<=V.lo)V.hi=V.lo+1}
    const lv=$('vLv'),wd=$('vWd');lv.min=V.min;lv.max=V.max;wd.min=1;wd.max=Math.max(2,V.max-V.min);lv.step=wd.step=Math.max((V.max-V.min)/500,.001);
    lv.value=(V.lo+V.hi)/2;wd.value=V.hi-V.lo;
  }
  function planes(){
    const n=names();$('vPl').innerHTML=[2,1,0].map(p=>(n[p]?'<button data-p="'+p+'" aria-pressed="'+(p===V.plane)+'">'+n[p][0].toUpperCase()+n[p].slice(1)+(p===2?' (as acquired)':' (reformatted)')+'</button>':'')).join('');
    $('vPl').querySelectorAll('button').forEach(b=>b.onclick=()=>{V.plane=+b.dataset.p;planes();draw()});
    if(V.vol.nz<2)$('vPl').innerHTML='';
  }
  function show(vol,note){
    V.vol=vol;V.plane=2;V.idx=[vol.nx>>1,vol.ny>>1,vol.nz>>1];$('vBox').hidden=false;
    levels(true);planes();draw();
    $('vMsg').textContent=(vol.name||'Scan')+': '+vol.nx+' × '+vol.ny+' × '+vol.nz+(note?'. '+note:'');
    if(vol.nz>1&&vol.acq==='unknown'&&!vol.images)$('vMsg').textContent+='. Orientation not found, so plane names are generic.';
  }
  function step(d){const p=V.plane,m=dims()[p]-1;V.idx[p]=Math.max(0,Math.min(m,V.idx[p]+d));draw()}
  $('vSl').oninput=e=>{V.idx[V.plane]=+e.target.value;draw()};
  const lw=()=>{const c=+$('vLv').value,w=+$('vWd').value;V.lo=c-w/2;V.hi=c+w/2;draw()};
  $('vLv').oninput=lw;$('vWd').oninput=lw;
  $('vAuto').onclick=()=>{levels(true);draw()};
  $('vInv').onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');draw()};
  cv.addEventListener('wheel',e=>{e.preventDefault();step(e.deltaY>0?1:-1)},{passive:false});
  let sy=null,acc=0;
  cv.addEventListener('pointerdown',e=>{sy=e.clientY;acc=0;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(sy===null)return;const per=Math.max(4,cv.clientHeight/Math.max(30,dims()[V.plane]));acc+=e.clientY-sy;sy=e.clientY;const k=Math.trunc(acc/per);if(k){step(k);acc-=k*per}});
  const up=()=>{sy=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  root.addEventListener('keydown',e=>{if(!V.vol)return;if(['ArrowUp','ArrowRight'].includes(e.key)){step(1);e.preventDefault()}if(['ArrowDown','ArrowLeft'].includes(e.key)){step(-1);e.preventDefault()}});
  async function load(files){
    files=[...files];if(!files.length)return;$('vMsg').textContent='Reading…';
    try{
      const low=f=>f.name.toLowerCase();
      const nii=files.find(f=>/\.nii(\.gz)?$/.test(low(f)));
      if(nii){show(await parseNifti(nii));return}
      const imgs=files.filter(f=>/\.(png|jpe?g)$/.test(low(f))||/^image\/(png|jpeg)$/.test(f.type));
      if(imgs.length&&imgs.length>=files.length/2){imgs.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));show(await imgStack(imgs),'Slices are ordered by file name');return}
      const ds=[];let bad=0;
      for(const f of files){if(f.size<200||/\.(txt|xml|html|json|csv|md|zip|jpg|png)$/i.test(f.name))continue;const o=parseDicom(await f.arrayBuffer());if(o)ds.push(o);else bad++}
      if(!ds.length)throw new Error(bad?'These DICOM files look compressed (JPEG/JPEG2000) or unsupported. Re-export them as uncompressed DICOM or NIfTI (for example with 3D Slicer or MRIcroGL), then try again.':'No readable MRI files found.');
      const vol=buildFromDicom(ds);show(vol,vol.skipped?vol.skipped+' file(s) from other series were skipped':'');
    }catch(err){$('vMsg').textContent='Could not open: '+err.message}
  }
  $('vFiles').onchange=e=>load(e.target.files);$('vDir').onchange=e=>load(e.target.files);
}
window.KWVIEW={mount,_parse:{parseDicom,buildFromDicom}};
})();
