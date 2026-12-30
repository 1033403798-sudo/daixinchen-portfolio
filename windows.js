/*
  Window animations for 代欣辰 works page.
  - medium-zoom (MIT) https://github.com/francoischalifour/medium-zoom : screenshots open as a floating window from where they sit
  - vanilla-tilt.js (MIT) https://github.com/micku7zu/vanilla-tilt.js : 3D tilt and glare on product windows and cards
*/
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. zoom windows */
  if (window.mediumZoom) {
    var zoom = mediumZoom({ margin: 32, background: 'rgba(0,0,0,.88)', scrollOffset: 24 });
    var attach = function(root){ root.querySelectorAll('img.zoom:not([data-zoomed])').forEach(function(img){ img.setAttribute('data-zoomed',''); zoom.attach(img); }); };
    attach(document);
    new MutationObserver(function(ms){ ms.forEach(function(m){ m.addedNodes.forEach(function(n){ if (n.nodeType === 1) attach(n.parentNode || n); }); }); })
      .observe(document.body, { childList: true, subtree: true });
    zoom.on('open', function(){ document.documentElement.classList.add('zooming'); });
    zoom.on('closed', function(){ document.documentElement.classList.remove('zooming'); });
  }

  /* 2. tilt windows */
  if (window.VanillaTilt && fine && !reduce) {
    var opts = { max: 5, speed: 600, perspective: 1400, glare: true, 'max-glare': .12, scale: 1.01, easing: 'cubic-bezier(0.22,1,0.36,1)', gyroscope: false };
    var tilt = function(el, o){ if (el.vanillaTilt) return; VanillaTilt.init(el, Object.assign({}, opts, o || {})); };
    var tiltAll = function(root){
      root.querySelectorAll('.split .frame').forEach(function(el){ tilt(el); });
      root.querySelectorAll('.wcard').forEach(function(el){ tilt(el, { max: 6 }); });
      root.querySelectorAll('.al .cv').forEach(function(el){ tilt(el, { max: 8, 'max-glare': .2, scale: 1.02 }); });
      root.querySelectorAll('.shot').forEach(function(el){ tilt(el, { max: 10, glare: false, scale: 1.04 }); });
    };
    // windows that also do the opening animation: start tilting only after they finish opening
    document.querySelectorAll('.frame.rv').forEach(function(el){
      var go = function(){ if (el.classList.contains('in')) { setTimeout(function(){ tilt(el); }, 900); return true; } };
      if (!go()) new MutationObserver(function(_, ob){ if (go()) ob.disconnect(); }).observe(el, { attributes: true, attributeFilter: ['class'] });
    });
    tiltAll(document);
    new MutationObserver(function(){ tiltAll(document); }).observe(document.body, { childList: true, subtree: true });
  }
})();
