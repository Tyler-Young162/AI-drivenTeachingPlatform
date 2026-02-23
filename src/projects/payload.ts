export function initPayloadPlayground(containerId: string) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = `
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
  `;

  // Inject CSS for animations and custom slider
  if (!document.getElementById('payload-style-v2')) {
    const style = document.createElement('style');
    style.id = 'payload-style-v2';
    style.innerHTML = `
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
    `;
    document.head.appendChild(style);
  }

  // --- LOGIC ---
  const sliderBattery = document.getElementById('slider-battery') as HTMLInputElement;
  const sliderPayload = document.getElementById('slider-payload') as HTMLInputElement;
  const sliderWind = document.getElementById('slider-wind') as HTMLInputElement;

  const valBattery = document.getElementById('val-battery')!;
  const valPayload = document.getElementById('val-payload')!;
  const valWind = document.getElementById('val-wind')!;

  const statTime = document.getElementById('stat-time')!;
  const statRadius = document.getElementById('stat-radius')!;
  const statPower = document.getElementById('stat-power')!;

  const glowTime = document.getElementById('glow-time')!;
  const glowRadius = document.getElementById('glow-radius')!;

  const visualPayload = document.getElementById('visual-payload')!;
  const visualBattery = document.getElementById('visual-battery')!;
  const props = document.querySelectorAll('.prop') as NodeListOf<SVGElement>;
  const windBox = document.getElementById('wind-particles')!;
  const droneRender = document.getElementById('drone-render')!;
  const thrustFx = document.getElementById('thrust-fx')!;

  // Drone Constants
  const BASE_MASS = 3.5; // kg
  const GRAVITY = 9.81;
  const CRUISE_SPEED = 10; // m/s
  const PROP_EFFICIENCY = 0.65; // 假设动力量效率

  // Simple tweening object
  const displayVals = { time: 0, radius: 0, power: 0 };
  let animFrameId: number;

  function animateDisplayValues(targetTime: number, targetRadius: number, targetPower: number) {
    const stepTime = (targetTime - displayVals.time) * 0.15;
    const stepRadius = (targetRadius - displayVals.radius) * 0.15;
    const stepPower = (targetPower - displayVals.power) * 0.15;

    // Snapping
    displayVals.time += Math.abs(stepTime) < 0.05 ? targetTime - displayVals.time : stepTime;
    displayVals.radius += Math.abs(stepRadius) < 0.05 ? targetRadius - displayVals.radius : stepRadius;
    displayVals.power += Math.abs(stepPower) < 0.5 ? targetPower - displayVals.power : stepPower;

    statTime.innerText = displayVals.time.toFixed(1);
    statRadius.innerText = displayVals.radius.toFixed(2);
    statPower.innerText = displayVals.power.toFixed(0);

    // Color/Glow Warning Logic
    if (displayVals.time < 5) {
      statTime.style.color = '#ef4444';
      glowTime.style.background = '#ef4444';
      glowTime.style.opacity = '0.3';
    } else {
      statTime.style.color = 'var(--text-main)';
      glowTime.style.background = 'var(--text-main)';
      glowTime.style.opacity = '0.1';
    }

    if (displayVals.radius < 0.5) {
      statRadius.style.color = '#ef4444';
      glowRadius.style.background = '#ef4444';
      glowRadius.style.opacity = '0.3';
    } else {
      statRadius.style.color = 'var(--text-main)';
      glowRadius.style.background = 'var(--text-main)';
      glowRadius.style.opacity = '0.1';
    }

    if (displayVals.time !== targetTime || displayVals.radius !== targetRadius || displayVals.power !== targetPower) {
      animFrameId = requestAnimationFrame(() => animateDisplayValues(targetTime, targetRadius, targetPower));
    }
  }

  function calculatePhysics() {
    const batteryWh = parseFloat(sliderBattery.value);
    const payloadKg = parseFloat(sliderPayload.value);
    const windSpeed = parseFloat(sliderWind.value);

    // Update UI Labels
    valBattery.innerText = `${batteryWh} Wh`;
    valPayload.innerText = `${payloadKg.toFixed(1)} kg`;
    valWind.innerText = `${windSpeed.toFixed(1)} m/s`;

    // Visual updates on Drone SVG
    const maxP = parseFloat(sliderPayload.max);
    const pScale = payloadKg / maxP; // 0 to 1
    visualPayload.setAttribute('height', `${1 + pScale * 4}`); // 1 to 5
    visualPayload.setAttribute('y', `${15 + (4 - pScale * 4)}`); // align to bottom mostly
    if (payloadKg === 0) visualPayload.setAttribute('fill', 'transparent');
    else visualPayload.setAttribute('fill', '#f59e0b');

    const maxB = parseFloat(sliderBattery.max);
    const bScale = batteryWh / maxB;
    visualBattery.setAttribute('width', `${0.5 + bScale * 3}`);

    // 1. Total Mass
    const totalMass = BASE_MASS + payloadKg;

    // 2. Hover Power (Simplified Actuator Disc Theory)
    const k_hover = 8.5; // magic constant 
    const baseHoverPower = k_hover * Math.pow(totalMass * GRAVITY, 1.5) / PROP_EFFICIENCY;

    // 3. Wind Resistance Power Penalty
    let dragPenalty = 0;
    if (windSpeed > 0) {
      dragPenalty = 2.5 * totalMass * Math.pow(windSpeed, 1.8);
    }

    const totalPowerW = baseHoverPower + dragPenalty;
    const usableEnergy = batteryWh * 0.8;

    // 4. Flight Time (Minutes)
    const flightTimeHours = usableEnergy / totalPowerW;
    let flightTimeMins = flightTimeHours * 60;
    if (flightTimeMins < 0) flightTimeMins = 0;

    // 5. Practical radius
    const forwardTimeMins = Math.max(0, flightTimeMins - 5);
    const groundSpeedOut = Math.max(0.5, CRUISE_SPEED - windSpeed);
    const radiusMeters = (forwardTimeMins * 60 / 2) * groundSpeedOut;
    const radiusKm = radiusMeters / 1000;

    // Initiate Tween
    if (animFrameId) cancelAnimationFrame(animFrameId);
    animateDisplayValues(flightTimeMins, radiusKm, totalPowerW);

    // Thrust & Prop Animation
    const rpmAnimDuration = Math.max(0.02, 0.2 - (totalPowerW / 10000));
    props.forEach(p => {
      p.style.animation = `spin-blur ${rpmAnimDuration}s linear infinite`;
    });

    thrustFx.style.opacity = Math.min(0.8, totalPowerW / 1500).toString();
    const thrustLen = Math.min(200, 100 + (totalPowerW / 10));
    thrustFx.style.height = `${thrustLen}px`;

    // Wind Visuals & Tilt
    updateWindVisuals(windSpeed);
  }

  function updateWindVisuals(speed: number) {
    if (speed === 0) {
      windBox.innerHTML = '';
      droneRender.style.transform = `rotate(0deg)`;
      thrustFx.style.transform = `rotate(0deg)`;
      return;
    }

    // Adjust amount of particles
    const targetParticles = Math.floor(speed * 4);
    const currentParticles = windBox.children.length;

    if (currentParticles < targetParticles) {
      for (let i = 0; i < targetParticles - currentParticles; i++) {
        const line = document.createElement('div');
        line.className = 'wind-particle';
        line.style.top = `${Math.random() * 100}%`;
        line.style.width = `${40 + Math.random() * 120}px`;

        // Speed mapping
        const duration = Math.max(0.3, 1.5 - (speed * 0.08));
        line.style.animationDuration = `${duration}s`;
        line.style.animationDelay = `-${Math.random() * duration}s`; // Start off sync

        windBox.appendChild(line);
      }
    } else if (currentParticles > targetParticles) {
      // remove excess
      for (let i = 0; i < currentParticles - targetParticles; i++) {
        windBox.firstChild?.remove();
      }
    }

    // Tilt drone to simulate fighting wind
    const tiltDeg = Math.min(35, speed * 2.5); // max 35 degrees tilt
    droneRender.style.transform = `rotate(${tiltDeg}deg) translateY(${speed * 1.5}px)`; // drops down slightly as well
    thrustFx.style.transform = `rotate(${tiltDeg}deg)`;
  }

  // Bind Listeners
  [sliderBattery, sliderPayload, sliderWind].forEach(el => {
    el.addEventListener('input', calculatePhysics);
  });

  // Init
  calculatePhysics();
}
