var rt=Object.defineProperty;var at=(g,s,t)=>s in g?rt(g,s,{enumerable:!0,configurable:!0,writable:!0,value:t}):g[s]=t;var R=(g,s,t)=>at(g,typeof s!="symbol"?s+"":s,t);(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))o(i);new MutationObserver(i=>{for(const a of i)if(a.type==="childList")for(const r of a.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&o(r)}).observe(document,{childList:!0,subtree:!0});function t(i){const a={};return i.integrity&&(a.integrity=i.integrity),i.referrerPolicy&&(a.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?a.credentials="include":i.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function o(i){if(i.ep)return;i.ep=!0;const a=t(i);fetch(i.href,a)}})();function lt(g){const s=document.getElementById(g);if(!s)return;s.innerHTML=`
    <div class="geofence-wrapper">
      <div class="toolbar">
        <button id="btn-draw" class="action-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>
          绘制临时禁飞区
        </button>
        <button id="btn-clear" class="action-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
          清除重置
        </button>
        <span class="status-indicator" id="status-text">系统就绪：请先划定禁飞区域</span>
      </div>
      
      <div class="canvas-container" id="canvas-wrapper">
        <canvas id="geofence-canvas"></canvas>
        <div class="drone-entity" id="drone"draggable="false">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-main)" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M7 7h10v10H7z"/>
            <circle cx="7" cy="7" r="2"/>
            <circle cx="17" cy="7" r="2"/>
            <circle cx="7" cy="17" r="2"/>
            <circle cx="17" cy="17" r="2"/>
          </svg>
        </div>
        <div class="alert-overlay" id="alert-banner">
          ⚠️ 警告：检测到无人机侵入受限空域，已触发强制返航！
        </div>
      </div>
      
      <div class="algo-explanation">
        <strong>底层算法感知 (Ray-Casting Algorithm):</strong> 
        系统通过向无人机坐标系水平发射一条虚拟射线，计算射线与电子围栏多边形各条边的交点个数。如果交点数为<strong>奇数</strong>，则判定无人机进入禁飞区内部（侵入）；若为偶数则在安全区外。
      </div>
    </div>
  `;let t="idle",o=[],i={x:300,y:200,radius:80,minAlt:50,maxAlt:200},a=!1,r=100;document.getElementById("canvas-wrapper").insertAdjacentHTML("beforeend",`
      <div class="alt-control" style="position: absolute; right: 20px; top: 20px; background: rgba(0,0,0,0.6); padding: 15px; border-radius: 8px; border: 1px solid var(--glass-border); width: 220px; color: var(--text-main);">
        <h4 style="margin-bottom: 10px; font-size: 14px; display:flex; justify-content:space-between;">
          <span>飞行器高程 (Z轴)</span>
          <span id="alt-display" style="color: var(--accent-blue);">100 m</span>
        </h4>
        <input type="range" id="drone-alt-slider" min="0" max="300" value="100" style="width:100%; cursor: pointer;">
        <div style="margin-top: 15px; font-size: 12px; color: var(--text-muted); line-height: 1.5;">
          <strong>空域分层法则：</strong><br>
          <span style="color: #ef4444;">◆</span> 红色多边形：全高程禁飞限制区 (TFR)<br>
          <span style="color: #f59e0b;">●</span> 橙色圆柱体：特定高程限制区 (50m - 200m)
        </div>
      </div>
      <div id="telemetry-log" style="position: absolute; left: 20px; bottom: 20px; background: rgba(0,0,0,0.8); padding: 12px; border-radius: 6px; font-family: monospace; font-size: 11px; color: #4ade80; width: 280px; max-height: 120px; overflow-y: auto; box-shadow: 0 0 10px rgba(0,0,0,0.5);">
         > 飞控系统初始化成功...<br>
         > GPS 3D FIX <br>
      </div>
    `);const f=document.getElementById("geofence-canvas"),d=f.getContext("2d"),h=document.getElementById("canvas-wrapper"),E=document.getElementById("btn-draw"),u=document.getElementById("btn-clear"),x=document.getElementById("status-text"),I=document.getElementById("drone"),T=document.getElementById("alert-banner"),v=document.getElementById("drone-alt-slider"),L=document.getElementById("alt-display"),H=document.getElementById("telemetry-log");function S(e,p=!1){const w=new Date().toISOString().substring(11,19),b=p?"#ef4444":"#4ade80";H.innerHTML+=`<span style="color:${b}">[${w}] ${e}</span><br>`,H.scrollTop=H.scrollHeight}function C(){f.width=h.clientWidth,f.height=h.clientHeight,i.x=f.width*.7,i.y=f.height*.4,A()}window.addEventListener("resize",C),setTimeout(C,100);let l={x:50,y:h.clientHeight/2};const M=()=>{I.style.left=`${l.x}px`,I.style.top=`${l.y}px`};setTimeout(M,100);function m(e,p){let w=e.x,b=e.y,k=!1;for(let B=0,D=p.length-1;B<p.length;D=B++){let G=p[B].x,N=p[B].y,W=p[D].x,X=p[D].y;N>b!=X>b&&w<(W-G)*(b-N)/(X-N)+G&&(k=!k)}return k}function j(e,p,w){if(w<i.minAlt||w>i.maxAlt)return!1;const b=e-i.x,k=p-i.y;return b*b+k*k<=i.radius*i.radius}function A(){d.clearRect(0,0,f.width,f.height),d.strokeStyle="rgba(255, 255, 255, 0.05)",d.lineWidth=1;for(let e=0;e<f.width;e+=40)d.beginPath(),d.moveTo(e,0),d.lineTo(e,f.height),d.stroke();for(let e=0;e<f.height;e+=40)d.beginPath(),d.moveTo(0,e),d.lineTo(f.width,e),d.stroke();if(d.beginPath(),d.arc(i.x,i.y,i.radius,0,Math.PI*2),r>=i.minAlt&&r<=i.maxAlt?(d.fillStyle="rgba(245, 158, 11, 0.3)",d.strokeStyle="rgba(245, 158, 11, 0.9)"):(d.fillStyle="rgba(245, 158, 11, 0.05)",d.strokeStyle="rgba(245, 158, 11, 0.3)"),d.fill(),d.setLineDash([8,8]),d.lineWidth=2,d.stroke(),d.fillStyle="rgba(255,255,255,0.7)",d.font="12px Inter",d.fillText(`特定限制区 (Alt: ${i.minAlt}-${i.maxAlt}m)`,i.x-60,i.y+4),o.length>0){d.beginPath(),d.moveTo(o[0].x,o[0].y);for(let e=1;e<o.length;e++)d.lineTo(o[e].x,o[e].y);t==="idle"&&o.length>2?(d.closePath(),d.fillStyle="rgba(239, 68, 68, 0.2)",d.fill(),d.strokeStyle="rgba(239, 68, 68, 0.8)",d.setLineDash([5,5])):(d.strokeStyle="rgba(59, 130, 246, 0.8)",d.setLineDash([])),d.lineWidth=2,d.stroke(),o.forEach(e=>{d.beginPath(),d.arc(e.x,e.y,4,0,Math.PI*2),d.fillStyle=t==="idle"?"#ef4444":"#3b82f6",d.fill()})}d.setLineDash([])}function z(){if(t!=="idle")return;const e={x:l.x+20,y:l.y+20};if(o.length>2&&m(e,o)){y("多边形全高程禁飞区 (Ray-Casting 碰撞)");return}if(j(e.x,e.y,r)){y(`圆柱体空域侵入 (当前高度 ${r}m 属于受限带)`);return}}let $;function y(e){T.style.display!=="block"&&(S(`FATAL ERROR: 侵入受限空域! [${e}]`,!0),S("自动飞控执行 RTH (强制返航) 程序...",!0),T.innerHTML=`⚠️ <strong>警告：检测到无人机侵入受限空域</strong><br><span style="font-size:12px; font-weight:normal;">原因：${e}</span>`,T.style.display="block",I.classList.add("alert-blink"),a=!1,clearTimeout($),$=setTimeout(()=>{T.style.display="none",I.classList.remove("alert-blink"),I.style.transition="all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)",l={x:50,y:h.clientHeight/2},M(),setTimeout(()=>{I.style.transition="none",S("RTH 完成，飞行器已在此前锁定起点安全降落。")},850)},2500))}v.addEventListener("input",e=>{r=parseInt(e.target.value),L.innerText=`${r} m`;const p=.5+r/300*.8;I.style.transform=`scale(${p})`,a||z(),A()}),E.addEventListener("click",()=>{t="drawing_poly",o=[],x.innerHTML="👉 左击绘制 TFR 顶点，右击闭合空域。",x.style.color="var(--accent-blue)",A()}),u.addEventListener("click",()=>{t="idle",o=[],x.innerText="已撤销自定义多边形空域。",x.style.color="var(--text-muted)",S("管理员发令：撤销TFR多边形临时限制区。"),A()}),f.addEventListener("mousedown",e=>{if(t==="drawing_poly")if(e.button===0){const p=f.getBoundingClientRect();o.push({x:e.clientX-p.left,y:e.clientY-p.top}),A()}else e.button===2&&o.length>2&&(t="idle",x.innerText="TFR 多边形禁飞区已生效。",x.style.color="#ef4444",S(`发布 TFR 空域警告，生成 ${o.length} 边形防护篱笆。`),A())}),f.addEventListener("contextmenu",e=>{t!=="idle"&&e.preventDefault()}),I.addEventListener("mousedown",()=>{t==="idle"&&(a=!0,I.style.cursor="grabbing")});let n=0;window.addEventListener("mousemove",e=>{if(a){const p=h.getBoundingClientRect();let w=e.clientX-p.left-20,b=e.clientY-p.top-20;if(w=Math.max(0,Math.min(w,p.width-40)),b=Math.max(0,Math.min(b,p.height-40)),l={x:w,y:b},M(),z(),n++,n%15===0){const k=(w/p.width*.01+31.23).toFixed(5),B=(b/p.height*.01+121.47).toFixed(5);S(`GPS: N${k} E${B} | Alt: ${r}m`)}}}),window.addEventListener("mouseup",()=>{a&&(a=!1,I.style.cursor="grab",S("失去飞手指令，悬停 Hold 模式。"))})}function dt(g){const s=document.getElementById(g);if(!s)return;s.innerHTML=`
    <div class="path-wrapper" style="display:flex; flex-direction:column; height:100%; width:100%;">
      <div class="toolbar" style="padding:12px 20px; background:rgba(0,0,0,0.4); border-bottom:1px solid var(--glass-border); display:flex; gap:16px; align-items:center;">
        <div class="control-group">
          <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">地形/障碍物设置</label>
          <div style="display:flex; gap:8px;">
            <button id="btn-random-obs" class="action-btn">🎲 随机生成城市路障</button>
            <button id="btn-clear-obs" class="action-btn">🗑️ 清空所有障碍</button>
          </div>
        </div>
        
        <div class="control-group" style="margin-left:20px;">
          <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">算法控制 (A* Heuristic)</label>
          <div style="display:flex; gap:8px; align-items:center;">
            <button id="btn-find-path" class="action-btn" style="background:rgba(16,185,129,0.2); border-color:#10b981;">🚀 启动 3D 寻路避障</button>
            <select id="algo-speed" style="background:var(--glass-bg); color:var(--text-main); border:1px solid var(--glass-border); padding:6px; border-radius:4px; font-size:13px;">
              <option value="50">速度: 慢 (动画演示)</option>
              <option value="10" selected>速度: 中</option>
              <option value="0">速度: 极速 (瞬间计算)</option>
            </select>
          </div>
        </div>
        <span id="path-status" style="margin-left:auto; font-size:13px; color:var(--accent-blue);">拖动 <span style="color:#10b981">S(起点)</span> 或 <span style="color:#ef4444">E(终点)</span> / 点击空白处添加障碍物</span>
      </div>

      <div class="canvas-container" id="grid-wrapper" style="flex-grow:1; position:relative; background:#0f111a; cursor:crosshair; display:flex; justify-content:center; align-items:center; overflow:hidden;">
        <canvas id="path-canvas" style="box-shadow: 0 0 20px rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.1);"></canvas>
      </div>

      <div class="algo-explanation" style="background:rgba(0,0,0,0.6); padding:10px 20px; font-size:12px; color:var(--text-muted); border-top:1px solid var(--glass-border); line-height:1.5; display:flex; justify-content:space-between;">
        <div>
          <strong>核心启发式算法 (A* Star):</strong>
          <code>f(n) = g(n) + h(n)</code><br>
          系统实时评估每一步的实际代价 <code>g(n)</code> (飞行能耗) 与预估代价 <code>h(n)</code> (到终点的曼哈顿/欧几里得距离)。
        </div>
        <div id="path-stats" style="text-align:right; color:#3b82f6; font-family:monospace;">
           等待寻址...
        </div>
      </div>
    </div>
  `;const t=40,o=25;let i,a;class r{constructor(e,p){R(this,"i");R(this,"j");R(this,"f",0);R(this,"g",0);R(this,"h",0);R(this,"neighbors",[]);R(this,"previous",null);R(this,"wall",!1);this.i=e,this.j=p}addNeighbors(e){let p=this.i,w=this.j;p<t-1&&this.neighbors.push(e[p+1][w]),p>0&&this.neighbors.push(e[p-1][w]),w<o-1&&this.neighbors.push(e[p][w+1]),w>0&&this.neighbors.push(e[p][w-1]),p>0&&w>0&&this.neighbors.push(e[p-1][w-1]),p<t-1&&w>0&&this.neighbors.push(e[p+1][w-1]),p>0&&w<o-1&&this.neighbors.push(e[p-1][w+1]),p<t-1&&w<o-1&&this.neighbors.push(e[p+1][w+1])}}let c=[],f=[],d=[],h,E,u=[],x=!1;const I=document.getElementById("grid-wrapper"),T=document.getElementById("path-canvas"),v=T.getContext("2d"),L=document.getElementById("path-status"),H=document.getElementById("path-stats");function S(){c=new Array(t);for(let n=0;n<t;n++){c[n]=new Array(o);for(let e=0;e<o;e++)c[n][e]=new r(n,e)}for(let n=0;n<t;n++)for(let e=0;e<o;e++)c[n][e].addNeighbors(c);h=c[2][Math.floor(o/2)],E=c[t-3][Math.floor(o/2)],h.wall=!1,E.wall=!1,C()}function C(){f=[],d=[],u=[],f.push(h),x=!1;for(let n=0;n<t;n++)for(let e=0;e<o;e++)c[n][e].previous=null,c[n][e].f=0,c[n][e].g=0,c[n][e].h=0;L.innerText="准备就绪：可以修改地形或直接启动规划",H.innerHTML="距离: -- | 运算节点: 0",j()}function l(){let e=I.clientWidth-40,p=I.clientHeight-40;const w=Math.floor(e/t),b=Math.floor(p/o),k=Math.min(w,b,30);i=k,a=k,T.width=t*i,T.height=o*a,c.length===0&&S(),j()}window.addEventListener("resize",l),setTimeout(l,100);function M(n,e){return Math.sqrt(Math.pow(n.i-e.i,2)+Math.pow(n.j-e.j,2))}function m(n,e){v.fillStyle=e,v.fillRect(n.i*i+1,n.j*a+1,i-2,a-2)}function j(){v.clearRect(0,0,T.width,T.height);for(let n=0;n<t;n++)for(let e=0;e<o;e++){const p=c[n][e];p.wall?(m(p,"rgba(148, 163, 184, 0.7)"),v.fillStyle="rgba(71, 85, 105, 0.9)",v.fillRect(p.i*i+3,p.j*a+3,i-6,a-6)):m(p,"rgba(30, 41, 59, 0.3)")}if(x){for(let n=0;n<d.length;n++)m(d[n],"rgba(239, 68, 68, 0.2)");for(let n=0;n<f.length;n++)m(f[n],"rgba(59, 130, 246, 0.3)")}if(u.length>0){v.beginPath(),v.moveTo(u[0].i*i+i/2,u[0].j*a+a/2);for(let n=1;n<u.length;n++)v.lineTo(u[n].i*i+i/2,u[n].j*a+a/2);v.strokeStyle="#10b981",v.lineWidth=4,v.lineCap="round",v.lineJoin="round",v.shadowBlur=10,v.shadowColor="#10b981",v.stroke(),v.shadowBlur=0}m(h,"#10b981"),v.fillStyle="white",v.font="bold 14px Inter",v.textAlign="center",v.textBaseline="middle",v.fillText("S",h.i*i+i/2,h.j*a+a/2),m(E,"#ef4444"),v.fillStyle="white",v.fillText("E",E.i*i+i/2,E.j*a+a/2)}function A(){if(f.length>0){let n=0;for(let b=0;b<f.length;b++)f[b].f<f[n].f&&(n=b);let e=f[n];if(e===E){L.innerText="✅ 规划完成：找到最优航线",x=!1,u=[];let b=e;for(u.push(b);b.previous;)u.push(b.previous),b=b.previous;H.innerHTML=`物理路点: <strong>${u.length}</strong> | 搜索广度: ${d.length}`;return}let p=f.indexOf(e);f.splice(p,1),d.push(e);let w=e.neighbors;for(let b=0;b<w.length;b++){let k=w[b];if(!d.includes(k)&&!k.wall){let B=e.g+M(k,e),D=!1;f.includes(k)?B<k.g&&(k.g=B,D=!0):(k.g=B,D=!0,f.push(k)),D&&(k.h=M(k,E),k.f=k.g+k.h,k.previous=e)}}}else{L.innerText="❌ 警告：航线被完全封堵，无法抵达目的地！",L.style.color="#ef4444",x=!1;return}}async function z(){const n=document.getElementById("algo-speed"),e=parseInt(n.value);for(C(),x=!0,L.innerText="🔄 无人机飞控进行高频路径演算中...",L.style.color="var(--accent-blue)";x;)A(),j(),e>0&&await new Promise(p=>setTimeout(p,e));j()}document.getElementById("btn-random-obs").addEventListener("click",()=>{for(let n=0;n<t;n++)for(let e=0;e<o;e++)c[n][e]!==h&&c[n][e]!==E&&(c[n][e].wall=Math.random()<.28);C()}),document.getElementById("btn-clear-obs").addEventListener("click",()=>{for(let n=0;n<t;n++)for(let e=0;e<o;e++)c[n][e].wall=!1;C()}),document.getElementById("btn-find-path").addEventListener("click",()=>{x||z()});let $=null,y=!1;T.addEventListener("mousedown",n=>{if(x)return;y=!0;const e=T.getBoundingClientRect(),p=n.clientX-e.left,w=n.clientY-e.top,b=Math.floor(p/i),k=Math.floor(w/a);if(b<0||b>=t||k<0||k>=o)return;const B=c[b][k];B===h?$="start":B===E?$="end":(B.wall=!B.wall,$=B.wall?"wall":"eraser",C())}),window.addEventListener("mousemove",n=>{if(!y||!$||x)return;const e=T.getBoundingClientRect(),p=n.clientX-e.left,w=n.clientY-e.top,b=Math.floor(p/i),k=Math.floor(w/a);if(b<0||b>=t||k<0||k>=o)return;const B=c[b][k];if($==="start"&&!B.wall&&B!==E){h=B,C();const D=document.getElementById("algo-speed");parseInt(D.value)===0&&z()}else if($==="end"&&!B.wall&&B!==h){E=B,C();const D=document.getElementById("algo-speed");parseInt(D.value)===0&&z()}else $==="wall"&&B!==h&&B!==E?(B.wall=!0,C()):$==="eraser"&&B!==h&&B!==E&&(B.wall=!1,C())}),window.addEventListener("mouseup",()=>{y=!1,$=null})}function ct(g){const s=document.getElementById(g);if(!s)return;if(s.innerHTML=`
    <div class="payload-wrapper" style="display:flex; height:100%; color:var(--text-main); font-family:Inter, sans-serif;">
      
      <!-- 控制面板 (左侧) -->
      <div class="control-panel" style="width: 380px; background:rgba(30,41,59,0.7); padding:24px; border-right:1px solid var(--glass-border); display:flex; flex-direction:column; gap:24px; overflow-y:auto; position:relative; z-index:2;">
        <h3 style="font-size:16px; margin-bottom:8px; display:flex; align-items:center; gap:8px;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14H4z"/></svg>
          飞行物理核心参数
        </h3>
        
        <div class="slider-group">
          <div class="slider-header" style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:13px;">
            <label style="color:var(--text-muted);">电池可用容量 (Wh)</label>
            <span id="val-battery" style="color:var(--accent-blue); font-weight:600; text-shadow:0 0 8px rgba(59,130,246,0.5);">200 Wh</span>
          </div>
          <input type="range" class="glow-slider payload-sl" id="slider-battery" min="50" max="500" value="200" step="10" style="width:100%; color:var(--accent-blue);">
        </div>

        <div class="slider-group">
          <div class="slider-header" style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:13px;">
            <label style="color:var(--text-muted);">有效挂载负荷 (kg)</label>
            <span id="val-payload" style="color:#f59e0b; font-weight:600; text-shadow:0 0 8px rgba(245,158,11,0.5);">2.0 kg</span>
          </div>
          <input type="range" class="glow-slider payload-sl" id="slider-payload" min="0" max="10" value="2" step="0.5" style="width:100%; color:#f59e0b;">
        </div>

        <div class="slider-group">
          <div class="slider-header" style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:13px;">
            <label style="color:var(--text-muted);">迎面环境风速 (m/s)</label>
            <span id="val-wind" style="color:#10b981; font-weight:600; text-shadow:0 0 8px rgba(16,185,129,0.5);">3.0 m/s</span>
          </div>
          <input type="range" class="glow-slider payload-sl" id="slider-wind" min="0" max="15" value="3" step="0.5" style="width:100%; color:#10b981;">
        </div>
        
        <div style="margin-top:auto; padding:16px; background:rgba(0,0,0,0.4); border-radius:12px; font-size:12px; color:var(--text-muted); line-height:1.6; border:1px solid rgba(255,255,255,0.05); box-shadow:inset 0 2px 10px rgba(0,0,0,0.5);">
          <strong>简化能量消耗公式:</strong><br>
          <code style="color:#a78bfa; font-family:monospace; display:block; margin:6px 0;">P = (W_base + W_payload)<br>&nbsp;&nbsp;&nbsp;&nbsp;* g * v_desc / η_prop</code>
          <div style="opacity:0.8; font-size:11px;">
            * P: 悬停及克服风阻所需计算功率<br>
            * W: 质量 | * g: 重力加速度<br>
            * 迎风面增加会导致非线性需电量飙升。
          </div>
        </div>
      </div>

      <!-- 数据可视化与反馈 (右侧) -->
      <div class="visualization-panel" style="flex-grow:1; background:radial-gradient(circle at 50% 50%, #1e293b 0%, #0f111a 100%); display:flex; flex-direction:column; padding:40px; position:relative; overflow:hidden;">
        
        <!-- Glassmorphism Stats Dashboard -->
        <div style="display:flex; justify-content:space-around; background:rgba(255,255,255,0.03); padding:24px; border-radius:16px; border:1px solid rgba(255,255,255,0.1); margin-bottom:40px; box-shadow: 0 8px 32px rgba(0,0,0,0.3); backdrop-filter:blur(10px); z-index:2;">
          <div style="text-align:center; position:relative;">
             <div style="font-size:12px; color:var(--text-muted); margin-bottom:8px; text-transform:uppercase; letter-spacing:1px;">理论续航时间</div>
             <div id="stat-time" style="font-size:42px; font-weight:800; color:var(--text-main); font-variant-numeric: tabular-nums;">0</div>
             <div style="font-size:14px; color:var(--text-muted); margin-top:-4px;">min</div>
             <div id="glow-time" style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:60px; height:60px; background:var(--text-main); filter:blur(30px); opacity:0.1; pointer-events:none;"></div>
          </div>
          <div style="width:1px; background:linear-gradient(to bottom, transparent, rgba(255,255,255,0.1), transparent);"></div>
          <div style="text-align:center; position:relative;">
             <div style="font-size:12px; color:var(--text-muted); margin-bottom:8px; text-transform:uppercase; letter-spacing:1px;">理论单程作业半径</div>
             <div id="stat-radius" style="font-size:42px; font-weight:800; color:var(--text-main); font-variant-numeric: tabular-nums;">0</div>
             <div style="font-size:14px; color:var(--text-muted); margin-top:-4px;">km</div>
             <div id="glow-radius" style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:60px; height:60px; background:var(--text-main); filter:blur(30px); opacity:0.1; pointer-events:none;"></div>
          </div>
          <div style="width:1px; background:linear-gradient(to bottom, transparent, rgba(255,255,255,0.1), transparent);"></div>
           <div style="text-align:center; position:relative;">
             <div style="font-size:12px; color:var(--text-muted); margin-bottom:8px; text-transform:uppercase; letter-spacing:1px;">当前动态功耗</div>
             <div id="stat-power" style="font-size:42px; font-weight:800; color:#ef4444; font-variant-numeric: tabular-nums; text-shadow:0 0 20px rgba(239,68,68,0.4);">0</div>
             <div style="font-size:14px; color:#ef4444; margin-top:-4px;">W</div>
             <div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:80px; height:60px; background:#ef4444; filter:blur(35px); opacity:0.15; pointer-events:none;"></div>
          </div>
        </div>

        <div style="flex-grow:1; position:relative; display:flex; align-items:center; justify-content:center;">
             
             <!-- Engine Thrust FX Below Drone -->
             <div id="thrust-fx" style="position:absolute; width:120px; height:180px; background:linear-gradient(to bottom, rgba(59,130,246,0.3) 0%, transparent 100%); filter:blur(15px); border-radius:50%; transform-origin:top center; opacity:0; pointer-events:none; z-index:0; top:calc(50% + 20px);"></div>

             <div id="drone-render" style="width:160px; height:160px; transition:transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); z-index:1; position:relative;">
                <svg viewBox="0 0 24 24" fill="none" stroke="#f8fafc" stroke-width="1.2" style="filter: drop-shadow(0 10px 15px rgba(0,0,0,0.5));">
                   <!-- Prop Shafts & Props -->
                   <path d="M5 10 L5 8 M19 10 L19 8" stroke="#cbd5e1"/>
                   <g class="prop" style="transform-origin:5px 8px;">
                      <ellipse cx="5" cy="8" rx="4" ry="1" fill="#94a3b8" opacity="0.8"/>
                   </g>
                   <g class="prop" style="transform-origin:19px 8px;">
                      <ellipse cx="19" cy="8" rx="4" ry="1" fill="#94a3b8" opacity="0.8"/>
                   </g>
                   
                   <!-- Body Top -->
                   <path d="M6 10 H18 Q20 10 20 12 H4 Q4 10 6 10 Z" fill="#3b82f6" stroke="none"/>
                   <!-- Body Bottom -->
                   <path d="M6 12 H18 Q19 14 16 14 H8 Q5 14 6 12 Z" fill="#1e40af" stroke="none"/>
                   
                   <!-- Battery Box Glow (Simulated) -->
                   <rect x="10.5" y="10" width="3" height="1.5" fill="#10b981" stroke="none" filter="blur(1px)"/>
                   <rect id="visual-battery" x="10.5" y="10" width="3" height="1.5" fill="#10b981" stroke="none"/>
                   
                   <!-- Payload Box hanging string -->
                   <line x1="12" y1="14" x2="12" y2="16" stroke="#94a3b8" stroke-width="0.5"/>
                   <!-- Payload Box -->
                   <rect id="visual-payload" x="9.5" y="16" width="5" height="4" fill="#f59e0b" stroke="#b45309" stroke-width="0.5" rx="0.5"/>
                   
                   <!-- Arms -->
                   <path d="M7 11 L5 10 M17 11 L19 10" stroke-width="1.5"/>
                </svg>
             </div>
             
             <!-- Wind visualization particles container -->
             <div id="wind-particles" style="position:absolute; top:0; left:0; width:100%; height:100%; pointer-events:none; overflow:hidden; z-index:3;"></div>
        </div>
      </div>
    </div>
  `,!document.getElementById("payload-style-v2")){const y=document.createElement("style");y.id="payload-style-v2",y.innerHTML=`
      .glow-slider { -webkit-appearance: none; background: rgba(255,255,255,0.1); border-radius:4px; outline:none; height:4px; }
      .glow-slider::-webkit-slider-thumb { -webkit-appearance:none; width:16px; height:16px; border-radius:50%; background:currentColor; cursor:pointer; box-shadow:0 0 12px currentColor; transition:transform 0.1s; }
      .glow-slider::-webkit-slider-thumb:hover { transform:scale(1.2); }
      @keyframes spin-blur { 
          0% { transform: scaleX(1); opacity:1; } 
          25% { transform: scaleX(0.1); opacity:0.5; } 
          50% { transform: scaleX(-1); opacity:1; } 
          75% { transform: scaleX(-0.1); opacity:0.5; } 
          100% { transform: scaleX(1); opacity:1; } 
      }
      .wind-particle {
          position: absolute;
          background: rgba(255,255,255,0.8);
          height: 1.5px;
          border-radius: 2px;
          box-shadow: 0 0 4px rgba(255,255,255,0.5);
          animation: blow linear infinite;
      }
      @keyframes blow { 
          0% { transform: translateX(-10vw); opacity:0; } 
          20% { opacity: 0.8; }
          80% { opacity: 0.8; }
          100% { transform: translateX(100vw); opacity:0; } 
      }
    `,document.head.appendChild(y)}const t=document.getElementById("slider-battery"),o=document.getElementById("slider-payload"),i=document.getElementById("slider-wind"),a=document.getElementById("val-battery"),r=document.getElementById("val-payload"),c=document.getElementById("val-wind"),f=document.getElementById("stat-time"),d=document.getElementById("stat-radius"),h=document.getElementById("stat-power"),E=document.getElementById("glow-time"),u=document.getElementById("glow-radius"),x=document.getElementById("visual-payload"),I=document.getElementById("visual-battery"),T=document.querySelectorAll(".prop"),v=document.getElementById("wind-particles"),L=document.getElementById("drone-render"),H=document.getElementById("thrust-fx"),S=3.5,C=9.81,l=10,M=.65,m={time:0,radius:0,power:0};let j;function A(y,n,e){const p=(y-m.time)*.15,w=(n-m.radius)*.15,b=(e-m.power)*.15;m.time+=Math.abs(p)<.05?y-m.time:p,m.radius+=Math.abs(w)<.05?n-m.radius:w,m.power+=Math.abs(b)<.5?e-m.power:b,f.innerText=m.time.toFixed(1),d.innerText=m.radius.toFixed(2),h.innerText=m.power.toFixed(0),m.time<5?(f.style.color="#ef4444",E.style.background="#ef4444",E.style.opacity="0.3"):(f.style.color="var(--text-main)",E.style.background="var(--text-main)",E.style.opacity="0.1"),m.radius<.5?(d.style.color="#ef4444",u.style.background="#ef4444",u.style.opacity="0.3"):(d.style.color="var(--text-main)",u.style.background="var(--text-main)",u.style.opacity="0.1"),(m.time!==y||m.radius!==n||m.power!==e)&&(j=requestAnimationFrame(()=>A(y,n,e)))}function z(){const y=parseFloat(t.value),n=parseFloat(o.value),e=parseFloat(i.value);a.innerText=`${y} Wh`,r.innerText=`${n.toFixed(1)} kg`,c.innerText=`${e.toFixed(1)} m/s`;const p=parseFloat(o.max),w=n/p;x.setAttribute("height",`${1+w*4}`),x.setAttribute("y",`${15+(4-w*4)}`),n===0?x.setAttribute("fill","transparent"):x.setAttribute("fill","#f59e0b");const b=parseFloat(t.max),k=y/b;I.setAttribute("width",`${.5+k*3}`);const B=S+n,G=8.5*Math.pow(B*C,1.5)/M;let N=0;e>0&&(N=2.5*B*Math.pow(e,1.8));const W=G+N;let q=y*.8/W*60;q<0&&(q=0);const tt=Math.max(0,q-5),et=Math.max(.5,l-e),ot=tt*60/2*et/1e3;j&&cancelAnimationFrame(j),A(q,ot,W);const it=Math.max(.02,.2-W/1e4);T.forEach(st=>{st.style.animation=`spin-blur ${it}s linear infinite`}),H.style.opacity=Math.min(.8,W/1500).toString();const nt=Math.min(200,100+W/10);H.style.height=`${nt}px`,$(e)}function $(y){var w;if(y===0){v.innerHTML="",L.style.transform="rotate(0deg)",H.style.transform="rotate(0deg)";return}const n=Math.floor(y*4),e=v.children.length;if(e<n)for(let b=0;b<n-e;b++){const k=document.createElement("div");k.className="wind-particle",k.style.top=`${Math.random()*100}%`,k.style.width=`${40+Math.random()*120}px`;const B=Math.max(.3,1.5-y*.08);k.style.animationDuration=`${B}s`,k.style.animationDelay=`-${Math.random()*B}s`,v.appendChild(k)}else if(e>n)for(let b=0;b<e-n;b++)(w=v.firstChild)==null||w.remove();const p=Math.min(35,y*2.5);L.style.transform=`rotate(${p}deg) translateY(${y*1.5}px)`,H.style.transform=`rotate(${p}deg)`}[t,o,i].forEach(y=>{y.addEventListener("input",z)}),z()}function pt(g){const s=document.getElementById(g);if(!s)return;s.innerHTML=`
    <div class="vertiport-wrapper" style="display:flex; flex-direction:column; height:100%;">
      <div class="toolbar" style="padding:12px 20px; background:rgba(0,0,0,0.4); border-bottom:1px solid var(--glass-border); display:flex; gap:16px; align-items:center;">
        <button id="btn-gen-orders" class="action-btn">🗺️ 生成随机城市需求点</button>
        
        <div style="width:1px; height:24px; background:var(--glass-border); margin:0 10px;"></div>
        
        <select id="k-clusters" style="background:var(--glass-bg); color:var(--text-main); border:1px solid var(--glass-border); padding:6px; border-radius:4px; font-size:13px;">
          <option value="2">规划 2 个起降站</option>
          <option value="3" selected>规划 3 个起降站</option>
          <option value="4">规划 4 个起降站</option>
          <option value="5">规划 5 个起降站</option>
        </select>
        
        <button id="btn-run-kmeans" class="action-btn" style="background:rgba(139,92,246,0.2); border-color:#8b5cf6;">🧮 运行 K-Means 聚类选址</button>
        
        <span id="verti-status" style="margin-left:auto; font-size:13px; color:var(--text-muted);">步骤1：生成订单需求图谱</span>
      </div>

      <div class="canvas-container" id="vp-wrapper" style="flex-grow:1; background:#0f111a; position:relative;">
        <canvas id="vp-canvas" style="width:100%; height:100%; display:block;"></canvas>
      </div>

      <div class="algo-explanation" style="background:rgba(0,0,0,0.6); padding:10px 20px; font-size:12px; color:var(--text-muted); border-top:1px solid var(--glass-border); display:flex; justify-content:space-between;">
        <div>
          <strong>选址算法逻辑 (K-Means Clustering):</strong> 
          将连续的三维城市空间降维，初始化 K 个中心点，迭代计算每个离散需求点到基站的直线距离并重新划分势力范围网格，直到“全城总派送距离”收敛至极小值。
        </div>
        <div id="vp-stats" style="color:#d946ef; font-family:monospace; font-weight:bold;">
           总收敛成本 (∑MSE): --
        </div>
      </div>
    </div>
  `;const t=document.getElementById("vp-canvas"),o=t.getContext("2d"),i=document.getElementById("vp-wrapper"),a=document.getElementById("btn-gen-orders"),r=document.getElementById("btn-run-kmeans"),c=document.getElementById("k-clusters"),f=document.getElementById("verti-status"),d=document.getElementById("vp-stats");let h=[],E=[],u,x,I=!1;const T=["#ef4444","#3b82f6","#10b981","#f59e0b","#8b5cf6"];function v(){u=i.clientWidth,x=i.clientHeight,t.width=u,t.height=x,S()}window.addEventListener("resize",v),setTimeout(v,100);function L(){h=[],E=[];const l=150+Math.floor(Math.random()*100),M=[{x:u*.3,y:x*.3},{x:u*.7,y:x*.6},{x:u*.5,y:x*.8}];for(let m=0;m<l;m++)if(Math.random()<.7){const j=M[Math.floor(Math.random()*M.length)],A=Math.random(),z=Math.random(),$=Math.sqrt(-2*Math.log(Math.max(A,1e-4)))*(u*.1),y=2*Math.PI*z;h.push({x:Math.max(0,Math.min(u,j.x+$*Math.cos(y))),y:Math.max(0,Math.min(x,j.y+$*Math.sin(y))),clusterId:-1})}else h.push({x:Math.random()*u,y:Math.random()*x,clusterId:-1});f.innerText=`生成了 ${h.length} 个历史外卖需求点。可启动算法寻找建站最优解。`,d.innerText="总收敛成本 (∑MSE): --",S()}function H(l,M){return(l.x-M.x)*(l.x-M.x)+(l.y-M.y)*(l.y-M.y)}function S(){o.clearRect(0,0,u,x),o.strokeStyle="rgba(255, 255, 255, 0.02)";for(let l=0;l<u;l+=50)o.beginPath(),o.moveTo(l,0),o.lineTo(l,x),o.stroke();for(let l=0;l<x;l+=50)o.beginPath(),o.moveTo(0,l),o.lineTo(u,l),o.stroke();o.lineWidth=.5,h.forEach(l=>{l.clusterId!==void 0&&l.clusterId>=0&&E[l.clusterId]&&(o.strokeStyle=E[l.clusterId].color+"40",o.beginPath(),o.moveTo(l.x,l.y),o.lineTo(E[l.clusterId].x,E[l.clusterId].y),o.stroke())}),h.forEach(l=>{o.beginPath(),o.arc(l.x,l.y,3,0,Math.PI*2),l.clusterId!==void 0&&l.clusterId>=0&&E[l.clusterId]?o.fillStyle=E[l.clusterId].color:o.fillStyle="rgba(255,255,255,0.4)",o.fill()}),E.forEach(l=>{o.beginPath(),o.arc(l.x,l.y,25,0,Math.PI*2),o.fillStyle=l.color+"20",o.fill(),o.beginPath(),o.moveTo(l.x,l.y-10),o.lineTo(l.x+8,l.y+5),o.lineTo(l.x-8,l.y+5),o.closePath(),o.fillStyle=l.color,o.fill(),o.strokeStyle="#fff",o.lineWidth=1,o.stroke()})}async function C(){if(h.length===0&&L(),I)return;I=!0,f.innerText="正在进行 K-Means 迭代优化...",f.style.color="var(--accent-purple)";const l=parseInt(c.value);E=[];const M=[...h].sort(()=>.5-Math.random());for(let z=0;z<l;z++)E.push({x:M[z].x,y:M[z].y,color:T[z%T.length]});S(),await new Promise(z=>setTimeout(z,600));let m=!0,j=0;const A=30;for(;m&&j<A;){m=!1;let z=0;if(h.forEach(y=>{let n=1/0,e=-1;E.forEach((p,w)=>{const b=H(y,p);b<n&&(n=b,e=w)}),y.clusterId!==e&&(y.clusterId=e,m=!0),z+=n}),d.innerText=`总收敛成本 (∑MSE): ${Math.floor(z/1e3)}`,S(),await new Promise(y=>setTimeout(y,400)),!m)break;const $=Array(l).fill(0).map(()=>({x:0,y:0,count:0}));h.forEach(y=>{y.clusterId!==void 0&&y.clusterId>=0&&($[y.clusterId].x+=y.x,$[y.clusterId].y+=y.y,$[y.clusterId].count++)}),E.forEach((y,n)=>{$[n].count>0&&(y.x=$[n].x/$[n].count,y.y=$[n].y/$[n].count)}),S(),await new Promise(y=>setTimeout(y,400)),j++}I=!1,f.innerText=`✅ 选址算法完成！最优基础设施分布已确定 (迭代次数: ${j})`,f.style.color="#10b981"}a.addEventListener("click",()=>{I||L()}),r.addEventListener("click",C),setTimeout(S,200)}function gt(g){const s=document.getElementById(g);if(!s)return;if(s.innerHTML=`
    <div class="econ-wrapper" style="display:flex; height:100%; color:var(--text-main); font-family:Inter, sans-serif;">
      
      <!-- 控制面板 (左侧) -->
      <div class="control-panel" style="width: 380px; background:rgba(30,41,59,0.7); padding:24px; border-right:1px solid var(--glass-border); display:flex; flex-direction:column; gap:20px; overflow-y:auto; position:relative; z-index:2;">
        <h3 style="font-size:16px; margin-bottom:8px; display:flex; align-items:center; gap:8px;">
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
           单机商业运营模型 (Unit Economics)
        </h3>
        
        <!-- Scenarios preset -->
         <div style="display:flex; gap:8px; margin-bottom: 8px;">
            <button class="preset-btn" data-preset="loss" style="flex:1; background:rgba(239, 68, 68, 0.1); border:1px solid rgba(239,68,68,0.3); color:#fca5a5; padding:6px; border-radius:6px; font-size:12px; cursor:pointer; transition:all 0.2s;">残酷内卷</button>
            <button class="preset-btn" data-preset="balance" style="flex:1; background:rgba(59, 130, 246, 0.1); border:1px solid rgba(59,130,246,0.3); color:#93c5fd; padding:6px; border-radius:6px; font-size:12px; cursor:pointer; transition:all 0.2s;">盈亏平衡</button>
            <button class="preset-btn" data-preset="profit" style="flex:1; background:rgba(16, 185, 129, 0.1); border:1px solid rgba(16,185,129,0.3); color:#6ee7b7; padding:6px; border-radius:6px; font-size:12px; cursor:pointer; transition:all 0.2s;">高效暴利</button>
        </div>

        <!-- OPEX / CAPEX Sliders -->
        <div class="slider-group">
          <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:13px;">
            <label style="color:var(--text-muted);">单台造价 (CAPEX)</label>
            <span id="val-capex" style="color:var(--text-main); font-weight:600; text-shadow:0 0 8px rgba(255,255,255,0.3);">¥ 50,000</span>
          </div>
          <input type="range" class="glow-slider" id="slider-capex" min="10000" max="250000" value="50000" step="5000" style="width:100%;">
        </div>

        <div class="slider-group">
          <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:13px;">
            <label style="color:var(--text-muted);">设备寿命 (Life)</label>
            <span id="val-life" style="color:var(--text-main); font-weight:600;">3 年</span>
          </div>
          <input type="range" class="glow-slider" id="slider-life" min="1" max="8" value="3" step="0.5" style="width:100%;">
        </div>

        <div style="height:1px; background:var(--glass-border); margin:10px 0;"></div>

        <div class="slider-group">
          <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:13px;">
            <label style="color:var(--text-muted);">无人机日均发单量</label>
            <span id="val-orders" style="color:var(--accent-blue); font-weight:600; text-shadow:0 0 8px rgba(59,130,246,0.4);">20 单/天</span>
          </div>
          <input type="range" class="glow-slider" id="slider-orders" min="1" max="80" value="20" step="1" style="width:100%; accent-color:var(--accent-blue);">
        </div>

        <div class="slider-group">
          <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:13px;">
            <label style="color:var(--text-muted);">单均收入 (外卖费)</label>
            <span id="val-revenue" style="color:#10b981; font-weight:600; text-shadow:0 0 8px rgba(16,185,129,0.4);">¥ 6.0</span>
          </div>
          <input type="range" class="glow-slider" id="slider-revenue" min="1" max="20" value="6" step="0.5" style="width:100%; accent-color:#10b981;">
        </div>

        <div class="slider-group">
          <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:13px;">
            <label style="color:var(--text-muted);">单均边际成本 (电+损)</label>
            <span id="val-cost" style="color:#ef4444; font-weight:600; text-shadow:0 0 8px rgba(239,68,68,0.4);">¥ 1.5</span>
          </div>
          <input type="range" class="glow-slider" id="slider-cost" min="0.1" max="10" value="1.5" step="0.1" style="width:100%; accent-color:#ef4444;">
        </div>
      </div>
      
      <!-- 可视化折线图 (右侧) -->
      <div class="visualization-panel" style="flex-grow:1; background:radial-gradient(circle at 50% 50%, #1e293b 0%, #0f111a 100%); display:flex; flex-direction:column; padding:30px; position:relative;">
        
        <div style="display:flex; justify-content:space-around; background:rgba(255,255,255,0.03); padding:20px; border-radius:16px; border:1px solid var(--glass-border); margin-bottom:30px; box-shadow: 0 4px 24px -1px rgba(0,0,0,0.5); backdrop-filter:blur(8px); z-index:2;">
           <div style="text-align:center;">
             <div style="font-size:12px; color:var(--text-muted); margin-bottom:6px; text-transform:uppercase; letter-spacing:1px;">单机日净利润</div>
             <div id="stat-daily" style="font-size:32px; font-weight:800; color:#10b981; text-shadow: 0 0 20px rgba(16,185,129,0.2);">¥ 0</div>
          </div>
          <div style="width:1px; background:linear-gradient(to bottom, transparent, var(--glass-border), transparent);"></div>
          <div style="text-align:center;">
             <div style="font-size:12px; color:var(--text-muted); margin-bottom:6px; text-transform:uppercase; letter-spacing:1px;">投资回收期 (Breakeven)</div>
             <div id="stat-roi" style="font-size:32px; font-weight:800; color:var(--accent-blue); text-shadow: 0 0 20px rgba(59,130,246,0.2);">0 <span style="font-size:14px; font-weight:normal;">个月</span></div>
          </div>
        </div>

        <!-- Chart Container -->
        <div id="chart-container" style="flex-grow:1; position:relative; overflow:hidden; border-bottom:1px solid rgba(255,255,255,0.1); border-left:1px solid rgba(255,255,255,0.1);">
            <svg id="chart-svg" width="100%" height="100%" preserveAspectRatio="none">
               <defs>
                   <linearGradient id="grad-profit" x1="0%" y1="0%" x2="0%" y2="100%">
                       <stop offset="0%" stop-color="#10b981" stop-opacity="0.4"/>
                       <stop offset="100%" stop-color="#10b981" stop-opacity="0.0"/>
                   </linearGradient>
                   <linearGradient id="grad-loss" x1="0%" y1="100%" x2="0%" y2="0%">
                       <stop offset="0%" stop-color="#ef4444" stop-opacity="0.4"/>
                       <stop offset="100%" stop-color="#ef4444" stop-opacity="0.0"/>
                   </linearGradient>
                   <filter id="glow">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                      <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                      </feMerge>
                   </filter>
               </defs>
               <g id="chart-grid"></g>
               <g id="chart-paths"></g>
               <g id="chart-labels"></g>
            </svg>
            
            <div id="chart-tooltip" style="position:absolute; top:0; left:0; width:1px; height:100%; background:rgba(255,255,255,0.2); pointer-events:none; opacity:0; transition:opacity 0.2s;">
               <div style="position:absolute; top:10px; right:10px; background:rgba(15,17,26,0.9); border:1px solid var(--glass-border); padding:8px 12px; border-radius:8px; font-size:12px; color:white; white-space:nowrap; transform:translateX(100%); width:max-content; box-shadow:0 4px 12px rgba(0,0,0,0.5);">
                  <div id="tt-month" style="color:var(--text-muted); margin-bottom:4px;">Month 0</div>
                  <div style="display:flex; justify-content:space-between; gap:12px;"><span>累计现金流:</span><strong id="tt-cashflows" style="font-family:monospace;">¥0</strong></div>
               </div>
               <div id="tt-dot" style="position:absolute; left:-4px; width:8px; height:8px; border-radius:50%; background:white; box-shadow:0 0 10px white;"></div>
            </div>

            <div id="chart-overlay" style="position:absolute; top:0; left:0; width:100%; height:100%; display:flex; align-items:center; justify-content:center; font-size:24px; color:#ef4444; font-weight:bold; opacity:0; pointer-events:none; background:rgba(15,17,26,0.6); backdrop-filter:blur(2px); transition:opacity 0.4s;">
               ⚠️ 单机模型亏损，永远无法回本
            </div>
        </div>
        
        <div style="margin-top:16px; display:flex; justify-content:space-between; font-size:11px; color:var(--text-muted);">
           <div style="display:flex; align-items:center; gap:6px;"><div style="width:12px; height:2px; background:#10b981;"></div> 盈利期流动资产</div>
           <div style="display:flex; align-items:center; gap:6px;"><div style="width:12px; height:2px; background:#ef4444;"></div> 负债沉没成本</div>
           <div>当前推演周期最高支持 48 个月</div>
        </div>
      </div>
    </div>
  `,!document.getElementById("econ-styles")){const u=document.createElement("style");u.id="econ-styles",u.innerHTML=`
      .preset-btn:hover { filter:brightness(1.2); transform:translateY(-1px); }
      .preset-btn:active { transform:translateY(0); }
      .glow-slider { -webkit-appearance: none; background: rgba(255,255,255,0.1); border-radius:4px; outline:none; height:4px; }
      .glow-slider::-webkit-slider-thumb { -webkit-appearance:none; width:14px; height:14px; border-radius:50%; background:currentColor; cursor:pointer; box-shadow:0 0 10px currentColor; }
      #slider-capex { color:white; }
      #slider-life { color:white; }
      @keyframes popValue { 0% { transform:scale(1); } 50% { transform:scale(1.1); } 100% { transform:scale(1); } }
      .val-anim { animation: popValue 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
    `,document.head.appendChild(u)}const t={slCapex:document.getElementById("slider-capex"),slLife:document.getElementById("slider-life"),slOrders:document.getElementById("slider-orders"),slRev:document.getElementById("slider-revenue"),slCost:document.getElementById("slider-cost"),lblCapex:document.getElementById("val-capex"),lblLife:document.getElementById("val-life"),lblOrders:document.getElementById("val-orders"),lblRev:document.getElementById("val-revenue"),lblCost:document.getElementById("val-cost"),statDaily:document.getElementById("stat-daily"),statRoi:document.getElementById("stat-roi"),overlayLoss:document.getElementById("chart-overlay"),svg:document.getElementById("chart-svg"),svgGrid:document.getElementById("chart-grid"),svgPaths:document.getElementById("chart-paths"),svgLabels:document.getElementById("chart-labels"),chartContainer:document.getElementById("chart-container"),tooltip:document.getElementById("chart-tooltip"),ttMonth:document.getElementById("tt-month"),ttCashflows:document.getElementById("tt-cashflows"),ttDot:document.getElementById("tt-dot")},o=48;let i=[],a=0,r=0,c=-1;const f=u=>{u.classList.remove("val-anim"),u.offsetWidth,u.classList.add("val-anim")},d=()=>{const u=t.svg.clientWidth||600,x=t.svg.clientHeight||300;t.svgGrid.innerHTML="",t.svgPaths.innerHTML="",t.svgLabels.innerHTML="";const I=r-a;if(I===0)return;const T=M=>x-(M-a)/I*x,v=M=>M/o*u,L=T(0);t.svgGrid.innerHTML+=`<line x1="0" y1="${L}" x2="${u}" y2="${L}" stroke="rgba(255,255,255,0.4)" stroke-width="1.5" stroke-dasharray="4,4" />`,t.svgGrid.innerHTML+=`<text x="${u-60}" y="${L-5}" fill="rgba(255,255,255,0.5)" font-size="10">BREAK-EVEN</text>`;for(let M=12;M<=o;M+=12){const m=v(M);t.svgGrid.innerHTML+=`<line x1="${m}" y1="0" x2="${m}" y2="${x}" stroke="rgba(255,255,255,0.05)" stroke-width="1" />`,t.svgGrid.innerHTML+=`<text x="${m-10}" y="${x-5}" fill="rgba(255,255,255,0.3)" font-size="10">${M}m</text>`}let H=`M 0 ${T(i[0])} `;i.forEach((M,m)=>{H+=`L ${v(m)} ${T(M)} `});const C=i[o]<0?"#ef4444":"#10b981",l=i.map((M,m)=>`${v(m)},${T(M)}`).join(" ");if(t.svgPaths.innerHTML+=`<polygon points="0,${L} ${l} ${u},${T(i[o])} ${u},${L}" fill="url(#grad-profit)" style="clip-path: inset(0 0 ${x-L}px 0);"/>`,t.svgPaths.innerHTML+=`<polygon points="0,${L} ${l} ${u},${T(i[o])} ${u},${L}" fill="url(#grad-loss)" style="clip-path: inset(${L}px 0 0 0);"/>`,t.svgPaths.innerHTML+=`<path d="${H}" fill="none" stroke="${C}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)"/>`,c>0&&c<=o){const M=v(c);t.svgLabels.innerHTML+=`<circle cx="${M}" cy="${L}" r="4" fill="#10b981" stroke="#fff" stroke-width="2" />`,t.svgLabels.innerHTML+=`<circle cx="${M}" cy="${L}" r="12" fill="none" stroke="#10b981" stroke-width="1" opacity="0.5"><animate attributeName="r" values="4;15" dur="1.5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0" dur="1.5s" repeatCount="indefinite"/></circle>`}t.svgLabels.innerHTML+=`<text x="5" y="${Math.max(12,T(r)+12)}" fill="rgba(16,185,129,0.5)" font-size="10" font-family="monospace">+${(r/1e3).toFixed(0)}k</text>`,t.svgLabels.innerHTML+=`<text x="5" y="${Math.min(x-5,T(a)-5)}" fill="rgba(239,68,68,0.5)" font-size="10" font-family="monospace">${(a/1e3).toFixed(0)}k</text>`},h=(u=!1)=>{const x=parseFloat(t.slCapex.value),I=parseFloat(t.slLife.value),T=parseFloat(t.slOrders.value),v=parseFloat(t.slRev.value),L=parseFloat(t.slCost.value);t.lblCapex.innerText=`¥ ${x.toLocaleString()}`,t.lblLife.innerText=`${I} 年`,t.lblOrders.innerText=`${T} 单/天`,t.lblRev.innerText=`¥ ${v.toFixed(1)}`,t.lblCost.innerText=`¥ ${L.toFixed(1)}`,u||[t.lblCapex,t.lblLife,t.lblOrders,t.lblRev,t.lblCost].forEach(f);const H=v-L,S=x/(I*365),C=H*T-S,l=H*T*30;i=[],i[0]=-x,c=-1;let M=-x;for(let m=1;m<=o;m++)M+=l,i.push(M),M>=0&&c===-1&&l>0&&(c=m);if(r=Math.max(0,i[o]),a=-x,r===0&&(r=x),r*=1.2,a*=1.1,C>0)if(t.statDaily.innerText=`¥ ${C.toFixed(1)}`,t.statDaily.style.color="#10b981",c>0&&c<=I*12)t.statRoi.innerHTML=`${c} <span style="font-size:14px; font-weight:normal;">个月</span>`,t.statRoi.style.color="var(--accent-blue)",t.overlayLoss.style.opacity="0";else{const m=-x/l;m>0?t.statRoi.innerHTML=`寿命超限回本 <span style="font-size:14px; font-weight:normal;">(${m.toFixed(1)}m)</span>`:t.statRoi.innerHTML="--",t.statRoi.style.color="#f59e0b",t.overlayLoss.style.opacity="1",t.overlayLoss.innerHTML="⚠️ 折旧期内未能收回成本"}else t.statDaily.innerText=`¥ ${C.toFixed(1)}`,t.statDaily.style.color="#ef4444",t.statRoi.innerHTML="--",t.overlayLoss.style.opacity="1",t.overlayLoss.innerHTML="⚠️ 单机经济模型被击穿, 永远处于亏损";f(t.statDaily),f(t.statRoi),d()};[t.slCapex,t.slLife,t.slOrders,t.slRev,t.slCost].forEach(u=>{u.addEventListener("input",()=>h(!1))}),t.chartContainer.addEventListener("mousemove",u=>{const x=t.chartContainer.getBoundingClientRect(),I=u.clientX-x.left,T=x.width;let v=Math.round(I/T*o);if(v<0&&(v=0),v>o&&(v=o),i[v]!==void 0){const L=i[v],H=r-a,S=x.height,C=S-(L-a)/H*S;t.tooltip.style.opacity="1",t.tooltip.style.left=`${I}px`,t.ttMonth.innerText=`运营第 ${v} 个月`,t.ttCashflows.innerText=`¥ ${Math.round(L).toLocaleString()}`,t.ttCashflows.style.color=L>=0?"#10b981":"#ef4444",t.ttDot.style.top=`${C-4}px`;const l=t.tooltip.querySelector("div");v>o*.7?(l.style.transform="translateX(-100%)",l.style.right="auto",l.style.left="-10px"):(l.style.transform="translateX(100%)",l.style.right="-10px",l.style.left="auto")}}),t.chartContainer.addEventListener("mouseleave",()=>{t.tooltip.style.opacity="0"});const E=(u,x,I,T,v)=>{t.slCapex.value=u.toString(),t.slLife.value=x.toString(),t.slOrders.value=I.toString(),t.slRev.value=T.toString(),t.slCost.value=v.toString(),h(!1)};document.querySelectorAll(".preset-btn").forEach(u=>{u.addEventListener("click",x=>{const I=x.currentTarget.getAttribute("data-preset");I==="loss"&&E(15e4,3,10,4,3),I==="balance"&&E(8e4,3,20,5,2),I==="profit"&&E(4e4,4,50,6,1)})}),setTimeout(()=>h(!0),150),window.addEventListener("resize",()=>d())}const ut={geofence:"设计一段 AI Prompt，请求 ChatGPT 给出：在已知经纬度顶点集合的前提下，判断当前无人机坐标是否在禁飞区多边形内部的伪代码（推荐使用射线法）",pathplanning:"将上述网格地图截图发送给 Claude，并附带起点、终点坐标，请 AI 大模型指出一条它认为无碰撞的安全最短路径，并说明它采用的是类似于 DFS、BFS 还是 A* 的启发式思路。",payload:"请描述一组极端的飞行参数（如高载荷+强风速），尝试使用 ChatGPT 或 Claude 根据所列能量公式帮你重构续航计算逻辑，并判断这些参数下无人机能否完成单趟 5km 的配送任务？",vertiport:"获取生成的随机点坐标系（或截图），请 AI 以数据专聘分析师的身份给出选址优化建议：除了单纯看空间距离计算聚类中心外，现实中建设微型充电站还要额外考虑哪些安全与合规的限制因素？",economics:"利用经济模型 Demo，假设市面竞争加剧必须打价格战（单均收入砍半），请你和 AI 一起头脑风暴，推演出该如何在保证生命周期内能回本的前提下，去压低单件电费成本提高翻台率的全新商业算账模式。"};class xt{constructor(){R(this,"storageKeyStr","uav_portal_db_v4");R(this,"db",{currentUser:null,submissions:[],configs:{},stats:{}});this.load()}load(){const s=localStorage.getItem(this.storageKeyStr);if(s)try{this.db=JSON.parse(s)}catch{console.error("Failed to parse local DB")}const t=["geofence","pathplanning","payload","vertiport","economics"];let o=!1;t.forEach(i=>{this.db.configs[i]||(this.db.configs[i]={id:i,isVisible:!0,customPrompt:ut[i]}),this.db.stats[i]||(this.db.stats[i]={views:Math.floor(Math.random()*5e4)+1e4,reviews:[]},o=!0)}),o&&this.injectMockReviews(),this.save()}save(){localStorage.setItem(this.storageKeyStr,JSON.stringify(this.db))}login(s,t){this.db.currentUser={id:s==="teacher"?"t1":"s1",role:s,name:t},this.save()}logout(){this.db.currentUser=null,this.save()}getCurrentUser(){return this.db.currentUser}getSubmissions(s){return s?this.db.submissions.filter(t=>t.studentId===s):this.db.submissions}addSubmission(s){const t={...s,id:"sub_"+Date.now()+Math.floor(Math.random()*1e3),timestamp:Date.now(),status:"pending"};this.db.submissions.unshift(t),this.save()}reviewSubmission(s,t,o,i){const a=this.db.submissions.find(r=>r.id===s);a&&(a.status=t,a.score=o,a.feedback=i,this.save())}getProjectConfig(s){return this.db.configs[s]}getAllConfigs(){return Object.values(this.db.configs)}updateConfig(s,t,o){this.db.configs[s]&&(this.db.configs[s].isVisible=t,this.db.configs[s].customPrompt=o,this.save())}getProjectStats(s){return this.db.stats[s]||{views:0,reviews:[]}}incrementViews(s){this.db.stats[s]&&(this.db.stats[s].views+=1,this.save())}addReview(s,t,o){this.db.currentUser&&this.db.stats[s]&&(this.db.stats[s].reviews.unshift({id:"rev_"+Date.now(),projectId:s,userId:this.db.currentUser.id,userName:this.db.currentUser.name,rating:t,comment:o,timestamp:Date.now()}),this.save())}injectMockReviews(){const s=[{text:"界面非常生动直观，彻底搞懂了能耗算法的非线性部分！",rate:5},{text:"这个沙盒真的很赞，就是参数可以再开放一点自由度。",rate:4},{text:"物流经济测算那边一拉到底就亏死了，真是血淋淋的商业现实哈哈哈",rate:5},{text:"图表发光效果很棒，学到了不少。",rate:5},{text:"一般般吧，没想象中那么难。",rate:3},{text:"希望后续更新加入更多的地形地貌支持。",rate:4},{text:"作为教具绝对是一流水平了。",rate:5}];["geofence","pathplanning","payload","vertiport","economics"].forEach(t=>{const o=Math.floor(Math.random()*3)+2;for(let i=0;i<o;i++){const a=s[Math.floor(Math.random()*s.length)],r=Math.random()>.5;this.db.stats[t].reviews.push({id:"mock_rev_"+t+i,projectId:t,userId:r?"mock_t":"mock_s",userName:r?"匿名导师":"访客学员",rating:a.rate,comment:a.text,timestamp:Date.now()-Math.floor(Math.random()*1e9)})}})}injectMockSubmissionsIfEmpty(){this.db.submissions.length===0&&(this.addSubmission({studentId:"s1",studentName:"王小明",projectId:"geofence",projectTitle:"项目一：空域管理与电子围栏",promptText:"请帮我写一段判断坐标是否在多边形内的代码...",reportContent:"通过此次试验我对射线判断点到多边形碰撞检测的核心机制有了很直观的理解，我使用了 ChatGPT 获取了算法骨架。"}),this.reviewSubmission(this.db.submissions[0].id,"approved",92,"做得很棒，代码逻辑思路清晰！"),this.addSubmission({studentId:"s1",studentName:"王小明",projectId:"economics",projectTitle:"项目五：低空物流运营经济测算模型",promptText:"AI请帮我分析如果是强行内卷亏本运送，我怎么修改投资标的？",reportContent:"我截图发给了大模型，经过数据重算，我觉得如果强行把配送单价砍半但没法扩大规模的情况下，必亏无疑！"}))}}const P=new xt;function ft(){const g=P.getCurrentUser(),s=P.getSubmissions(g==null?void 0:g.id),t=s.length,o=s.filter(r=>r.status==="approved").length;let i=0;o>0&&(i=Math.round(s.filter(r=>r.status==="approved").reduce((r,c)=>r+(c.score||0),0)/o));const a=s.map(r=>{let c="";return r.status==="pending"&&(c='<span style="background:rgba(245, 158, 11, 0.2); color:#f59e0b; padding:2px 8px; border-radius:12px; font-size:12px;">审批中</span>'),r.status==="approved"&&(c=`<span style="background:rgba(16, 185, 129, 0.2); color:#10b981; padding:2px 8px; border-radius:12px; font-size:12px;">已通过 · ${r.score}分</span>`),r.status==="rejected"&&(c='<span style="background:rgba(239, 68, 68, 0.2); color:#ef4444; padding:2px 8px; border-radius:12px; font-size:12px;">已打回</span>'),`
        <div style="background:rgba(255,255,255,0.02); border:1px solid var(--glass-border); padding:16px; border-radius:8px; margin-bottom:12px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                <strong style="color:var(--text-main);">${r.projectTitle}</strong>
                ${c}
            </div>
            <p style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">提交于: ${new Date(r.timestamp).toLocaleString()}</p>
            ${r.feedback?`<div style="background:rgba(0,0,0,0.3); padding:8px; border-radius:4px; font-size:13px; color:#94a3b8; border-left:2px solid #3b82f6;">教师反馈: ${r.feedback}</div>`:""}
        </div>
        `}).join("")||'<div style="color:var(--text-muted); text-align:center; padding:40px;">暂无提交记录，赶紧去沙盒实操吧！</div>';return`
    <div style="max-width: 1000px; margin: 0 auto; color: var(--text-main);">
        <h2 style="font-size:28px; margin-bottom:24px; display:flex; align-items:center; gap:12px;">
            <span>👋 欢迎回来，${g==null?void 0:g.name}</span>
        </h2>
        
        <div style="display:grid; grid-template-columns: 1fr 2fr; gap:24px;">
            <!-- Data Profile -->
            <div style="background:rgba(30, 41, 59, 0.5); border:1px solid var(--glass-border); border-radius:16px; padding:24px;">
                <h3 style="margin-bottom:20px; color:#cbd5e1;">数据刻画</h3>
                <div style="display:flex; flex-direction:column; gap:16px;">
                    <div style="display:flex; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:8px;">
                        <span style="color:var(--text-muted);">提交项目总数</span>
                        <span style="font-size:20px; font-weight:bold;">${t}</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:8px;">
                        <span style="color:var(--text-muted);">已通过评估</span>
                        <span style="font-size:20px; font-weight:bold; color:#10b981;">${o}</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:8px;">
                        <span style="color:var(--text-muted);">平均AI协作分</span>
                        <span style="font-size:20px; font-weight:bold; color:var(--accent-blue);">${i||"--"}</span>
                    </div>
                </div>
            </div>

            <!-- Hub -->
            <div style="background:rgba(30, 41, 59, 0.5); border:1px solid var(--glass-border); border-radius:16px; padding:24px; display:flex; flex-direction:column;">
                 <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                    <h3 style="color:#cbd5e1;">项目成果提报中心 (Homework Hub)</h3>
                    <button id="btn-show-upload" style="background:var(--accent-blue); color:white; border:none; padding:8px 16px; border-radius:8px; cursor:pointer;">新建提报</button>
                 </div>
                 
                 <div id="upload-form" style="display:none; background:rgba(0,0,0,0.3); padding:20px; border-radius:8px; border:1px solid var(--glass-border); margin-bottom:20px;">
                    <div style="margin-bottom:12px;">
                        <label style="display:block; margin-bottom:6px; font-size:13px; color:var(--text-muted);">关联沙盒项目</label>
                        <select id="up-project" style="width:100%; padding:10px; background:#0f111a; border:1px solid var(--glass-border); color:white; border-radius:6px; outline:none;">
                            <option value="geofence">项目一：空域管理与合规</option>
                            <option value="pathplanning">项目二：三维航线规划与避障</option>
                            <option value="payload">项目三：物理续航与能耗模型</option>
                            <option value="vertiport">项目四：城市级起降场选址演算</option>
                            <option value="economics">项目五：物流运营经济沙盘</option>
                        </select>
                    </div>
                    <div style="margin-bottom:12px;">
                        <label style="display:block; margin-bottom:6px; font-size:13px; color:var(--text-muted);">使用的大模型 Prompt 咒语记录</label>
                        <textarea id="up-prompt" rows="3" placeholder="例如：假定单车制造成本降到3万元..." style="width:100%; padding:10px; background:#0f111a; border:1px solid var(--glass-border); color:white; border-radius:6px; outline:none; resize:vertical;"></textarea>
                    </div>
                    <div style="margin-bottom:16px;">
                        <label style="display:block; margin-bottom:6px; font-size:13px; color:var(--text-muted);">分析结论与报告概要</label>
                        <textarea id="up-report" rows="4" placeholder="大模型给出的测算结果为..." style="width:100%; padding:10px; background:#0f111a; border:1px solid var(--glass-border); color:white; border-radius:6px; outline:none; resize:vertical;"></textarea>
                    </div>
                    <div style="display:flex; justify-content:flex-end; gap:12px;">
                        <button id="btn-cancel-up" style="background:transparent; color:#94a3b8; border:1px solid #475569; padding:8px 20px; border-radius:6px; cursor:pointer;">取消</button>
                        <button id="btn-submit-up" style="background:#10b981; color:white; border:none; padding:8px 20px; border-radius:6px; cursor:pointer;">提交阅卷</button>
                    </div>
                 </div>

                 <div style="flex-grow:1; max-height:400px; overflow-y:auto; padding-right:10px;">
                    ${a}
                 </div>
            </div>
        </div>
    </div>
    `}function vt(){const g=P.getSubmissions(),s=P.getAllConfigs(),t=g.filter(r=>r.status==="pending"),i=[...t,...g.filter(r=>r.status!=="pending")].map(r=>{let c="";return r.status==="pending"?c=`
            <div style="display:flex; gap:8px; margin-top:12px;" class="review-actions" data-id="${r.id}">
                <input type="number" class="score-input" placeholder="打分(0-100)" style="width:100px; padding:6px; background:#0f111a; border:1px solid var(--glass-border); color:white; border-radius:4px;">
                <input type="text" class="feedback-input" placeholder="评语点评..." style="flex:1; padding:6px; background:#0f111a; border:1px solid var(--glass-border); color:white; border-radius:4px;">
                <button class="btn-pass" style="background:rgba(16,185,129,0.2); color:#10b981; border:1px solid rgba(16,185,129,0.4); padding:6px 12px; border-radius:4px; cursor:pointer;">通过</button>
                <button class="btn-reject" style="background:rgba(239,68,68,0.2); color:#ef4444; border:1px solid rgba(239,68,68,0.4); padding:6px 12px; border-radius:4px; cursor:pointer;">打回</button>
            </div>
            `:c=`<div style="margin-top:12px; font-size:12px; color:var(--text-muted);">状态: ${r.status==="approved"?"已通过 ("+r.score+"分)":"已发回"}. 评语: ${r.feedback}</div>`,`
        <div style="background:rgba(255,255,255,0.02); border:1px solid var(--glass-border); padding:16px; border-radius:8px; margin-bottom:12px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                <strong style="color:var(--text-main);">${r.projectTitle} (学员: ${r.studentName})</strong>
                <span style="font-size:12px; color:var(--text-muted);">${new Date(r.timestamp).toLocaleString()}</span>
            </div>
            <div style="font-size:13px; color:#cbd5e1; margin-bottom:8px;">
                <div style="margin-bottom:4px;"><span style="color:var(--text-muted);">Prompt:</span> ${r.promptText}</div>
                <div><span style="color:var(--text-muted);">结论:</span> ${r.reportContent}</div>
            </div>
            ${c}
        </div>
        `}).join("")||'<div style="color:var(--text-muted); text-align:center;">暂无任何作业提交排队。</div>',a=s.map(r=>`
      <div style="margin-bottom:16px; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:16px;" class="config-item" data-id="${r.id}">
         <div style="display:flex; justify-content:space-between; margin-bottom:8px; align-items:center;">
            <strong style="color:var(--accent-blue);">沙盒: ${r.id}</strong>
            <label style="display:flex; align-items:center; gap:8px; font-size:13px; cursor:pointer;">
               对学生可见
               <input type="checkbox" class="vis-check" ${r.isVisible?"checked":""}>
            </label>
         </div>
         <textarea class="prompt-text" rows="3" style="width:100%; padding:10px; background:#0f111a; border:1px solid var(--glass-border); color:var(--text-main); border-radius:6px; resize:vertical;">${r.customPrompt}</textarea>
         <div style="text-align:right; margin-top:8px;">
            <button class="btn-save-cfg" style="background:#3b82f6; color:white; border:none; padding:4px 12px; border-radius:4px; cursor:pointer; font-size:12px;">保存沙盒动态考题</button>
         </div>
      </div>
    `).join("");return`
    <div style="max-width: 1200px; margin: 0 auto; color: var(--text-main);">
        <h2 style="font-size:28px; margin-bottom:24px; display:flex; align-items:center; gap:12px;">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            <span>教学大盘管理员后台</span>
        </h2>

        <div style="display:grid; grid-template-columns: 2fr 1fr; gap:24px;">
            <!-- Review Queue -->
            <div style="background:rgba(30, 41, 59, 0.5); border:1px solid var(--glass-border); border-radius:16px; padding:24px;">
                <h3 style="margin-bottom:20px; color:#cbd5e1; display:flex; justify-content:space-between;">
                   <span>全局作业审批流 (Queue)</span>
                   <span style="background:#ef4444; color:white; padding:2px 8px; border-radius:12px; font-size:12px;">待处理: ${t.length}</span>
                </h3>
                <div style="max-height:600px; overflow-y:auto; padding-right:10px;">
                    ${i}
                </div>
            </div>

            <!-- Content Editor -->
            <div style="background:rgba(30, 41, 59, 0.5); border:1px solid var(--glass-border); border-radius:16px; padding:24px; height:fit-content;">
                <h3 style="margin-bottom:20px; color:#cbd5e1;">课程沙盘动态控制参数配置</h3>
                <p style="font-size:12px; color:var(--text-muted); margin-bottom:16px; line-height:1.5;">勾选沙盒开关使其展示在全局大厅中。修改提示词可在下发实验时动态下达 AI Prompt Challenge。</p>
                <div style="max-height:500px; overflow-y:auto;">
                    ${a}
                </div>
            </div>
        </div>
    </div>
    `}function bt(){var t,o;const g=document.getElementById("btn-show-upload"),s=document.getElementById("upload-form");g&&s&&(g.addEventListener("click",()=>{s.style.display="block",g.style.display="none"}),(t=document.getElementById("btn-cancel-up"))==null||t.addEventListener("click",()=>{s.style.display="none",g.style.display="block"}),(o=document.getElementById("btn-submit-up"))==null||o.addEventListener("click",()=>{const i=document.getElementById("up-project"),a=i.options[i.selectedIndex].text,r=document.getElementById("up-prompt").value,c=document.getElementById("up-report").value;if(!r||!c){alert("内容不得为空！");return}P.addSubmission({studentId:P.getCurrentUser().id,studentName:P.getCurrentUser().name,projectId:i.value,projectTitle:a,promptText:r,reportContent:c});const f=document.getElementById("nav-dashboard");f==null||f.click()})),document.querySelectorAll(".review-actions").forEach(i=>{const a=i.getAttribute("data-id"),r=i.querySelector(".btn-pass"),c=i.querySelector(".btn-reject"),f=i.querySelector(".score-input"),d=i.querySelector(".feedback-input");r==null||r.addEventListener("click",()=>{var h;if(!f.value){alert("通过前必须输入分数打分！");return}P.reviewSubmission(a,"approved",parseInt(f.value),d.value||"通过评价"),(h=document.getElementById("nav-dashboard"))==null||h.click()}),c==null||c.addEventListener("click",()=>{var h;P.reviewSubmission(a,"rejected",0,d.value||"不符合预期，被打回重做了"),(h=document.getElementById("nav-dashboard"))==null||h.click()})}),document.querySelectorAll(".config-item").forEach(i=>{const a=i.querySelector(".btn-save-cfg"),r=i.getAttribute("data-id");a==null||a.addEventListener("click",()=>{const c=i.querySelector(".vis-check").checked,f=i.querySelector(".prompt-text").value;P.updateConfig(r,c,f);const d=a.innerHTML;a.innerHTML="已保存 ✓",setTimeout(()=>{a.innerHTML=d},2e3)})})}const Q=[{id:"geofence",title:"空域管理与合规",description:"理解低空空域划分，实操多边形禁飞区绘制与动态电子围栏碰撞检测。",iconSvg:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',context:'在低空经济中，无人机绝不能"乱飞"。"电子围栏"是保障低空安全的数字基础设施。本沙盒演示了无人机如何识别并规避禁飞区。',aiChallenge:"请使用 ChatGPT 询问：在我国真实的《无人驾驶航空器飞行管理暂行条例》中，微型无人机在适飞空域的真高限制是多少？如果要在城市内设立临时禁飞区，一般走哪些审批流程？"},{id:"pathplanning",title:"三维航线规划与避障",description:"深入复杂城市低空，学习基础寻路算法（如A*）并理解无人机安全路径选择的逻辑。",iconSvg:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>',context:"在林立的高楼中送外卖，无人机如何找到既快又安全的路线？算法是核心动力。",aiChallenge:'由于城市高楼风切变效应，路径不仅要最短，还要避开强风区。请向 AI 提问：A* 算法如何修改其启发函数 (Heuristic Function) 来将"风流场风险"纳入寻路成本评估中？'},{id:"payload",title:"物理续航与能耗模型",description:"交互式验证多旋翼/固定翼能量消耗，理解载重、风阻与最大作业半径的非线性关系。",iconSvg:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>',context:"无人机是带电飞行的消耗品，载荷每增加一克，续航就少一秒。理解能量平衡法则。",aiChallenge:"目前的电池能量密度遭遇了物理瓶颈。询问大语言模型：以目前主流的固态电池研发进度，如果能量密度提升到 500Wh/kg，对低空物流行业的经济模型会产生什么量变到质变的影响？"},{id:"vertiport",title:"城市级起降场选址演算",description:"借助空间聚类算法，模拟在随机产生的订单需求图中自动划分网格与设置最优充电站。",iconSvg:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',context:"低空经济不仅是天上的航空器，更是地面的基础设施网络。把充电台建在哪里才能实现全城覆盖且成本最低？",aiChallenge:"请使用 Claude/ChatGPT 协助你实现一段 Python 代码逻辑：利用 K-Means 算法对二维平面上的 100个散点（代表外卖订单）进行聚类，找出 3 个最佳的基站中心点坐标。"},{id:"economics",title:"物流运营经济沙盘",description:"收支平衡模拟器，调整造价、电费、单量等参数，实时演算盈亏平衡点（ROI）。",iconSvg:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',context:'技术上可行不代表商业上可持续。我们必须算得懂无人机送外卖的"经济账"，找到盈利的拐点。',aiChallenge:"给定条件：单架无人机成本5万元，折旧期3年，每天飞20单，单均收入5元，每次起降电费和运维成本1.5元。请向 AI 发问：计算出投资回报期（月）是多少？如果单均收入降至3元，需要每天飞多少单才能保证在2年内回本？"}],_=document.getElementById("login-container"),F=document.getElementById("app-container"),U=document.getElementById("main-nav"),Z=document.querySelectorAll(".nav-links a[data-route]"),mt=document.getElementById("nav-logout"),yt=document.getElementById("btn-login-student"),ht=document.getElementById("btn-login-teacher");P.injectMockSubmissionsIfEmpty();function V(){P.getCurrentUser()?(_.style.display="none",F.style.display="block",U.style.display="flex",O("home")):(_.style.display="flex",F.style.display="none",U.style.display="none")}yt.addEventListener("click",()=>{P.login("student","演示学员: 王小明"),V()});ht.addEventListener("click",()=>{P.login("teacher","课程讲师: 张教授"),V()});mt.addEventListener("click",g=>{g.preventDefault(),P.logout(),V()});Z.forEach(g=>{g.addEventListener("click",s=>{s.preventDefault();const t=g.getAttribute("data-route");t&&O(t)})});function O(g,s=null){if(Z.forEach(t=>{t.getAttribute("data-route")===g?t.classList.add("active"):t.classList.remove("active")}),F)if(g==="dashboard"){const t=P.getCurrentUser();(t==null?void 0:t.role)==="teacher"?F.innerHTML=vt():F.innerHTML=ft(),bt()}else if(g==="home")F.innerHTML=K(),Y();else if(g==="project"&&s){const t=Q.find(i=>i.id===s),o=P.getProjectConfig(s);t&&(o!=null&&o.isVisible)&&(F.innerHTML=wt(t,o.customPrompt),kt(t.id))}else F.innerHTML=K(),Y()}function K(){return`
    <section class="hero">
      <h1>AI-driven教学平台</h1>
      <p>如同挑选 App 一般，找到你最感兴趣的虚拟交互沙盘。在这里探索算法碰撞、物理推演与商业博弈，在沉浸实操中获取行业真知灼见。</p>
    </section>
    <div class="projects-grid" style="margin-bottom:60px;">
      ${Q.map(s=>{const t=P.getProjectStats(s.id),o=t.reviews.length;let i=0;o>0&&(i=t.reviews.reduce((r,c)=>r+c.rating,0)/o);const a=t.views>1e4?(t.views/1e4).toFixed(1)+"w":t.views.toString();return`
    <div class="glass-card" data-project="${s.id}" style="position:relative; display:flex; flex-direction:column;">
      <div class="card-icon">${s.iconSvg}</div>
      <h3 style="margin-bottom:8px;">${s.title}</h3>
      <p style="flex-grow:1;">${s.description}</p>
      
      <div style="margin-top:16px; display:flex; justify-content:space-between; align-items:center; font-size:12px; color:var(--text-muted); border-top:1px solid rgba(255,255,255,0.05); padding-top:12px;">
         <div style="display:flex; align-items:center; gap:4px; color:#f59e0b;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <span style="font-weight:bold;">${o>0?i.toFixed(1):"无评"}</span>
            <span style="color:var(--text-muted); margin-left:2px;">(${o}条)</span>
         </div>
         <div style="display:flex; align-items:center; gap:6px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            ${a}
         </div>
      </div>
    </div>
  `}).join("")}
    </div>
  `}function wt(g,s){const t=s||g.aiChallenge,o=P.getProjectStats(g.id),i=o.reviews.length;let a=0;i>0&&(a=o.reviews.reduce((c,f)=>c+f.rating,0)/i);const r=o.reviews.map(c=>`
      <div style="background:rgba(255,255,255,0.02); padding:16px; border-radius:12px; border:1px solid rgba(255,255,255,0.05); margin-bottom:12px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:6px; align-items:center;">
             <div style="font-weight:600; font-size:13px; color:#cbd5e1; display:flex; align-items:center; gap:8px;">
                <div style="width:24px; height:24px; border-radius:50%; background:var(--accent-blue); display:flex; align-items:center; justify-content:center; font-size:12px; color:white;">${c.userName.charAt(0)}</div>
                ${c.userName}
             </div>
             <div style="color:#f59e0b; font-size:12px; display:flex;">
                ${"★".repeat(c.rating)}${"☆".repeat(5-c.rating)}
             </div>
          </div>
          <div style="font-size:13px; color:var(--text-muted); line-height:1.5;">${c.comment}</div>
          <div style="font-size:11px; color:rgba(255,255,255,0.2); margin-top:8px; text-align:right;">${new Date(c.timestamp).toLocaleDateString()}</div>
      </div>
  `).join("");return`
    <div class="project-detail-header" style="display:flex; justify-content:space-between; align-items:flex-end;">
      <div>
        <a href="#" class="back-btn" data-action="back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          返回大门
        </a>
        <div style="display:flex; align-items:center; gap:16px;">
            <h2>${g.title}</h2>
            <div style="background:rgba(245,158,11,0.1); border:1px solid rgba(245,158,11,0.3); padding:4px 12px; border-radius:12px; color:#f59e0b; font-size:14px; font-weight:bold; display:flex; align-items:center; gap:6px;">
                ⭐️ ${i>0?a.toFixed(1):"NEW"}
            </div>
            <div style="color:var(--text-muted); font-size:13px; display:flex; align-items:center; gap:4px;">
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
               ${o.views.toLocaleString()} 次加载体验
            </div>
        </div>
        <p style="color: var(--text-muted); margin-top:8px;">${g.description}</p>
      </div>
      
      <button id="btn-show-review" style="background:#10b981; color:white; border:none; padding:10px 24px; border-radius:8px; font-weight:bold; cursor:pointer; display:flex; align-items:center; gap:8px;">
         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
         发表应用评价
      </button>
    </div>

    <!-- Review Form (Hidden by default) -->
    <div id="review-form-container" style="display:none; background:rgba(15,23,42,0.9); border:1px solid var(--glass-border); border-radius:16px; padding:24px; margin-bottom:24px; backdrop-filter:blur(10px);">
       <h4 style="margin-bottom:16px;">为这个沙盒写下您的短评</h4>
       <div style="display:flex; align-items:center; gap:12px; margin-bottom:16px;">
          <span style="font-size:14px; color:var(--text-muted);">总体星级评分:</span>
          <div id="star-picker" style="font-size:24px; color:#475569; cursor:pointer; display:flex; gap:4px;">
             <span data-val="1">★</span><span data-val="2">★</span><span data-val="3">★</span><span data-val="4">★</span><span data-val="5">★</span>
          </div>
          <span id="star-hint" style="font-size:13px; color:#f59e0b; margin-left:12px; font-weight:bold;">未评分</span>
       </div>
       <textarea id="review-text" rows="3" placeholder="这个模型做得如何？界面交互或者知识传达是否到位？请畅所欲言..." style="width:100%; padding:12px; background:#0f111a; border:1px solid rgba(255,255,255,0.1); color:white; border-radius:8px; resize:vertical; outline:none; margin-bottom:16px;"></textarea>
       <div style="display:flex; justify-content:flex-end; gap:12px;">
          <button id="btn-cancel-review" style="background:transparent; color:#94a3b8; border:1px solid #475569; padding:8px 24px; border-radius:6px; cursor:pointer;">收起</button>
          <button id="btn-submit-review" style="background:var(--accent-blue); color:white; border:none; padding:8px 24px; border-radius:6px; cursor:pointer; font-weight:bold;">提交评分</button>
       </div>
    </div>

    <div class="split-layout">
      <!-- 独立演示程序沙盒区 -->
      <div class="playground-area" id="playground-${g.id}">
        <div style="display:flex; height:100%; align-items:center; justify-content:center; color: var(--text-muted);">
          <span>[ 演示系统 ${g.id} 载入中... ]</span>
        </div>
      </div>

      <!-- 侧边栏：知识与挑战及评价墙 -->
      <div class="side-panel" style="display:flex; flex-direction:column; gap:20px; max-height:100%; overflow-y:auto; padding-right:8px;">
        <div class="glass-panel">
          <h4>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            知识情景
          </h4>
          <p>${g.context}</p>
        </div>

        <div class="glass-panel ai-challenge">
          <h4>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73A2 2 0 1 1 12 2z"/></svg>
            AI 协同挑战
          </h4>
          <p>${t}</p>
        </div>

        <!-- 评价瀑布流 -->
        <div class="glass-panel" style="flex-grow:1; display:flex; flex-direction:column;">
           <h4 style="border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:12px; margin-bottom:16px; color:#cbd5e1;">社区学员评价 (${i})</h4>
           <div style="flex-grow:1;">
               ${r||'<div style="color:var(--text-muted); font-size:13px; text-align:center; padding:20px;">暂无评价，快来抢沙发！</div>'}
           </div>
        </div>
      </div>
    </div>
  `}function Y(){document.querySelectorAll(".glass-card").forEach(s=>{s.addEventListener("click",()=>{const t=s.getAttribute("data-project");t&&(P.incrementViews(t),O("project",t))})})}function kt(g){const s=document.querySelector(".back-btn");s&&s.addEventListener("click",E=>{E.preventDefault(),O("home")});const t=document.getElementById("btn-show-review"),o=document.getElementById("btn-cancel-review"),i=document.getElementById("btn-submit-review"),a=document.getElementById("review-form-container"),r=document.getElementById("star-picker"),c=document.getElementById("star-hint"),f=document.getElementById("review-text");let d=0;if(t&&a){if(t.addEventListener("click",()=>{a.style.display="block",t.style.display="none"}),o==null||o.addEventListener("click",()=>{a.style.display="none",t.style.display="flex"}),r){const E=r.querySelectorAll("span");E.forEach(u=>{u.addEventListener("click",()=>{d=parseInt(u.getAttribute("data-val")||"0"),E.forEach(x=>{const I=parseInt(x.getAttribute("data-val")||"0");x.style.color=I<=d?"#f59e0b":"#475569"}),c&&(c.innerText=d+" 星")})})}i==null||i.addEventListener("click",()=>{if(!P.getCurrentUser()){alert("您必须登录后才能评价 (哪怕是系统内置Mock账号)");return}if(d===0){alert("请先选择得分星级。");return}if(!f.value.trim()){alert("请写点什么短评吧！");return}P.addReview(g,d,f.value.trim()),O("project",g)})}const h=`playground-${g}`;g==="geofence"?lt(h):g==="pathplanning"?dt(h):g==="payload"?ct(h):g==="vertiport"?pt(h):g==="economics"&&gt(h),console.log("Project loaded:",g)}O("home");
