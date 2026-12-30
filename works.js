(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const I=window.ICONS,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt=t=>{t=Math.max(0,t||0);return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')};

/* reveal */
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;el.classList.add('in');
  $$('.fill[data-s]',el).forEach(f=>f.style.transform='scaleX('+f.dataset.s+')');$$('.aes .f[data-s]',el).forEach(f=>f.style.transform='scaleX('+f.dataset.s+')');rio.unobserve(el)}),{threshold:.12});
function watch(){$$('.rv:not(.in)').forEach(el=>rio.observe(el))}

/* tagline reveal */
const tg=$('#tagline');if(tg){
tg.innerHTML=tg.innerHTML.split('|').map(c=>{const m=c.match(/^(<br>)?([\s\S]*)$/);return (m[1]||'')+(m[2]?'<span class="w">'+m[2]+'</span>':'')}).join('');
const words=$$('.w',tg);
if(reduce){words.forEach(w=>w.classList.add('on'))}else{let tick=false;
  const upd=()=>{tick=false;const line=innerHeight*.62;words.forEach(w=>{const r=w.getBoundingClientRect();w.classList.toggle('on',r.top+r.height/2<line)})};
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});upd()}}

/* layers */
const LY=[
 {img:'cards.jpg',alt:'核心指标卡片与修改建议',h:'信号层：26 项客观指标',p:'按 ITU-R BS.1770-4 和 EBU R128 计量响度，用 4 倍多相 FIR 过采样计算真峰值。另外覆盖削波与平顶、咔嗒声、高频截止、频谱倾斜、底噪、立体声相关性等。',li:['长时平均频谱在 16785 Hz 处有 73 dB 骤降，判断为 MP3 128 kb/s 的编码低通','修改建议按实测数值生成：换高码率版本，或提高模型导出的采样率','按 SOP，截频只判警告，不判不合格']},
 {img:'music.jpg',alt:'音乐内容分析：乐器、人声、音乐参数与结构',h:'AI 感知层：21 项音乐画像',p:'先用 Demucs 把混音分成人声、鼓、贝斯和其他四轨，再用 AST 识别乐器和人声，用 CLAP 做风格与情绪的零样本匹配，用 Whisper 识别语种，用 librosa 分析 BPM、调性和结构。',li:['乐器分为“检出、可能有、未检出”三档，每项都标置信度','段落结构是启发式推断，明确标为低置信度','证据不足时输出“无法判断”，不硬下结论']},
 {img:'diagnosis.jpg',alt:'各方面音质诊断卡片',h:'结论层：三个结论，回答三个问题',p:'几十项底层指标被归纳成音质等级、失真等级和听感结论。规则公开在报告里，可以随时调整。',li:['出现不合格判差；轻微或明显失真，或 2 个以上方面警告，判一般','只有 1 个方面警告判良好，全部通过判优秀，响度不计入等级','听感参考值为 0.6 × CE 加 0.4 × PQ，有明显失真时最高判一般']}
];
function pane(el,d){el.style.opacity=0;setTimeout(()=>{el.innerHTML='<div class="frame"><div class="scr"><img class="zoom" src="assets/shots/'+d.img+'" alt="'+d.alt+'"></div></div><div class="txt"><h4 class="heading-6">'+d.h+'</h4><p class="body-6 mt16">'+d.p+'</p><ul class="list body-6">'+d.li.map(x=>'<li>'+I.check+'<span>'+x+'</span></li>').join('')+'</ul></div>';el.style.opacity=1},reduce?0:180)}
const lv=$('#lview');lv.classList.add('fade-swap');pane(lv,LY[0]);
$$('#ltabs .tab').forEach(b=>b.addEventListener('click',()=>{$$('#ltabs .tab').forEach(x=>x.setAttribute('aria-selected',x===b));pane(lv,LY[+b.dataset.k])}));

