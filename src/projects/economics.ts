export function initEconomicsPlayground(containerId: string) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = `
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
  `;

  // Provide simple CSS for presets and slider glow
  if (!document.getElementById('econ-styles')) {
    const s = document.createElement('style');
    s.id = 'econ-styles';
    s.innerHTML = `
      .preset-btn:hover { filter:brightness(1.2); transform:translateY(-1px); }
      .preset-btn:active { transform:translateY(0); }
      .glow-slider { -webkit-appearance: none; background: rgba(255,255,255,0.1); border-radius:4px; outline:none; height:4px; }
      .glow-slider::-webkit-slider-thumb { -webkit-appearance:none; width:14px; height:14px; border-radius:50%; background:currentColor; cursor:pointer; box-shadow:0 0 10px currentColor; }
      #slider-capex { color:white; }
      #slider-life { color:white; }
      @keyframes popValue { 0% { transform:scale(1); } 50% { transform:scale(1.1); } 100% { transform:scale(1); } }
      .val-anim { animation: popValue 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
    `;
    document.head.appendChild(s);
  }

  // --- LOGIC ---
  const ui = {
    slCapex: document.getElementById('slider-capex') as HTMLInputElement,
    slLife: document.getElementById('slider-life') as HTMLInputElement,
    slOrders: document.getElementById('slider-orders') as HTMLInputElement,
    slRev: document.getElementById('slider-revenue') as HTMLInputElement,
    slCost: document.getElementById('slider-cost') as HTMLInputElement,

    lblCapex: document.getElementById('val-capex')!,
    lblLife: document.getElementById('val-life')!,
    lblOrders: document.getElementById('val-orders')!,
    lblRev: document.getElementById('val-revenue')!,
    lblCost: document.getElementById('val-cost')!,

    statDaily: document.getElementById('stat-daily')!,
    statRoi: document.getElementById('stat-roi')!,
    overlayLoss: document.getElementById('chart-overlay')!,

    svg: document.getElementById('chart-svg')!,
    svgGrid: document.getElementById('chart-grid')!,
    svgPaths: document.getElementById('chart-paths')!,
    svgLabels: document.getElementById('chart-labels')!,

    chartContainer: document.getElementById('chart-container')!,
    tooltip: document.getElementById('chart-tooltip')!,
    ttMonth: document.getElementById('tt-month')!,
    ttCashflows: document.getElementById('tt-cashflows')!,
    ttDot: document.getElementById('tt-dot')!
  };

  // State
  const MAX_MONTHS = 48;
  let currentCashflowMap: number[] = [];
  let currentLowest = 0;
  let currentHighest = 0;
  let monthBreakEven = -1;

  // Visual helper
  const animateValueChange = (el: HTMLElement) => {
    el.classList.remove('val-anim');
    void el.offsetWidth; // trigger reflow
    el.classList.add('val-anim');
  };

  const drawChart = () => {
    const w = ui.svg.clientWidth || 600;
    const h = ui.svg.clientHeight || 300;

    ui.svgGrid.innerHTML = '';
    ui.svgPaths.innerHTML = '';
    ui.svgLabels.innerHTML = '';

    const range = currentHighest - currentLowest;
    if (range === 0) return; // Prevent divide by zero

    const scaleY = (val: number) => h - ((val - currentLowest) / range) * h;
    const scaleX = (m: number) => (m / MAX_MONTHS) * w;

    const zeroY = scaleY(0);

    // 1. Draw grid (Y axis zero line)
    ui.svgGrid.innerHTML += `<line x1="0" y1="${zeroY}" x2="${w}" y2="${zeroY}" stroke="rgba(255,255,255,0.4)" stroke-width="1.5" stroke-dasharray="4,4" />`;
    ui.svgGrid.innerHTML += `<text x="${w - 60}" y="${zeroY - 5}" fill="rgba(255,255,255,0.5)" font-size="10">BREAK-EVEN</text>`;

    // Draw month ticks
    for (let i = 12; i <= MAX_MONTHS; i += 12) {
      const x = scaleX(i);
      ui.svgGrid.innerHTML += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="rgba(255,255,255,0.05)" stroke-width="1" />`;
      ui.svgGrid.innerHTML += `<text x="${x - 10}" y="${h - 5}" fill="rgba(255,255,255,0.3)" font-size="10">${i}m</text>`;
    }

    // 2. Generate Paths
    let pathD = `M 0 ${scaleY(currentCashflowMap[0])} `;
    currentCashflowMap.forEach((val, index) => {
      pathD += `L ${scaleX(index)} ${scaleY(val)} `;
    });

    const isLosingForever = currentCashflowMap[MAX_MONTHS] < 0;
    const mainColor = isLosingForever ? '#ef4444' : '#10b981';

    // Positive and Negative Area splits
    const pointsStr = currentCashflowMap.map((v, i) => `${scaleX(i)},${scaleY(v)}`).join(' ');
    // Profit Area
    ui.svgPaths.innerHTML += `<polygon points="0,${zeroY} ${pointsStr} ${w},${scaleY(currentCashflowMap[MAX_MONTHS])} ${w},${zeroY}" fill="url(#grad-profit)" style="clip-path: inset(0 0 ${h - zeroY}px 0);"/>`;
    // Loss Area
    ui.svgPaths.innerHTML += `<polygon points="0,${zeroY} ${pointsStr} ${w},${scaleY(currentCashflowMap[MAX_MONTHS])} ${w},${zeroY}" fill="url(#grad-loss)" style="clip-path: inset(${zeroY}px 0 0 0);"/>`;

    // The Stroke Line
    ui.svgPaths.innerHTML += `<path d="${pathD}" fill="none" stroke="${mainColor}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)"/>`;

    // 3. Mark ROI Point
    if (monthBreakEven > 0 && monthBreakEven <= MAX_MONTHS) {
      const roiX = scaleX(monthBreakEven);
      ui.svgLabels.innerHTML += `<circle cx="${roiX}" cy="${zeroY}" r="4" fill="#10b981" stroke="#fff" stroke-width="2" />`;
      // Pulse ring
      ui.svgLabels.innerHTML += `<circle cx="${roiX}" cy="${zeroY}" r="12" fill="none" stroke="#10b981" stroke-width="1" opacity="0.5"><animate attributeName="r" values="4;15" dur="1.5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0" dur="1.5s" repeatCount="indefinite"/></circle>`;
    }

    // Labels
    ui.svgLabels.innerHTML += `<text x="5" y="${Math.max(12, scaleY(currentHighest) + 12)}" fill="rgba(16,185,129,0.5)" font-size="10" font-family="monospace">+${(currentHighest / 1000).toFixed(0)}k</text>`;
    ui.svgLabels.innerHTML += `<text x="5" y="${Math.min(h - 5, scaleY(currentLowest) - 5)}" fill="rgba(239,68,68,0.5)" font-size="10" font-family="monospace">${(currentLowest / 1000).toFixed(0)}k</text>`;
  };

  const calculate = (suppressAnim = false) => {
    const capex = parseFloat(ui.slCapex.value);
    const life = parseFloat(ui.slLife.value);
    const orders = parseFloat(ui.slOrders.value);
    const rev = parseFloat(ui.slRev.value);
    const cost = parseFloat(ui.slCost.value);

    // UI updates
    ui.lblCapex.innerText = `¥ ${capex.toLocaleString()}`;
    ui.lblLife.innerText = `${life} 年`;
    ui.lblOrders.innerText = `${orders} 单/天`;
    ui.lblRev.innerText = `¥ ${rev.toFixed(1)}`;
    ui.lblCost.innerText = `¥ ${cost.toFixed(1)}`;

    if (!suppressAnim) {
      [ui.lblCapex, ui.lblLife, ui.lblOrders, ui.lblRev, ui.lblCost].forEach(animateValueChange);
    }

    // Business logic
    const grossMarginPerOrder = rev - cost;
    const dailyDepreciation = capex / (life * 365);
    const dailyNetProfit = (grossMarginPerOrder * orders) - dailyDepreciation;
    const monthlyProfitRaw = grossMarginPerOrder * orders * 30; // raw cashflow without depreciation (depreciation is non-cash)

    // Build array map for 0-48 months
    currentCashflowMap = [];
    currentCashflowMap[0] = -capex;
    monthBreakEven = -1;

    let bank = -capex;
    for (let m = 1; m <= MAX_MONTHS; m++) {
      bank += monthlyProfitRaw;
      // if life is done, you theoretically need to re-capex, but for simple unit econ, we usually just cap at life.
      // For simplicity of visual curve, we continue the line but note it in ROI
      currentCashflowMap.push(bank);
      if (bank >= 0 && monthBreakEven === -1 && monthlyProfitRaw > 0) {
        monthBreakEven = m;
      }
    }

    currentHighest = Math.max(0, currentCashflowMap[MAX_MONTHS]);
    currentLowest = -capex;
    // ensure visual padded boundaries
    if (currentHighest === 0) currentHighest = capex; // losing forever
    currentHighest *= 1.2;
    currentLowest *= 1.1;

    // Update stats
    if (dailyNetProfit > 0) {
      ui.statDaily.innerText = `¥ ${dailyNetProfit.toFixed(1)}`;
      ui.statDaily.style.color = '#10b981';

      if (monthBreakEven > 0 && monthBreakEven <= (life * 12)) {
        ui.statRoi.innerHTML = `${monthBreakEven} <span style="font-size:14px; font-weight:normal;">个月</span>`;
        ui.statRoi.style.color = 'var(--accent-blue)';
        ui.overlayLoss.style.opacity = '0';
      } else {
        const theoretical = (-capex / monthlyProfitRaw);
        if (theoretical > 0) {
          ui.statRoi.innerHTML = `寿命超限回本 <span style="font-size:14px; font-weight:normal;">(${theoretical.toFixed(1)}m)</span>`;
        } else {
          ui.statRoi.innerHTML = `--`;
        }
        ui.statRoi.style.color = '#f59e0b';
        ui.overlayLoss.style.opacity = '1';
        ui.overlayLoss.innerHTML = '⚠️ 折旧期内未能收回成本';
      }
    } else {
      ui.statDaily.innerText = `¥ ${dailyNetProfit.toFixed(1)}`;
      ui.statDaily.style.color = '#ef4444';
      ui.statRoi.innerHTML = `--`;
      ui.overlayLoss.style.opacity = '1';
      ui.overlayLoss.innerHTML = '⚠️ 单机经济模型被击穿, 永远处于亏损';
    }

    animateValueChange(ui.statDaily);
    animateValueChange(ui.statRoi);
    drawChart();
  };

  // Bind Interactions
  [ui.slCapex, ui.slLife, ui.slOrders, ui.slRev, ui.slCost].forEach(el => {
    el.addEventListener('input', () => calculate(false));
  });

  // Hover effect over chart
  ui.chartContainer.addEventListener('mousemove', (e) => {
    const rect = ui.chartContainer.getBoundingClientRect();
    const x = e.clientX - rect.left;

    // Calculate month based on X
    const w = rect.width;
    let month = Math.round((x / w) * MAX_MONTHS);
    if (month < 0) month = 0;
    if (month > MAX_MONTHS) month = MAX_MONTHS;

    if (currentCashflowMap[month] !== undefined) {
      const val = currentCashflowMap[month];
      const range = currentHighest - currentLowest;
      const h = rect.height;
      const scaleY = h - ((val - currentLowest) / range) * h;

      ui.tooltip.style.opacity = '1';
      ui.tooltip.style.left = `${x}px`;
      ui.ttMonth.innerText = `运营第 ${month} 个月`;
      ui.ttCashflows.innerText = `¥ ${Math.round(val).toLocaleString()}`;
      ui.ttCashflows.style.color = val >= 0 ? '#10b981' : '#ef4444';
      ui.ttDot.style.top = `${scaleY - 4}px`;

      // Reverse tooltip box if too close to right edge
      const ttBox = ui.tooltip.querySelector('div') as HTMLElement;
      if (month > MAX_MONTHS * 0.7) {
        ttBox.style.transform = 'translateX(-100%)';
        ttBox.style.right = 'auto';
        ttBox.style.left = '-10px';
      } else {
        ttBox.style.transform = 'translateX(100%)';
        ttBox.style.right = '-10px';
        ttBox.style.left = 'auto';
      }
    }
  });

  ui.chartContainer.addEventListener('mouseleave', () => {
    ui.tooltip.style.opacity = '0';
  });

  // Pre-sets Binding
  const loadPreset = (capex: number, life: number, orders: number, rev: number, cost: number) => {
    ui.slCapex.value = capex.toString();
    ui.slLife.value = life.toString();
    ui.slOrders.value = orders.toString();
    ui.slRev.value = rev.toString();
    ui.slCost.value = cost.toString();
    calculate(false);
  };

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const type = (e.currentTarget as HTMLElement).getAttribute('data-preset');
      if (type === 'loss') loadPreset(150000, 3, 10, 4, 3);
      if (type === 'balance') loadPreset(80000, 3, 20, 5, 2);
      if (type === 'profit') loadPreset(40000, 4, 50, 6, 1);
    });
  });

  // Init
  setTimeout(() => calculate(true), 150);
  window.addEventListener('resize', () => drawChart());
}
