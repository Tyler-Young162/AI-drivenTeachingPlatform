export function initVertiportPlayground(containerId: string) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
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
  `;

    const canvas = document.getElementById('vp-canvas') as HTMLCanvasElement;
    const ctx = canvas.getContext('2d')!;
    const wrapper = document.getElementById('vp-wrapper')!;
    const btnGen = document.getElementById('btn-gen-orders')!;
    const btnRun = document.getElementById('btn-run-kmeans')!;
    const clusterSelect = document.getElementById('k-clusters') as HTMLSelectElement;
    const statusEl = document.getElementById('verti-status')!;
    const statsEl = document.getElementById('vp-stats')!;

    interface Point { x: number, y: number, clusterId?: number }
    interface Centroid { x: number, y: number, color: string }

    let orders: Point[] = [];
    let centroids: Centroid[] = [];
    let w: number, h: number;
    let isClustering = false;

    const colors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

    function resize() {
        w = wrapper.clientWidth;
        h = wrapper.clientHeight;
        canvas.width = w;
        canvas.height = h;
        draw();
    }
    window.addEventListener('resize', resize);
    setTimeout(resize, 100);

    function generateOrders() {
        orders = [];
        centroids = [];
        const numOrders = 150 + Math.floor(Math.random() * 100);

        // Create some dense urban hotspots
        const hotspots = [
            { x: w * 0.3, y: h * 0.3 },
            { x: w * 0.7, y: h * 0.6 },
            { x: w * 0.5, y: h * 0.8 }
        ];

        for (let i = 0; i < numOrders; i++) {
            // 70% chance to be near a hotspot, 30% random
            if (Math.random() < 0.7) {
                const spot = hotspots[Math.floor(Math.random() * hotspots.length)];
                // Box-Muller transform for normal distribution roughly
                const u1 = Math.random(), u2 = Math.random();
                const r = Math.sqrt(-2 * Math.log(Math.max(u1, 0.0001))) * (w * 0.1);
                const theta = 2 * Math.PI * u2;
                orders.push({
                    x: Math.max(0, Math.min(w, spot.x + r * Math.cos(theta))),
                    y: Math.max(0, Math.min(h, spot.y + r * Math.sin(theta))),
                    clusterId: -1
                });
            } else {
                orders.push({ x: Math.random() * w, y: Math.random() * h, clusterId: -1 });
            }
        }

        statusEl.innerText = `生成了 ${orders.length} 个历史外卖需求点。可启动算法寻找建站最优解。`;
        statsEl.innerText = '总收敛成本 (∑MSE): --';
        draw();
    }

    function distSq(p1: Point, p2: Point) {
        return (p1.x - p2.x) * (p1.x - p2.x) + (p1.y - p2.y) * (p1.y - p2.y);
    }

    function draw() {
        ctx.clearRect(0, 0, w, h);

        // Draw grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
        for (let i = 0; i < w; i += 50) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); }
        for (let j = 0; j < h; j += 50) { ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(w, j); ctx.stroke(); }

        // Draw faint connection lines if clustered
        ctx.lineWidth = 0.5;
        orders.forEach(o => {
            if (o.clusterId !== undefined && o.clusterId >= 0 && centroids[o.clusterId]) {
                ctx.strokeStyle = centroids[o.clusterId].color + '40'; // 25% opacity
                ctx.beginPath();
                ctx.moveTo(o.x, o.y);
                ctx.lineTo(centroids[o.clusterId].x, centroids[o.clusterId].y);
                ctx.stroke();
            }
        });

        // Draw Orders
        orders.forEach(o => {
            ctx.beginPath();
            ctx.arc(o.x, o.y, 3, 0, Math.PI * 2);
            if (o.clusterId !== undefined && o.clusterId >= 0 && centroids[o.clusterId]) {
                ctx.fillStyle = centroids[o.clusterId].color;
            } else {
                ctx.fillStyle = 'rgba(255,255,255,0.4)';
            }
            ctx.fill();
        });

        // Draw Centroids (Vertiports)
        centroids.forEach(c => {
            // Outer pulse
            ctx.beginPath();
            ctx.arc(c.x, c.y, 25, 0, Math.PI * 2);
            ctx.fillStyle = c.color + '20';
            ctx.fill();

            // Inner Hub icon
            ctx.beginPath();
            ctx.moveTo(c.x, c.y - 10);
            ctx.lineTo(c.x + 8, c.y + 5);
            ctx.lineTo(c.x - 8, c.y + 5);
            ctx.closePath();
            ctx.fillStyle = c.color;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            ctx.stroke();
        });
    }

    async function runKMeans() {
        if (orders.length === 0) generateOrders();
        if (isClustering) return;
        isClustering = true;
        statusEl.innerText = "正在进行 K-Means 迭代优化...";
        statusEl.style.color = "var(--accent-purple)";

        const k = parseInt(clusterSelect.value);
        centroids = [];

        // Forgy initialization
        const shuffled = [...orders].sort(() => 0.5 - Math.random());
        for (let i = 0; i < k; i++) {
            centroids.push({ x: shuffled[i].x, y: shuffled[i].y, color: colors[i % colors.length] });
        }

        draw();
        await new Promise(r => setTimeout(r, 600));

        let hasChanged = true;
        let iterations = 0;
        const MAX_ITER = 30;

        while (hasChanged && iterations < MAX_ITER) {
            hasChanged = false;
            let totalCost = 0;

            // Assignment Step
            orders.forEach(o => {
                let minDist = Infinity;
                let bestCluster = -1;
                centroids.forEach((c, idx) => {
                    const d = distSq(o, c);
                    if (d < minDist) {
                        minDist = d;
                        bestCluster = idx;
                    }
                });

                if (o.clusterId !== bestCluster) {
                    o.clusterId = bestCluster;
                    hasChanged = true;
                }
                totalCost += minDist;
            });

            statsEl.innerText = `总收敛成本 (∑MSE): ${Math.floor(totalCost / 1000)}`;
            draw();
            await new Promise(r => setTimeout(r, 400));

            // Visualization only: don't compute new centroid if no change to avoid jitter at end
            if (!hasChanged) break;

            // Update Step
            const sums = Array(k).fill(0).map(() => ({ x: 0, y: 0, count: 0 }));
            orders.forEach(o => {
                if (o.clusterId !== undefined && o.clusterId >= 0) {
                    sums[o.clusterId].x += o.x;
                    sums[o.clusterId].y += o.y;
                    sums[o.clusterId].count++;
                }
            });

            centroids.forEach((c, idx) => {
                if (sums[idx].count > 0) {
                    c.x = sums[idx].x / sums[idx].count;
                    c.y = sums[idx].y / sums[idx].count;
                }
            });

            draw();
            await new Promise(r => setTimeout(r, 400));
            iterations++;
        }

        isClustering = false;
        statusEl.innerText = `✅ 选址算法完成！最优基础设施分布已确定 (迭代次数: ${iterations})`;
        statusEl.style.color = "#10b981";
    }

    btnGen.addEventListener('click', () => { if (!isClustering) generateOrders(); });
    btnRun.addEventListener('click', runKMeans);

    // Empty init graph
    setTimeout(draw, 200);
}
