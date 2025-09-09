// ==== Utils ====
function makePlaceholder(idx, title="Cover"){
  const bg1 = ["#0E141B","#101826","#0D131A","#0B1016"][idx % 4];
  const bg2 = ["#0B0F14","#0A0F14","#090E13","#0A0E13"][idx % 4];
  const txt = encodeURIComponent(title);
  const svg =
`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 1200'>
  <defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'>
    <stop offset='0%' stop-color='${bg1}'/><stop offset='100%' stop-color='${bg2}'/></linearGradient></defs>
  <rect width='1200' height='1200' fill='url(#g)'/>
  <circle cx='600' cy='600' r='360' fill='none' stroke='#1f2937' stroke-width='6' opacity='0.6'/>
  <circle cx='600' cy='600' r='520' fill='none' stroke='#172030' stroke-width='6' opacity='0.4'/>
  <text x='50%' y='52%' font-size='88' text-anchor='middle' fill='#cbd5e1' font-family='system-ui, -apple-system, Segoe UI'>${txt}</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${svg.replace(/\n/g,'')}`;
}
function fileToDataURL(file){return new Promise((res,rej)=>{const fr=new FileReader(); fr.onload=()=>res(fr.result); fr.onerror=rej; fr.readAsDataURL(file);});}
function showToast(msg){const t=document.getElementById('toast'); t.textContent=msg; t.hidden=false; requestAnimationFrame(()=>t.classList.add('show')); clearTimeout(showToast._t); showToast._t=setTimeout(()=>{t.classList.remove('show'); setTimeout(()=>t.hidden=true,200);},2400);}

// ==== State ====
let tracks = [
  { title:"Canción 1", artist:"Artista 1", desc:"", cover:null, photo:null, audioUrl:null },
  { title:"Canción 2", artist:"Artista 2", desc:"", cover:null, photo:null, audioUrl:null },
  { title:"Canción 3", artist:"Artista 3", desc:"", cover:null, photo:null, audioUrl:null },
  { title:"Canción 4", artist:"Artista 4", desc:"", cover:null, photo:null, audioUrl:null }
];
let currentIndex = 0;

// ==== Refs ====
const gallery = document.getElementById("gallery");
const audio = document.getElementById("audio");
const cover = document.getElementById("cover");
const artistPhoto = document.getElementById("artistPhoto");
const titleEl = document.getElementById("title");
const artistEl = document.getElementById("artist");
const lyricsTrack = document.getElementById("lyricsTrack");
const addBtn = document.getElementById("addTrackBtn");
const fabExhibit = document.getElementById("fabExhibit");
const fabExit = document.getElementById("fabExit");
const bar = document.getElementById("bar");
const progress = document.getElementById("progress");
const current = document.getElementById("current");
const duration = document.getElementById("duration");

