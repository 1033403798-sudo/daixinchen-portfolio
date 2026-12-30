/*
  代欣辰 · 单页作品集 —— 滚动编排
  - Lenis (MIT) https://github.com/darkroomengineering/lenis : 平滑滚动
  - GSAP + ScrollTrigger https://github.com/greensock/GSAP : 滚动驱动的转场
  - 首屏宇航员交互改自用户提供的模板：鼠标横移控制转头，按钮戴上头盔
*/
(function(){
  var root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var hasG=!!(window.gsap&&window.ScrollTrigger);
  var U=function(){return Math.max(innerWidth/1440,innerHeight/810)};

  /* ---------- 1. smooth scroll ---------- */
  var lenis=null;
  if(window.Lenis&&!reduce){
    lenis=new Lenis({lerp:.085,wheelMultiplier:.9,smoothWheel:true});
    window.lenis=lenis;
    if(hasG){lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0)}
    else{(function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(performance.now())}
  }
  window.go2=function(target,o){var el=typeof target==='string'?$(target):target;if(!el)return;
    if(lenis)lenis.scrollTo(el,Object.assign({duration:1.8,easing:function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}},o||{}));else el.scrollIntoView()};
  document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a)return;var id=a.getAttribute('href');if(id.length<2)return;var el=$(id);if(!el)return;e.preventDefault();closeNav();
    go2(el,{duration:Math.min(3.2,1.2+Math.abs(el.getBoundingClientRect().top)/innerHeight*.18)})});

  /* ---------- 2. menu ---------- */
  var mb=$('.site-menu'),nav=$('#sitenav');
  function closeNav(){root.classList.remove('nav-open');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-label','打开目录');nav.setAttribute('aria-hidden','true');lenis&&lenis.start()}
  mb.addEventListener('click',function(){var o=!root.classList.contains('nav-open');if(!o){closeNav();return}
    root.classList.add('nav-open');mb.setAttribute('aria-expanded','true');mb.setAttribute('aria-label','关闭目录');nav.setAttribute('aria-hidden','false');lenis&&lenis.stop()});
  addEventListener('keydown',function(e){if(e.key==='Escape')closeNav()});

  /* ---------- 3. stars (warp speed follows scroll) ---------- */
  var cv=$('#stars'),cx=cv.getContext('2d'),W=0,H=0,DPR=Math.min(2,devicePixelRatio||1),S=[],N=innerWidth<700?260:520,warp=0,warpT=0;
  function rs(){W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0)}
  function star(s,fresh){s.x=(Math.random()*2-1)*W;s.y=(Math.random()*2-1)*H;s.z=fresh?Math.random()*W:W;s.pz=s.z;s.c=Math.random()<.12?'255,200,150':(Math.random()<.2?'160,190,255':'255,255,255');return s}
  rs();for(var i=0;i<N;i++)S.push(star({},true));addEventListener('resize',rs);
  var hidden=false;document.addEventListener('visibilitychange',function(){hidden=document.hidden});
  (function loop(){requestAnimationFrame(loop);if(hidden)return;
    var v=lenis?Math.abs(lenis.velocity||0):0;
    warpT=Math.min(1,v/60)*.9+warp; var sp=(reduce?.2:1.1)+Math.min(warpT,1.6)*26;
    cx.clearRect(0,0,W,H);
    for(var i=0;i<S.length;i++){var s=S[i];s.pz=s.z;s.z-=sp;if(s.z<1){star(s);continue}
      var k=W*.5,x=s.x/s.z*k+W/2,y=s.y/s.z*k+H/2,px=s.x/s.pz*k+W/2,py=s.y/s.pz*k+H/2;
      if(x<-50||x>W+50||y<-50||y>H+50){star(s);continue}
      var a=Math.min(1,(1-s.z/W)*1.4),r=Math.max(.3,(1-s.z/W)*1.8);
      cx.strokeStyle='rgba('+s.c+','+a+')';cx.lineWidth=r;cx.beginPath();cx.moveTo(px,py);cx.lineTo(x+.1,y+.1);cx.stroke()}
  })();

  /* ---------- 4. hero: astronaut ---------- */
  var stage=$('.h-stage'),frame=$('.h-frame'),v=$('.h-head'),dome=$('.h-dome'),ring=$('.h-ring'),dot=$('.h-dot');
  var DUR=5.04,MID=DUR/2,shown=MID,target=MID,lastMove=-1e9,heroP=0;
  function frameX(px){var r=frame.getBoundingClientRect();return Math.max(0,Math.min(1,(px-r.left)/r.width))}
  function timeFor(nx){var k=Math.max(0,Math.min(1,(nx-.14)/.72));return k*DUR}
  v.addEventListener('loadedmetadata',function(){DUR=v.duration-.04;MID=DUR/2;shown=target=MID;v.currentTime=MID});
  v.addEventListener('seeked',function on(){v.classList.add('is-on');v.removeEventListener('seeked',on)});
  var SRC=v.getAttribute('data-src');
  if(!window.fetch||!window.URL)v.src=SRC;else fetch(SRC).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){v.src=URL.createObjectURL(b)}).catch(function(){v.src=SRC});

  var domeOn=false;
  function setDome(on){if(on===domeOn)return;domeOn=on;
    var u=U(),kf=[{opacity:0,transform:'translateY('+(-70*u)+'px) scale(.94)'},{opacity:1,transform:'translateY('+(6*u)+'px) scale(1.01)',offset:.75},{opacity:1,transform:'none'}];
    dome.animate(on?kf:kf.slice().reverse(),{duration:reduce?0:720,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'})}
  function syncDome(){setDome(heroP>.06)}

  var mx=-100,my=-100,rx=-100,ry=-100;
  stage.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){root.classList.add('is-pointer');mx=e.clientX;my=e.clientY}target=timeFor(frameX(e.clientX));lastMove=performance.now()});
  stage.addEventListener('pointerleave',function(){root.classList.remove('is-pointer')});
  var heroVis=true;
  (function tick(now){requestAnimationFrame(tick);if(!heroVis)return;
    if(now-lastMove>3500)target=MID+Math.sin((now-lastMove)/1600)*DUR*.32;
    shown+=(target-shown)*.14;
    if(!reduce&&!v.seeking&&v.readyState>=1&&Math.abs(v.currentTime-shown)>.03)v.currentTime=shown;
    rx+=(mx-rx)*.55;ry+=(my-ry)*.55;ring.style.transform='translate('+rx+'px,'+ry+'px)';dot.style.transform='translate('+mx+'px,'+my+'px)'})(performance.now());

  /* entrance */
  var E='cubic-bezier(.2,.8,.2,1)';
  function go(els,kf,o){els.forEach(function(el,i){el.animate(kf,{duration:o.d,delay:o.at+i*(o.st||0),easing:o.e||E,fill:'backwards'})})}
  if(!reduce&&Element.prototype.animate){
    go($$('.site-logo,.site-menu'),[{opacity:0,transform:'translateY(-12px)'},{opacity:1,transform:'none'}],{d:700,at:100,st:80});
    go($$('.h-eyebrow'),[{opacity:0,letterSpacing:'.9em'},{opacity:1,letterSpacing:'.46em'}],{d:900,at:250});
    go($$('.h-title'),[{opacity:0,transform:'translateY(26px) scale(.96)',filter:'blur(14px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{d:1100,at:380});
    go($$('.h-sub'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{d:700,at:800});
    go($$('.h-cap'),[{opacity:0},{opacity:1}],{d:700,at:1000,st:100});
  }

  /* ---------- 5. HUD + nebula tint ---------- */
  var hud=$('.site-hud'),hn=$('.hud-no',hud),ht=$('.hud-t',hud),top=$('.site-top');
  function tint(el){var t=(el.getAttribute('data-tint')||'').split(',');if(t.length<2)return;
    if(hasG)gsap.to(root,{'--n1':t[0],'--n2':t[1],duration:1.6,ease:'sine.inOut',overwrite:'auto'});else{root.style.setProperty('--n1',t[0]);root.style.setProperty('--n2',t[1])}
    var no=el.getAttribute('data-no'),tt=el.getAttribute('data-t');if(no){hn.textContent=no;ht.textContent=tt}}
  addEventListener('scroll',function(){var h=document.documentElement.scrollHeight-innerHeight;hud.style.setProperty('--p',(scrollY/h).toFixed(4));
    top.classList.toggle('glass',scrollY>innerHeight*1.2);hud.classList.toggle('on',scrollY>innerHeight*1.6)},{passive:true});

  if(!hasG||reduce){ // graceful: no choreography
    $$('[data-tint]').forEach(function(el){new IntersectionObserver(function(es){if(es[0].isIntersecting)tint(el)},{rootMargin:'-45% 0px -50% 0px'}).observe(el)});
    $$('.chap-word').forEach(function(w){w.style.transform='translate(-50%,-50%)';w.style.left='50%'});
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* hero: helmet closes, camera flies into the visor, then out into space */
  var htl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'.hero-x',start:'top top',end:'+=170%',pin:true,scrub:1,anticipatePin:1,
    onUpdate:function(s){heroP=s.progress;syncDome();warp=Math.sin(Math.min(1,Math.max(0,(s.progress-.3)/.7))*Math.PI)*1.2},
    onToggle:function(s){heroVis=s.isActive||s.progress<1;if(!s.isActive)warp=0}}});
  htl.fromTo('.h-copy',{y:0,opacity:1,filter:'blur(0px)'},{y:function(){return -90*U()},opacity:0,filter:'blur(12px)',duration:.22,immediateRender:false},0)
     .to('.h-cap',{opacity:0,duration:.12},0.02)
     .to('.h-frame',{scale:5.2,duration:.62,ease:'power2.in'},.26)
     .to('.h-frame',{opacity:0,filter:'blur(6px)',duration:.2},.7)
     .fromTo('.h-warp',{opacity:0,scale:.55,filter:'blur(16px)'},{opacity:1,scale:1,filter:'blur(0px)',duration:.2,ease:'power2.out'},.74)
     .to('.h-warp',{opacity:0,y:-40,duration:.08},.95);

  /* intro cards rise in from depth */
  gsap.from('#works .wrap',{scale:.82,opacity:0,filter:'blur(10px)',ease:'none',scrollTrigger:{trigger:'#works',start:'top 95%',end:'top 35%',scrub:1}});

  /* chapter covers: the word drifts in while the cover rises, then it pins and we fly through the orb */
  $$('.chap').forEach(function(ch){
    var word=$('.chap-word',ch),orb=$('.orb',ch),tx=$$('.chap-tx>*',ch),hint=$('.chap-hint',ch);
    var wx=function(k){return function(){return innerWidth*(.85-k*(1.05))-k*word.offsetWidth*.55}};
    gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:ch,start:'top bottom',end:'top top',scrub:1}})
      .fromTo(word,{x:wx(0)},{x:wx(.42),duration:1},0)
      .fromTo(orb,{scale:.3,opacity:0,rotate:-30},{scale:1,opacity:1,rotate:0,duration:.85,ease:'power2.out'},.15)
      .fromTo(tx,{y:60,opacity:0,filter:'blur(8px)'},{y:0,opacity:1,filter:'blur(0px)',stagger:.06,duration:.4,ease:'power2.out'},.55);
    gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:ch,start:'top top',end:'+=115%',pin:true,scrub:1,anticipatePin:1,
      onUpdate:function(s){warp=s.progress>.4?Math.sin((s.progress-.4)/.6*Math.PI)*1.1:0},onLeave:function(){warp=0},onLeaveBack:function(){warp=0}}})
      .fromTo(word,{x:wx(.42)},{x:wx(1),duration:1},0)
      .to(hint,{opacity:0,duration:.1},.2)
      .to(tx,{y:-50,opacity:0,stagger:.03,duration:.2},.36)
      .to(orb,{scale:4.6,opacity:0,filter:'blur(10px)',duration:.5,ease:'power2.in'},.42);
  });

  /* each work's header settles in from slight depth */
  $$('.wk .wh').forEach(function(el){gsap.from(el,{y:80,opacity:.0,ease:'none',scrollTrigger:{trigger:el,start:'top 100%',end:'top 55%',scrub:1}})});
  $$('.final .box2').forEach(function(el){gsap.from(el,{scale:.9,opacity:0,ease:'none',scrollTrigger:{trigger:el,start:'top 95%',end:'top 50%',scrub:1}})});

  /* tint + hud: created after the pins so their positions include pin spacing */
  $$('[data-tint]').forEach(function(el){ScrollTrigger.create({trigger:el,start:'top 55%',end:'bottom 55%',onToggle:function(s){if(s.isActive)tint(el)}})});

  /* refresh after media sizes settle */
  addEventListener('load',function(){ScrollTrigger.refresh()});
  setTimeout(function(){ScrollTrigger.refresh()},1500);
})();