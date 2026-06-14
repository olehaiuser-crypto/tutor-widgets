(function(){
  var DEPS={
    katexCSS:'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css',
    katexJS:'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js',
    chartJS:'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js'
  };
  var LINE='#534AB7', FILL='rgba(83,74,183,0.12)';
  var cache={};
  function loadCSS(href){ if(cache[href])return; cache[href]=1; var l=document.createElement('link'); l.rel='stylesheet'; l.href=href; document.head.appendChild(l); }
  function loadJS(src){ if(cache[src])return cache[src]; cache[src]=new Promise(function(res,rej){ var s=document.createElement('script'); s.src=src; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); return cache[src]; }
  function el(sel){ return typeof sel==='string'?document.querySelector(sel):sel; }
  function cssVar(name,fb){ var v=getComputedStyle(document.body).getPropertyValue(name); v=(v||'').trim(); return v||fb; }
  function decimals(step){ var s=String(step); return s.indexOf('.')>=0?s.split('.')[1].length:0; }

  function formulas(sel,list,opts){
    opts=opts||{}; loadCSS(DEPS.katexCSS);
    var host=el(sel); if(!host)return; host.innerHTML=''; host.style.cssText='display:flex; flex-direction:column; gap:1rem; padding:1rem 0;';
    loadJS(DEPS.katexJS).then(function(){
      list.forEach(function(f){
        var item=(typeof f==='string')?{tex:f}:f;
        var card=document.createElement('div');
        card.style.cssText='background:var(--color-background-secondary); border-radius:var(--border-radius-lg); padding:1rem 1.25rem;';
        var math=document.createElement('div'); math.style.cssText='font-size:20px; overflow-x:auto;';
        try{ window.katex.render(item.tex,math,{throwOnError:false,displayMode:opts.display!==false}); }
        catch(e){ math.textContent=item.tex; }
        card.appendChild(math);
        if(item.note){ var n=document.createElement('div'); n.style.cssText='font-size:13px; color:var(--color-text-secondary); margin-top:8px;'; n.textContent=item.note; card.appendChild(n); }
        host.appendChild(card);
      });
    });
  }

  function chart(sel,cfg){
    var host=el(sel); if(!host)return; host.innerHTML=''; host.style.padding='1rem 0';
    var vals={}; (cfg.controls||[]).forEach(function(c){ vals[c.name]=c.value; });
    var ctrlBox=document.createElement('div'); ctrlBox.style.cssText='display:flex; flex-direction:column; gap:10px; margin-bottom:1rem;';
    (cfg.controls||[]).forEach(function(c){
      var row=document.createElement('div'); row.style.cssText='display:flex; align-items:center; gap:12px;';
      var lab=document.createElement('label'); lab.textContent=c.label||c.name; lab.style.cssText='font-size:14px; color:var(--color-text-secondary);';
      var inp=document.createElement('input'); inp.type='range'; inp.min=c.min; inp.max=c.max; inp.step=c.step==null?1:c.step; inp.value=c.value; inp.style.flex='1';
      var dec=decimals(c.step==null?1:c.step);
      var out=document.createElement('span'); out.style.cssText='font-size:14px; font-weight:500; min-width:44px; text-align:right;'; out.textContent=Number(c.value).toFixed(dec);
      inp.addEventListener('input',function(){ vals[c.name]=+inp.value; out.textContent=(+inp.value).toFixed(dec); refresh(); });
      row.appendChild(lab); row.appendChild(inp); row.appendChild(out); ctrlBox.appendChild(row);
    });
    host.appendChild(ctrlBox);
    var rlab,rval;
    if(cfg.readout){
      var rl=document.createElement('div'); rl.style.cssText='display:flex; align-items:baseline; gap:8px; margin-bottom:1rem;';
      rlab=document.createElement('span'); rlab.style.cssText='font-size:14px; color:var(--color-text-secondary);';
      rval=document.createElement('span'); rval.style.cssText='font-size:24px; font-weight:500;';
      rl.appendChild(rlab); rl.appendChild(rval); host.appendChild(rl);
    }
    var wrap=document.createElement('div'); wrap.style.cssText='position:relative; height:'+(cfg.height||260)+'px;';
    var cv=document.createElement('canvas'); wrap.appendChild(cv); host.appendChild(wrap);
    var chartObj;
    function build(v){
      var s=cfg.series(v), data;
      if(Array.isArray(s)){ data={labels:cfg.labels||s.map(function(_,i){return i;}), datasets:[{data:s}]}; }
      else { data=s; }
      data.datasets.forEach(function(ds){
        if(cfg.type==='bar'){ if(!ds.backgroundColor)ds.backgroundColor=LINE; if(ds.borderRadius==null)ds.borderRadius=3; }
        else { if(!ds.borderColor)ds.borderColor=LINE; if(!ds.backgroundColor)ds.backgroundColor=FILL; if(ds.fill==null)ds.fill=true; if(ds.tension==null)ds.tension=0.25; if(ds.pointRadius==null)ds.pointRadius=0; }
      });
      return data;
    }
    function setReadout(){ if(cfg.readout){ var r=cfg.readout(vals); rlab.textContent=r.label||''; rval.textContent=r.value; } }
    function refresh(){ chartObj.data=build(vals); chartObj.update(); setReadout(); }
    loadJS(DEPS.chartJS).then(function(){
      var C=window.Chart;
      C.defaults.color=cssVar('--color-text-secondary','#888');
      C.defaults.borderColor=cssVar('--color-border-tertiary','rgba(0,0,0,.1)');
      C.defaults.font.family='inherit';
      chartObj=new C(cv,{type:cfg.type||'line', data:build(vals),
        options:{responsive:true, maintainAspectRatio:false,
          plugins:{legend:{display:cfg.legend||false}},
          scales:{ x:{title:{display:!!cfg.x,text:cfg.x||''}},
                   y:{ max:cfg.yMax, min:cfg.yMin, ticks:{ callback:function(val){ return cfg.yFmt?cfg.yFmt(val):Number(val).toLocaleString(); } } } }}});
      setReadout();
    });
  }

  function plotter(sel,cfg){
    var host=el(sel); if(!host)return; host.innerHTML=''; host.style.padding='1rem 0';
    var ctrlBox=document.createElement('div'); ctrlBox.style.cssText='display:flex; flex-direction:column; gap:10px; margin-bottom:1rem;'; host.appendChild(ctrlBox);
    var wrap=document.createElement('div'); wrap.style.cssText='position:relative;';
    var cv=document.createElement('canvas'); cv.style.cssText='width:100%; height:'+(cfg.height||300)+'px; display:block;'; wrap.appendChild(cv); host.appendChild(wrap);
    var eq=document.createElement('div'); eq.style.cssText='font-family:var(--font-mono); font-size:13px; color:var(--color-text-secondary); margin-top:8px;'; host.appendChild(eq);
    var ctx=cv.getContext('2d');
    var dom={xmin:cfg.xmin!=null?cfg.xmin:-6.5, xmax:cfg.xmax!=null?cfg.xmax:6.5, ymin:cfg.ymin!=null?cfg.ymin:-3.2, ymax:cfg.ymax!=null?cfg.ymax:3.2};
    var p={};
    (cfg.params||[]).forEach(function(par){
      p[par.name]=par.value;
      var row=document.createElement('div'); row.style.cssText='display:flex; align-items:center; gap:12px;';
      var lab=document.createElement('label'); lab.textContent=par.label||par.name; lab.style.cssText='font-size:14px; min-width:20px; color:var(--color-text-secondary);';
      var inp=document.createElement('input'); inp.type='range'; inp.min=par.min; inp.max=par.max; inp.step=par.step==null?0.1:par.step; inp.value=par.value; inp.style.flex='1';
      var dec=decimals(par.step==null?0.1:par.step);
      var out=document.createElement('span'); out.style.cssText='font-size:14px; font-weight:500; min-width:34px; text-align:right;'; out.textContent=Number(par.value).toFixed(dec);
      inp.addEventListener('input',function(){ p[par.name]=+inp.value; out.textContent=(+inp.value).toFixed(dec); draw(); });
      row.appendChild(lab); row.appendChild(inp); row.appendChild(out); ctrlBox.appendChild(row);
    });
    var funcs=cfg.funcs||[{f:cfg.f,color:LINE}];
    function X(x,w){ return (x-dom.xmin)/(dom.xmax-dom.xmin)*w; }
    function Y(y,h){ return h-(y-dom.ymin)/(dom.ymax-dom.ymin)*h; }
    function draw(){
      var w=cv.clientWidth,h=cv.clientHeight,i; ctx.clearRect(0,0,w,h);
      ctx.strokeStyle=cssVar('--color-border-tertiary','rgba(0,0,0,.12)'); ctx.lineWidth=1;
      for(i=Math.ceil(dom.xmin);i<=dom.xmax;i++){ ctx.beginPath(); ctx.moveTo(X(i,w),0); ctx.lineTo(X(i,w),h); ctx.stroke(); }
      for(i=Math.ceil(dom.ymin);i<=dom.ymax;i++){ ctx.beginPath(); ctx.moveTo(0,Y(i,h)); ctx.lineTo(w,Y(i,h)); ctx.stroke(); }
      ctx.strokeStyle=cssVar('--color-text-tertiary','rgba(0,0,0,.4)'); ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.moveTo(0,Y(0,h)); ctx.lineTo(w,Y(0,h)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X(0,w),0); ctx.lineTo(X(0,w),h); ctx.stroke();
      funcs.forEach(function(fn){
        ctx.strokeStyle=fn.color||LINE; ctx.lineWidth=2; ctx.beginPath();
        var first=true,N=700,k;
        for(k=0;k<=N;k++){ var x=dom.xmin+(dom.xmax-dom.xmin)*k/N; var y=fn.f(x,p); var py=Y(y,h);
          if(!isFinite(y)||py<-2000||py>h+2000){ first=true; continue; }
          if(first){ ctx.moveTo(X(x,w),py); first=false; } else { ctx.lineTo(X(x,w),py); } }
        ctx.stroke();
      });
      eq.textContent=cfg.label?cfg.label(p):'';
    }
    function resize(){ var r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1; cv.width=r.width*dpr; cv.height=r.height*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); draw(); }
    window.addEventListener('resize',resize); resize();
  }

  window.Tutor={formulas:formulas, chart:chart, plotter:plotter, version:'1'};
})();