/* gallery */
const G=[
 {t:'检测入口',img:'analyze.jpg',alt:'检测页：上传、选择类型、填写 Prompt',h:'三步提交，类型决定标准',p:'上传音频，选择类型，可选填写 Prompt 和参考文本。不同类型走不同的检测项和阈值。',li:['按 SHA256 哈希去重，重复上传时提示复用或重新检测','只跑信号层几秒出结果；完整 AI 分析约 1.5 到 2 分钟','服务重启时自动标记中断任务，不留下看似完成的结果']},
 {t:'逐项明细',img:'itemized.jpg',alt:'逐项检测结果表',h:'每一行都回答“为什么”',p:'数值、阈值、判定原因和算法口径并排显示，可以按状态筛选。',li:['削波：连续 3 个以上样本超过 −0.01 dBFS 才算一次','单个采样点触及 0 dBFS 不算削波','响度不达标最多判警告，这是 SOP 的约束']},
 {t:'波形与响度',img:'wave.jpg',alt:'波形图与响度曲线',h:'看趋势，也能跳转试听',p:'波形图标出削波、疑似咔嗒声和静音段，响度曲线叠加参考区间。点击问题时间点，可以跳到对应位置试听。',li:['瞬时 400 ms 和短时 3 s 两条响度曲线','咔嗒声定位误差小于 10 ms','跳转时提前 0.5 秒播放，方便听清上下文']},
 {t:'阈值设置',img:'settings.jpg',alt:'阈值设置页',h:'标准可以调，历史不受影响',p:'4 类音频、33 项参数可以可视化编辑。与默认值不同的项标黄，未保存的项标蓝点。',li:['每次检测都保存阈值快照、引擎和依赖版本','修改阈值不会改变已经出过的报告','同一文件、同一配置，结果逐字节一致']},
 {t:'检测历史',img:'history.jpg',alt:'检测历史列表',h:'每次检测都可以追溯',p:'音频编号、检测编号、格式、状态和辅助分一览，可以重新检测或删除。',li:['本地累计检测 26 个音频、47 次，失败 0 次','覆盖 WAV、FLAC、MP3、M4A、OGG 五种格式','覆盖歌曲、纯音乐、语音和音效四类']},
 {t:'系统与模型',img:'system.jpg',alt:'系统与模型页',h:'5 个模型全部离线运行',p:'模型版本、许可证、权重大小和部署状态在一页里查看。模型没部署或运行失败时，结论显示“无法判断”，不生成替代分数。',li:['音乐版 CLAP 在新版 Transformers 下文本嵌入塌缩，逐层定位后更换模型并锁定版本','Apple GPU 推理崩溃，统一改用 CPU，换来结果确定可复现']}
];
const gt=$('#gtabs'),gv=$('#gview');gv.classList.add('fade-swap');
G.forEach((g,i)=>{const b=document.createElement('button');b.className='tab button-sm';b.setAttribute('role','tab');b.setAttribute('aria-selected',i===0);b.textContent=g.t;b.onclick=()=>{$$('.tab',gt).forEach(x=>x.setAttribute('aria-selected',x===b));pane(gv,G[i])};gt.appendChild(b)});
pane(gv,G[0]);

/* lightbox */
/* lightbox handled by windows.js (medium-zoom) */