// ==== Gallery ====
function renderGallery(){
  gallery.innerHTML = "";
  tracks.forEach((t,i)=>{
    const card=document.createElement('article');
    card.className='tile'; card.dataset.index=i;
    card.innerHTML=`
      <img alt="Cover ${i+1}">
      <input class="title" placeholder="Título" value="${t.title}">
      <input class="artist" placeholder="Artista" value="${t.artist}">
      <textarea class="desc" placeholder="Letra / descripción (multi-línea)">${t.desc||""}</textarea>
      <div class="actions">
        <input class="file audio-file" type="file" accept="audio/*">
        <input class="file cover-file" type="file" accept="image/*">
        <input class="file photo-file" type="file" accept="image/*" style="grid-column: span 2">
      </div>`;
    const img=card.querySelector('img');
    img.src = t.cover || makePlaceholder(i, t.title||`Track ${i+1}`);

    card.querySelector('.title').addEventListener('input', e=>{
      tracks[i].title=e.target.value;
      if(!tracks[i].cover || String(tracks[i].cover).startsWith('data:image/svg')){
        tracks[i].cover=makePlaceholder(i, e.target.value||`Track ${i+1}`); img.src=tracks[i].cover; if(i===currentIndex) cover.src=tracks[i].cover;
      }
      if(i===currentIndex){ titleEl.textContent=tracks[i].title; document.title='Sonido Digital Player – '+tracks[i].title; }
    });
    card.querySelector('.artist').addEventListener('input', e=>{
      tracks[i].artist=e.target.value; if(i===currentIndex) artistEl.textContent=tracks[i].artist;
    });
    card.querySelector('.desc').addEventListener('input', e=>{
      tracks[i].desc=e.target.value; if(i===currentIndex) setLyrics(e.target.value);
    });

    card.querySelector('.audio-file').addEventListener('change', async e=>{
      const f=e.target.files?.[0]; if(!f) return; tracks[i].audioUrl=await fileToDataURL(f);
      if(i===currentIndex){ audio.src=tracks[i].audioUrl; audio.load(); } showToast('Audio cargado ✔');
    });
    card.querySelector('.cover-file').addEventListener('change', async e=>{
      const f=e.target.files?.[0]; if(!f) return; tracks[i].cover=await fileToDataURL(f); img.src=tracks[i].cover;
      if(i===currentIndex){ cover.src=tracks[i].cover; } showToast('Cover cargado ✔');
    });
    card.querySelector('.photo-file').addEventListener('change', async e=>{
      const f=e.target.files?.[0]; if(!f) return; tracks[i].photo=await fileToDataURL(f);
      if(i===currentIndex){ artistPhoto.src=tracks[i].photo; } showToast('Foto artista cargada ✔');
    });

    ['dragenter','dragover'].forEach(ev=> card.addEventListener(ev, e=>{e.preventDefault(); card.classList.add('dragover');}));
    ['dragleave','drop'].forEach(ev=> card.addEventListener(ev, e=>{e.preventDefault(); card.classList.remove('dragover');}));
    card.addEventListener('drop', async e=>{
      const files=[...(e.dataTransfer?.files||[])]; if(!files.length) return;
      for(const f of files){ const data=await fileToDataURL(f);
        if(f.type.startsWith('audio/')){ tracks[i].audioUrl=data; if(i===currentIndex){ audio.src=data; audio.load(); } }
        else if(f.type.startsWith('image/')){ tracks[i].cover=data; img.src=data; if(i===currentIndex){ cover.src=data; } }
      }
      showToast('Archivo(s) añadidos ✔');
    });

    card.addEventListener('click', e=>{ if(e.target.matches('input,textarea')) return; selectTrack(i,true); });
    gallery.appendChild(card);
  });
}
addBtn.addEventListener('click', ()=>{
  if(tracks.length>=10){ showToast('Máximo 10 pistas'); return; }
  const i=tracks.length; tracks.push({title:`Tema ${i+1}`, artist:`Autor ${i+1}`, desc:"", cover:null, photo:null, audioUrl:null});
  renderGallery();
});

// ==== Player ====
function selectTrack(index, autoplay=false){
  currentIndex = (index + tracks.length) % tracks.length;
  const t=tracks[currentIndex];
  cover.src=t.cover || makePlaceholder(currentIndex, t.title||`Track ${currentIndex+1}`);
  artistPhoto.src=t.photo || makePlaceholder(currentIndex, t.artist||'Artista');
  titleEl.textContent=t.title||''; artistEl.textContent=t.artist||'';
  setLyrics(t.desc||''); document.title='Sonido Digital Player – ' + (t.title||'');
  if(t.audioUrl){ audio.src=t.audioUrl; audio.load(); if(autoplay) audio.play().catch(()=>{}); }
  else{ audio.removeAttribute('src'); audio.load(); progress.style.width='0%'; current.textContent='0:00'; duration.textContent='0:00'; }
}

// ==== Lyrics ====
function setLyrics(text){
  const clean=(text||'').trim();
  const lines = clean ? clean.split(/\r?\n/) : [''];
  lyricsTrack.innerHTML='';
  const mk=t=>{const p=document.createElement('p'); p.textContent=t||' '; return p;};
  const block=()=>{const d=document.createElement('div'); d.style.display='flex'; d.style.flexDirection='column'; d.style.gap='10px'; return d;};
  const a=block(), b=block(); lines.forEach(l=>{a.appendChild(mk(l)); b.appendChild(mk(l)); });
  lyricsTrack.appendChild(a); lyricsTrack.appendChild(b);
  const secs=Math.min(110, Math.max(18, 24 + lines.length*1.2)); lyricsTrack.style.setProperty('--lyrics-duration', `${secs}s`);
}

