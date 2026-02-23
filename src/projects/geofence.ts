export function initGeofencePlayground(containerId: string) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Render UI
    container.innerHTML = `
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
  `;

    // Application State
    let mode: 'idle' | 'drawing_poly' | 'setting_cylinder' = 'idle';
    let polygonPoints: { x: number, y: number }[] = [];
    let cylinderZone = { x: 300, y: 200, radius: 80, minAlt: 50, maxAlt: 200, active: true }; // 预设一个3D圆柱禁飞区
    let isDraggingDrone = false;
    let droneAlt = 100; // 当前无人机飞行高度 (米)

    // DOM Elements - Inject advanced UI
    const advancedUI = `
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
    `;
    document.getElementById('canvas-wrapper')!.insertAdjacentHTML('beforeend', advancedUI);

    const canvas = document.getElementById('geofence-canvas') as HTMLCanvasElement;
    const ctx = canvas.getContext('2d')!;
    const canvasWrapper = document.getElementById('canvas-wrapper')!;
    const btnDrawPoly = document.getElementById('btn-draw')!;
    const btnClear = document.getElementById('btn-clear')!;
    const statusText = document.getElementById('status-text')!;
    const drone = document.getElementById('drone')!;
    const alertBanner = document.getElementById('alert-banner')!;
    const altSlider = document.getElementById('drone-alt-slider') as HTMLInputElement;
    const altDisplay = document.getElementById('alt-display')!;
    const telemetryLog = document.getElementById('telemetry-log')!;

    // Logging utility
    function logTelemetry(msg: string, isError = false) {
        const time = new Date().toISOString().substring(11, 19);
        const color = isError ? '#ef4444' : '#4ade80';
        telemetryLog.innerHTML += `<span style="color:${color}">[${time}] ${msg}</span><br>`;
        telemetryLog.scrollTop = telemetryLog.scrollHeight;
    }

    // Resize canvas to fit container
    function resizeCanvas() {
        canvas.width = canvasWrapper.clientWidth;
        canvas.height = canvasWrapper.clientHeight;

        // reposition default cylinder dynamically
        cylinderZone.x = canvas.width * 0.7;
        cylinderZone.y = canvas.height * 0.4;
        draw();
    }
    window.addEventListener('resize', resizeCanvas);
    setTimeout(resizeCanvas, 100);

    // Set initial drone position (center)
    let dronePos = { x: 50, y: canvasWrapper.clientHeight / 2 };
    const dPos = () => {
        drone.style.left = `${dronePos.x}px`;
        drone.style.top = `${dronePos.y}px`;
    }
    setTimeout(dPos, 100);

    // --- ALGORITHMS ---
    // 1. Ray-Casting Algorithm for 2D Polygons (全高程禁飞区)
    function isPointInPolygon(point: { x: number, y: number }, vs: { x: number, y: number }[]) {
        let x = point.x, y = point.y;
        let inside = false;
        for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
            let xi = vs[i].x, yi = vs[i].y;
            let xj = vs[j].x, yj = vs[j].y;
            let intersect = ((yi > y) != (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
            if (intersect) inside = !inside;
        }
        return inside;
    }

    // 2. 3D Cylinder distance check (特定高度飞行限制区)
    function isInsideCylinder(droneX: number, droneY: number, droneAlt: number) {
        if (!cylinderZone.active) return false;
        // Check Z-axis (Altitude)
        if (droneAlt < cylinderZone.minAlt || droneAlt > cylinderZone.maxAlt) return false;
        // Check X-Y distance (Euclidean length)
        const dx = droneX - cylinderZone.x;
        const dy = droneY - cylinderZone.y;
        const distanceSq = dx * dx + dy * dy;
        return distanceSq <= (cylinderZone.radius * cylinderZone.radius);
    }

    // --- DRAW FRAME ---
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        for (let i = 0; i < canvas.width; i += 40) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke(); }
        for (let j = 0; j < canvas.height; j += 40) { ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(canvas.width, j); ctx.stroke(); }

        // Draw 3D Cylinder projection (Top-down view)
        if (cylinderZone.active) {
            ctx.beginPath();
            ctx.arc(cylinderZone.x, cylinderZone.y, cylinderZone.radius, 0, Math.PI * 2);

            // Visual feedback based on drone altitude relative to cylinder
            if (droneAlt >= cylinderZone.minAlt && droneAlt <= cylinderZone.maxAlt) {
                ctx.fillStyle = 'rgba(245, 158, 11, 0.3)'; // Solid warning (drone is in dangerous alt layer)
                ctx.strokeStyle = 'rgba(245, 158, 11, 0.9)';
            } else {
                ctx.fillStyle = 'rgba(245, 158, 11, 0.05)'; // Faded out (drone alt is safe here)
                ctx.strokeStyle = 'rgba(245, 158, 11, 0.3)';
            }
            ctx.fill();
            ctx.setLineDash([8, 8]);
            ctx.lineWidth = 2;
            ctx.stroke();

            // Label
            ctx.fillStyle = 'rgba(255,255,255,0.7)';
            ctx.font = '12px Inter';
            ctx.fillText(`特定限制区 (Alt: ${cylinderZone.minAlt}-${cylinderZone.maxAlt}m)`, cylinderZone.x - 60, cylinderZone.y + 4);
        }

        // Draw 2D Polygon
        if (polygonPoints.length > 0) {
            ctx.beginPath();
            ctx.moveTo(polygonPoints[0].x, polygonPoints[0].y);
            for (let i = 1; i < polygonPoints.length; i++) {
                ctx.lineTo(polygonPoints[i].x, polygonPoints[i].y);
            }

            if (mode === 'idle' && polygonPoints.length > 2) {
                ctx.closePath();
                ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
                ctx.fill();
                ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
                ctx.setLineDash([5, 5]);
            } else {
                ctx.strokeStyle = 'rgba(59, 130, 246, 0.8)';
                ctx.setLineDash([]);
            }

            ctx.lineWidth = 2;
            ctx.stroke();

            polygonPoints.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
                ctx.fillStyle = mode === 'idle' ? '#ef4444' : '#3b82f6';
                ctx.fill();
            });
        }

        ctx.setLineDash([]); // Reset dash for other draws
    }

    // --- LOGIC ---
    function checkCollision() {
        if (mode !== 'idle') return;
        const center = { x: dronePos.x + 20, y: dronePos.y + 20 };

        // 1. Check Polygon (2D TFR - infinite height)
        if (polygonPoints.length > 2 && isPointInPolygon(center, polygonPoints)) {
            triggerAlert("多边形全高程禁飞区 (Ray-Casting 碰撞)");
            return;
        }

        // 2. Check Cylinder (3D altitude aware)
        if (isInsideCylinder(center.x, center.y, droneAlt)) {
            triggerAlert(`圆柱体空域侵入 (当前高度 ${droneAlt}m 属于受限带)`);
            return;
        }
    }

    let alertTimeout: ReturnType<typeof setTimeout>;
    function triggerAlert(reason: string) {
        if (alertBanner.style.display === 'block') return; // Debounce

        logTelemetry(`FATAL ERROR: 侵入受限空域! [${reason}]`, true);
        logTelemetry("自动飞控执行 RTH (强制返航) 程序...", true);

        alertBanner.innerHTML = `⚠️ <strong>警告：检测到无人机侵入受限空域</strong><br><span style="font-size:12px; font-weight:normal;">原因：${reason}</span>`;
        alertBanner.style.display = 'block';
        drone.classList.add('alert-blink');
        isDraggingDrone = false;

        clearTimeout(alertTimeout);
        alertTimeout = setTimeout(() => {
            alertBanner.style.display = 'none';
            drone.classList.remove('alert-blink');

            drone.style.transition = 'all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            dronePos = { x: 50, y: canvasWrapper.clientHeight / 2 };
            dPos();

            setTimeout(() => {
                drone.style.transition = 'none';
                logTelemetry("RTH 完成，飞行器已在此前锁定起点安全降落。");
            }, 850);

        }, 2500);
    }

    // --- EVENT LISTENERS ---

    // Altitude Slider
    altSlider.addEventListener('input', (e) => {
        droneAlt = parseInt((e.target as HTMLInputElement).value);
        altDisplay.innerText = `${droneAlt} m`;

        // Update drone scale to fake 3D height visually
        const scale = 0.5 + (droneAlt / 300) * 0.8;
        drone.style.transform = `scale(${scale})`;

        if (!isDraggingDrone) checkCollision(); // check even when just sliding alt
        draw(); // Redraw to update cylinder warning colors
    });

    btnDrawPoly.addEventListener('click', () => {
        mode = 'drawing_poly';
        polygonPoints = [];
        statusText.innerHTML = '👉 左击绘制 TFR 顶点，右击闭合空域。';
        statusText.style.color = 'var(--accent-blue)';
        draw();
    });

    btnClear.addEventListener('click', () => {
        mode = 'idle';
        polygonPoints = [];
        statusText.innerText = '已撤销自定义多边形空域。';
        statusText.style.color = 'var(--text-muted)';
        logTelemetry("管理员发令：撤销TFR多边形临时限制区。");
        draw();
    });

    canvas.addEventListener('mousedown', (e) => {
        if (mode === 'drawing_poly') {
            if (e.button === 0) {
                const rect = canvas.getBoundingClientRect();
                polygonPoints.push({ x: e.clientX - rect.left, y: e.clientY - rect.top });
                draw();
            } else if (e.button === 2) {
                if (polygonPoints.length > 2) {
                    mode = 'idle';
                    statusText.innerText = 'TFR 多边形禁飞区已生效。';
                    statusText.style.color = '#ef4444';
                    logTelemetry(`发布 TFR 空域警告，生成 ${polygonPoints.length} 边形防护篱笆。`);
                    draw();
                }
            }
        }
    });

    canvas.addEventListener('contextmenu', e => {
        if (mode !== 'idle') e.preventDefault();
    });

    drone.addEventListener('mousedown', () => {
        if (mode !== 'idle') return;
        isDraggingDrone = true;
        drone.style.cursor = 'grabbing';
    });

    // Throttle telemetry logs
    let frameCount = 0;
    window.addEventListener('mousemove', (e) => {
        if (isDraggingDrone) {
            const rect = canvasWrapper.getBoundingClientRect();
            let x = e.clientX - rect.left - 20;
            let y = e.clientY - rect.top - 20;

            x = Math.max(0, Math.min(x, rect.width - 40));
            y = Math.max(0, Math.min(y, rect.height - 40));

            dronePos = { x, y };
            dPos();
            checkCollision();

            // Log telemetry occasionally
            frameCount++;
            if (frameCount % 15 === 0) {
                const lat = (x / rect.width * 0.01 + 31.23).toFixed(5);
                const lon = (y / rect.height * 0.01 + 121.47).toFixed(5);
                logTelemetry(`GPS: N${lat} E${lon} | Alt: ${droneAlt}m`);
            }
        }
    });

    window.addEventListener('mouseup', () => {
        if (isDraggingDrone) {
            isDraggingDrone = false;
            drone.style.cursor = 'grab';
            logTelemetry("失去飞手指令，悬停 Hold 模式。");
        }
    });
}