/* tingting demo */
const D=[
 {in:'音效 发闷，轰耳',why:'两三个字，扩写成主体、现象和影响',hi:[0,1,2,4,6],out:[{tag:'音质类 · 音效清晰度问题',lv:'高',p:'AB 音效发闷、轰耳，低频过重、缺少高频，疑似削波失真，清晰度不足，听感不适。'}]},
 {in:'人声发闷，没有脚步声',why:'跨类别问题，分组输出并按等级排序',hi:[0,1,2,4,6],out:[{tag:'音质类 · 人声清晰度',lv:'高',p:'AB 人声发闷，缺少高频，音色不通透。'},{tag:'音画同步类 · 动作音效缺失',lv:'中',p:'AB 画面中人物走动时没有脚步声，核心动作音效缺失。'}]},
 {in:'（人声类编号）音效发闷严重',why:'编号与声音主体冲突，给出纠错提示',hi:[1,3,5,6],out:[{tag:'音质类 · 音效清晰度',lv:'高',p:'AB 音效严重发闷，高频明显缺失，层次不清，清晰度不足。'},{warn:1,p:'待确认：输入的是人声类编号，与“音效”主体不一致，已按音效类输出，请确认是否笔误。'}]},
 {in:'武器金属声刺耳',why:'一词多义且等级差别大，列出备选交给人工',hi:[3,4,5,6],out:[{tag:'音质类 · 音效失真',lv:'高',p:'武器碰撞的金属声刺耳，高频过冲，疑似削波失真，听感不适。'},{warn:1,p:'待确认：如果金属声本身正常，只是多了一层尖锐杂音，应改为“杂音类 · 低”标签。'}]}
];
const din=$('#din'),dwhy=$('#dwhy'),dout=$('#dout'),dproc=$$('#dproc span'),ddots=$$('#ddots i');let di=0,dRun=false;const sl=ms=>new Promise(r=>setTimeout(r,ms));
async function demo(){if(dRun)return;dRun=true;for(;;){const d=D[di];ddots.forEach((x,i)=>x.classList.toggle('on',i===di));din.textContent='';dwhy.style.opacity=0;dout.innerHTML='';dproc.forEach(s=>s.classList.remove('on'));
  for(const ch of d.in){din.textContent+=ch;await sl(80)}await sl(320);dwhy.textContent=d.why;dwhy.style.opacity=1;
  for(let i=0;i<dproc.length;i++)if(d.hi.includes(i)){dproc[i].classList.add('on');await sl(240)}
  for(const o of d.out){const c=document.createElement('div');c.className='ocard'+(o.warn?' warn':'');c.innerHTML=o.warn?'<p class="body-6">'+o.p+'</p>':'<div class="tg caption-3">'+o.tag+'<span class="tag caption-4 '+(o.lv==='高'?'t-bad':'t-warn')+'">'+o.lv+'</span></div><p class="body-5">'+o.p+'</p>';dout.appendChild(c);await sl(40);c.classList.add('in');await sl(650)}
  await sl(3400);di=(di+1)%D.length}}
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){demo();o.disconnect()}},{threshold:.3}).observe($('#demo'));

/* music */
const A=window.ANALYSIS,P=window.PEAKS;
const SONGS=[{k:'still',t:'Still On My Mind',f:'still-on-my-mind.mp3',cv:'cover-still.jpg'},{k:'neon',t:'Neon Crown',f:'neon-crown.mp3',cv:'cover-neon.jpg'},{k:'merlot',t:'Merlot',f:'merlot.mp3',cv:'cover-merlot.jpg'}];
const cls=s=>({'优秀':'t-ok','良好':'t-ok','好听':'t-ok','比较好听':'t-ok','无':'t-ok','一般':'t-warn','潜在':'t-warn','疑似':'t-warn','轻微':'t-bad','明显':'t-bad','差':'t-bad'}[s]||'');
const short=s=>(s||'').replace(/（.*?）/g,'').replace(/ [A-Za-z&\/ ]+/g,'').trim();
const players=[];let cur=null;const np=$('#np'),npT=$('#npT'),npBtn=$('#npBtn'),npImg=$('img',np);
function setNP(p,on){window.dispatchEvent(new CustomEvent('track',{detail:{au:p.au,title:p.s.t,on:on}}));if(on){cur=p;npImg.src='assets/img/'+p.s.cv;npImg.alt=p.s.t+' 封面';npT.textContent=p.s.t;npBtn.innerHTML=I.pause;npBtn.setAttribute('aria-label','暂停');np.classList.add('on')}
  else if(cur===p){npBtn.innerHTML=I.play;npBtn.setAttribute('aria-label','播放');}
  heroSync()}