// ==== Visualizer ====
const canvas=document.getElementById('visualizer'), ctx=canvas.getContext('2d');
let audioCtx, analyser, src, dataArray, rafId=false, isDragging=false;
function ensureAudioGraph(){ if(audioCtx) return; audioCtx=new (window.AudioContext||window.webkitAudioContext)(); analyser=audioCtx.createAnalyser(); analyser.fftSize=256; analyser.smoothingTimeConstant=.85; dataArray=new Uint8Array(analyser.frequencyBinCount); src=audioCtx.createMediaElementSource(audio); src.connect(analyser); analyser.connect(audioCtx.destination); setCanvasHiDPI(); window.addEventListener('resize', setCanvasHiDPI); }
function setCanvasHiDPI(){ const dpr=Math.max(1,window.devicePixelRatio||1); const cssW=canvas.clientWidth, cssH=canvas.clientHeight; canvas.width=Math.floor(cssW*dpr); canvas.height=Math.floor(cssH*dpr); ctx.setTransform(dpr,0,0,dpr,0,0); }
function draw(){ const W=canvas.clientWidth, H=canvas.clientHeight; ctx.clearRect(0,0,W,H); ctx.fillStyle='rgba(10,16,26,.85)'; ctx.fillRect(0,0,W,H); analyser.getByteFrequencyData(dataArray);
  let sum=0; for(let i=0;i<dataArray.length;i++) sum+=dataArray[i]; const avg=sum/(dataArray.length*255); document.documentElement.style.setProperty('--beat', String(Math.min(1, avg*1.7)));
  const bars=64, step=Math.floor(dataArray.length/bars); const bw=(W/bars)*0.6, gap=(W/bars)*0.4;
  for(let i=0;i<bars;i++){ const v=dataArray[i*step]/255; const h=Math.max(4, v*(H-12)); const x=i*(bw+gap), y=H-h; const g=ctx.createLinearGradient(0,y,0,H); g.addColorStop(0,'#37ff9f'); g.addColorStop(1,'#22c55e'); ctx.fillStyle=g; ctx.fillRect(x,y,bw,h); ctx.fillStyle='rgba(248,250,252,.85)'; ctx.fillRect(x,y-2,bw,2); }
  rafId=requestAnimationFrame(draw);
}
function startViz(){ if(!audioCtx) ensureAudioGraph(); if(!rafId) rafId=requestAnimationFrame(draw); }
function stopViz(){ if(rafId){ cancelAnimationFrame(rafId); rafId=false; } }

// ==== Progress ====
audio.addEventListener('loadedmetadata', ()=> duration.textContent = fmt(audio.duration));
audio.addEventListener('timeupdate', ()=>{ if(audio.duration && !isDragging){ const pct=(audio.currentTime/audio.duration)*100; progress.style.width=pct+'%'; current.textContent=fmt(audio.currentTime);} });
audio.addEventListener('play', startViz);
audio.addEventListener('pause', stopViz);
audio.addEventListener('ended', ()=> selectTrack(currentIndex+1, true));
function fmt(sec){ if(!isFinite(sec)) return '0:00'; const m=Math.floor(sec/60), s=Math.floor(sec%60); return m+':' + (s<10?'0'+s:s); }
function setTimeFromClientX(x){ const r=bar.getBoundingClientRect(), v=Math.min(Math.max(0,x-r.left), r.width)/r.width; progress.style.width=(v*100)+'%'; if(audio.duration) audio.currentTime=v*audio.duration; }
bar?.addEventListener('mousedown', e=>{ isDragging=true; setTimeFromClientX(e.clientX); const move=ev=> setTimeFromClientX(ev.clientX); const up=()=>{ isDragging=false; window.removeEventListener('mousemove',move); window.removeEventListener('mouseup',up); }; window.addEventListener('mousemove',move); window.addEventListener('mouseup',up); });
bar?.addEventListener('touchstart', e=>{ isDragging=true; setTimeFromClientX(e.touches[0].clientX); });
bar?.addEventListener('touchmove', e=>{ if(!isDragging) return; setTimeFromClientX(e.touches[0].clientX); });
bar?.addEventListener('touchend', ()=>{ isDragging=false; });

// ==== Exhibition ====
function audioCount(){ return tracks.filter(t=>!!t.audioUrl).length; }
function enterExhibition(){ if(audioCount()===0){ showToast('Sube al menos un audio para iniciar'); return; } document.body.classList.add('exhibition'); fabExhibit.hidden=true; fabExit.hidden=false; let first=tracks.findIndex(t=>!!t.audioUrl); if(first<0) first=0; selectTrack(first,true); }
function exitExhibition(){ document.body.classList.remove('exhibition'); fabExit.hidden=true; fabExhibit.hidden=false; }
fabExhibit.addEventListener('click', enterExhibition);
fabExit.addEventListener('click', exitExhibition);

// ==== Init ====
(function init(){ renderGallery(); selectTrack(0,false); })();