npBtn.addEventListener('click',()=>{if(cur)cur.au.paused?play(cur):cur.au.pause()});
function play(p){players.forEach(q=>{if(q!==p&&!q.au.paused)q.au.pause()});$$('video').forEach(v=>v.pause());p.au.play()}
const al=$('#albums');
SONGS.forEach((s,i)=>{const a=A[s.k];
  const flag=s.k==='merlot'?'截频加人声偏弱：128 kb/s MP3，高频在 16.8 kHz 截断；人声比伴奏低 8.2 dB。':'母带偏响、真峰值超限：'+String(a.lufs).replace('-','−')+' LUFS，真峰值 +'+a.tp+' dBTP，建议降低增益约 '+(a.tp+1).toFixed(1)+' dB。';
  const el=document.createElement('article');el.className='al rv';
  el.innerHTML='<div class="cv"><img src="assets/img/'+s.cv+'" alt="'+s.t+' 封面"><button class="pl" aria-label="播放 '+s.t+'">'+I.play+'</button></div>'+
  '<div class="bd"><div class="caption-3 cm">曲目 0'+(i+1)+'</div><h3 class="heading-5 mt16">'+s.t+'</h3>'+
  '<div class="chips mt16"><span class="chip caption-4">'+short(a.style)+'</span><span class="chip caption-4">'+(a.mood||'').split('+').map(short).join(' · ')+'</span><span class="chip caption-4">'+a.vocal+' · '+short(a.lang)+'</span></div>'+
  '<div class="wave" role="slider" aria-label="'+s.t+' 播放进度" tabindex="0"><canvas></canvas></div><div class="tm caption-5 mono"><span class="c">00:00</span><span class="d">'+fmt(a.dur_total||0)+'</span></div>'+
  '<div class="params"><div><div class="caption-5 k">BPM</div><div class="title-4 mono">'+Math.round(a.bpm)+'</div></div><div><div class="caption-5 k">调性</div><div class="title-4">'+a.key+'</div></div><div><div class="caption-5 k">音域</div><div class="title-4 mono">'+((a.range.match(/[A-G][♯#]?\d\s*–\s*[A-G][♯#]?\d/)||[''])[0]).replace(/\s*–\s*/,' 到 ')+'</div></div></div>'+
  '<div class="rpt"><div class="hd caption-4"><span>检测系统自检报告</span><span class="mono">辅助分 '+a.score+'</span></div>'+
  '<div class="verd"><div><div class="caption-5 k">音质</div><div class="title-3 '+cls(a.level)+'">'+a.level+'</div></div><div><div class="caption-5 k">失真</div><div class="title-3 '+cls(a.dist)+'">'+a.dist+'</div></div><div><div class="caption-5 k">听感 '+a.lscore+'</div><div class="title-3 '+cls(a.listen)+'">'+a.listen+'</div></div></div>'+
  '<div class="aes">'+[['制作质量 PQ','PQ'],['内容享受 CE','CE'],['内容可用 CU','CU'],['制作复杂 PC','PC']].map(([n,k])=>'<div class="r caption-5"><span>'+n+'</span><div class="t"><div class="f" data-s="'+(a.aes[k]/10).toFixed(3)+'"></div></div><span class="n mono">'+a.aes[k].toFixed(2)+'</span></div>').join('')+'</div>'+
  '<div class="flag caption-2">'+flag+'</div></div></div>';
  al.appendChild(el);
  const au=new Audio();au.preload='metadata';au.src='assets/audio/'+s.f;const cv=$('canvas',el),btn=$('.pl',el),cEl=$('.c',el),dEl=$('.d',el),pk=P[s.k];
  const p={au,s,el,btn};players.push(p);
  function draw(){const r=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(!w)return;cv.width=w*r;cv.height=h*r;const c=cv.getContext('2d');c.setTransform(r,0,0,r,0,0);
    const n=pk.length,bw=w/n,pr=au.duration?au.currentTime/au.duration:0;for(let j=0;j<n;j++){const bh=Math.max(.06,pk[j])*h*.9;c.fillStyle=j/n<pr?'#E8C38A':'#313131';c.fillRect(j*bw,(h-bh)/2,Math.max(1,bw-1),bh)}}
  p.draw=draw;requestAnimationFrame(draw);addEventListener('resize',draw);
  btn.addEventListener('click',()=>au.paused?play(p):au.pause());
  au.addEventListener('loadedmetadata',()=>{dEl.textContent=fmt(au.duration)});
  au.addEventListener('play',()=>{btn.innerHTML=I.pause;btn.setAttribute('aria-label','暂停 '+s.t);el.classList.add('playing');setNP(p,true)});
  au.addEventListener('pause',()=>{btn.innerHTML=I.play;btn.setAttribute('aria-label','播放 '+s.t);el.classList.remove('playing');setNP(p,false)});
  au.addEventListener('timeupdate',()=>{cEl.textContent=fmt(au.currentTime);draw()});
  const seek=x=>{const go=()=>{au.currentTime=x*au.duration;draw();if(au.paused)play(p)};au.duration?go():au.addEventListener('loadedmetadata',go,{once:true})};
  $('.wave',el).addEventListener('click',e=>{const r=cv.getBoundingClientRect();seek((e.clientX-r.left)/r.width)});
  $('.wave',el).addEventListener('keydown',e=>{if(!au.duration)return;if(e.key==='ArrowRight')au.currentTime=Math.min(au.duration,au.currentTime+5);if(e.key==='ArrowLeft')au.currentTime=Math.max(0,au.currentTime-5)});
});
np.addEventListener('click',e=>{if(!e.target.closest('.pbtn'))(window.go2?window.go2('#music'):$('#music').scrollIntoView())});

function heroSync(){}
/* films */
const F={'73737':{d:24.04,cuts:[0,3.83,7.83,12.04,17,19.75],sh:[['大远景','荒原独立','阴云压低地平线，人物被放在画面中央，显得很小。'],['近景','低头','凌乱的卷发，脸上有泥痕，情绪压着没有出来。'],['近景','回望','风吹乱头发，她回头望向画外，像有什么在追赶。'],['大特写','闭眼','画面只留下眼睛，情绪推到最满。'],['中景','转身','她转身冲出画面，用动态模糊带出速度。'],['大远景','奔向远方','跑向地平线，人物重新变小，情绪随之释放。']]},
 '747':{d:20.04,cuts:[0,4.04,7.54,10.54,13.04,16.54],sh:[['中景','钟下读信','雪中的钟楼，铜钟和人物同在画面里，她手里握着信。'],['特写','按在胸前','手把信纸按在胸口，不露脸，只用动作表达情绪。'],['中景','钟的阴影','前景的铜钟压住画面，人物退到阴影里。'],['近景','抬眼','她抬起眼，眼眶发红，这是全片唯一一次直接看到她的情绪。'],['中景','留下信','她把信留在窗台上，转身离开。'],['仰拍','敲钟','拉动钟绳，巨钟悬在头顶，把情绪交给钟声。']]}};
$$('.film').forEach(fm=>{const id=fm.dataset.film,cfg=F[id],v=$('video',fm),ov=$('.ov',fm),btn=$('.ctrl .pbtn',fm),tr=$('.trk',fm),tc=$('.tc',fm),sw=$('.shots',fm);const segs=[],cards=[];
  cfg.cuts.forEach((c,i)=>{const e=cfg.cuts[i+1]||cfg.d;const sg=document.createElement('div');sg.className='seg';sg.style.flex=(e-c)+' 1 0';sg.innerHTML='<span class="caption-5 mono">'+(i+1)+'</span>';tr.appendChild(sg);segs.push(sg);
    const s=cfg.sh[i],b=document.createElement('button');b.className='shot rv';b.setAttribute('aria-label','跳到第 '+(i+1)+' 镜：'+s[1]);
    b.innerHTML='<img loading="lazy" src="assets/img/shot-'+id+'-'+(i+1)+'.jpg" alt="第 '+(i+1)+' 镜：'+s[1]+'"><div class="i"><div class="t caption-5 mono">镜头 '+String(i+1).padStart(2,'0')+'<span>'+fmt(c)+'</span></div><div class="title-4 mt16">'+s[0]+' · '+s[1]+'</div><p class="caption-5">'+s[2]+'</p></div>';
    b.onclick=()=>{v.currentTime=c+.05;go()};sw.appendChild(b);cards.push(b)});
  const ph=document.createElement('div');ph.className='ph';tr.appendChild(ph);
  function go(){players.forEach(q=>q.au.pause());$$('video').forEach(x=>{if(x!==v)x.pause()});v.play()}
  ov.onclick=go;btn.onclick=()=>v.paused?go():v.pause();v.onclick=()=>v.pause();
  v.onplay=()=>{ov.classList.add('hide');btn.innerHTML=I.pause};v.onpause=()=>{btn.innerHTML=I.play};v.onended=()=>ov.classList.remove('hide');
  v.ontimeupdate=()=>{const t=v.currentTime;ph.style.transform='scaleX('+(t/cfg.d)+')';tc.textContent=fmt(t)+' / '+fmt(cfg.d);let k=0;cfg.cuts.forEach((c,i)=>{if(t>=c)k=i});segs.forEach((s,i)=>s.classList.toggle('on',i===k));cards.forEach((s,i)=>s.classList.toggle('on',i===k))};
  tr.onclick=e=>{const r=tr.getBoundingClientRect();v.currentTime=(e.clientX-r.left)/r.width*cfg.d;go()};
});
watch();
})();