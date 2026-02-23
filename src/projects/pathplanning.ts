export function initPathPlanningPlayground(containerId: string) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // 1. Render UI
    container.innerHTML = `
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
  `;

    // --- GRID & ALGORITHM SETUP ---
    const cols = 40;
    const rows = 25;
    let w: number, h: number;

    // Cell structure
    class Cell {
        i: number; j: number;
        f: number = 0; g: number = 0; h: number = 0;
        neighbors: Cell[] = [];
        previous: Cell | null = null;
        wall: boolean = false;

        constructor(i: number, j: number) {
            this.i = i;
            this.j = j;
        }

        addNeighbors(grid: Cell[][]) {
            let i = this.i; let j = this.j;
            if (i < cols - 1) this.neighbors.push(grid[i + 1][j]);
            if (i > 0) this.neighbors.push(grid[i - 1][j]);
            if (j < rows - 1) this.neighbors.push(grid[i][j + 1]);
            if (j > 0) this.neighbors.push(grid[i][j - 1]);
            // Diagonals (optional, makes it 8-way movement)
            if (i > 0 && j > 0) this.neighbors.push(grid[i - 1][j - 1]);
            if (i < cols - 1 && j > 0) this.neighbors.push(grid[i + 1][j - 1]);
            if (i > 0 && j < rows - 1) this.neighbors.push(grid[i - 1][j + 1]);
            if (i < cols - 1 && j < rows - 1) this.neighbors.push(grid[i + 1][j + 1]);
        }
    }

    let grid: Cell[][] = [];
    let openSet: Cell[] = [];
    let closedSet: Cell[] = [];
    let start: Cell;
    let end: Cell;
    let path: Cell[] = [];
    let isSolving = false;

    // DOM Elements
    const wrapper = document.getElementById('grid-wrapper')!;
    const canvas = document.getElementById('path-canvas') as HTMLCanvasElement;
    const ctx = canvas.getContext('2d')!;
    const statusText = document.getElementById('path-status')!;
    const statsBox = document.getElementById('path-stats')!;

    function initGrid() {
        grid = new Array(cols);
        for (let i = 0; i < cols; i++) {
            grid[i] = new Array(rows);
            for (let j = 0; j < rows; j++) {
                grid[i][j] = new Cell(i, j);
            }
        }
        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                grid[i][j].addNeighbors(grid);
            }
        }
        start = grid[2][Math.floor(rows / 2)];
        end = grid[cols - 3][Math.floor(rows / 2)];
        start.wall = false;
        end.wall = false;
        resetSolver();
    }

    function resetSolver() {
        openSet = [];
        closedSet = [];
        path = [];
        openSet.push(start);
        isSolving = false;

        // Reset all g, f, h, previous
        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                grid[i][j].previous = null;
                grid[i][j].f = 0; grid[i][j].g = 0; grid[i][j].h = 0;
            }
        }

        statusText.innerText = "准备就绪：可以修改地形或直接启动规划";
        statsBox.innerHTML = "距离: -- | 运算节点: 0";
        draw();
    }

    function resize() {
        // Dynamic sizing based on container, maintaining aspect ratio roughly
        const padding = 40;
        let availableW = wrapper.clientWidth - padding;
        let availableH = wrapper.clientHeight - padding;

        // Calculate cell size based on constraint
        const cellW = Math.floor(availableW / cols);
        const cellH = Math.floor(availableH / rows);
        const cellSize = Math.min(cellW, cellH, 30); // Max size 30px

        w = cellSize;
        h = cellSize;
        canvas.width = cols * w;
        canvas.height = rows * h;

        if (grid.length === 0) initGrid();
        draw();
    }

    window.addEventListener('resize', resize);
    setTimeout(resize, 100);

    function heuristic(a: Cell, b: Cell) {
        // Euclidean distance
        return Math.sqrt(Math.pow(a.i - b.i, 2) + Math.pow(a.j - b.j, 2));
    }

    function drawCell(cell: Cell, color: string) {
        ctx.fillStyle = color;
        // Draw with slight gap for grid effect
        ctx.fillRect(cell.i * w + 1, cell.j * h + 1, w - 2, h - 2);
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 1. Draw all cells (empty or walls)
        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                const cell = grid[i][j];
                if (cell.wall) {
                    // Wall visualization (simulation a building/no-fly zone)
                    drawCell(cell, 'rgba(148, 163, 184, 0.7)');
                    // Inner shadow for height effect
                    ctx.fillStyle = 'rgba(71, 85, 105, 0.9)';
                    ctx.fillRect(cell.i * w + 3, cell.j * h + 3, w - 6, h - 6);
                } else {
                    drawCell(cell, 'rgba(30, 41, 59, 0.3)'); // Empty grid
                }
            }
        }

        // 2. Draw A* Sets (Animation only when solving)
        if (isSolving) {
            for (let i = 0; i < closedSet.length; i++) {
                drawCell(closedSet[i], 'rgba(239, 68, 68, 0.2)'); // Reddish logic path checked
            }
            for (let i = 0; i < openSet.length; i++) {
                drawCell(openSet[i], 'rgba(59, 130, 246, 0.3)'); // Blueish candidates
            }
        }

        // 3. Draw Path (Glowing line)
        if (path.length > 0) {
            ctx.beginPath();
            ctx.moveTo(path[0].i * w + w / 2, path[0].j * h + h / 2);
            for (let i = 1; i < path.length; i++) {
                ctx.lineTo(path[i].i * w + w / 2, path[i].j * h + h / 2);
            }
            ctx.strokeStyle = '#10b981'; // Green path
            ctx.lineWidth = 4;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            // Glow
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#10b981';
            ctx.stroke();
            ctx.shadowBlur = 0; // reset
        }

        // 4. Draw Start and End Markers specially
        // Start (S)
        drawCell(start, '#10b981'); // Solid green
        ctx.fillStyle = 'white';
        ctx.font = 'bold 14px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('S', start.i * w + w / 2, start.j * h + h / 2);

        // End (E)
        drawCell(end, '#ef4444'); // Solid red
        ctx.fillStyle = 'white';
        ctx.fillText('E', end.i * w + w / 2, end.j * h + h / 2);
    }

    function aStarStep() {
        if (openSet.length > 0) {
            // Find best candidate
            let winner = 0;
            for (let i = 0; i < openSet.length; i++) {
                if (openSet[i].f < openSet[winner].f) {
                    winner = i;
                }
            }
            let current = openSet[winner];

            // Did we finish?
            if (current === end) {
                statusText.innerText = "✅ 规划完成：找到最优航线";
                isSolving = false;

                // Reconstruct path
                path = [];
                let temp = current;
                path.push(temp);
                while (temp.previous) {
                    path.push(temp.previous);
                    temp = temp.previous;
                }
                statsBox.innerHTML = `物理路点: <strong>${path.length}</strong> | 搜索广度: ${closedSet.length}`;
                return;
            }

            // Keep searching
            let idx = openSet.indexOf(current);
            openSet.splice(idx, 1);
            closedSet.push(current);

            let neighbors = current.neighbors;
            for (let i = 0; i < neighbors.length; i++) {
                let neighbor = neighbors[i];

                if (!closedSet.includes(neighbor) && !neighbor.wall) {
                    let tempG = current.g + heuristic(neighbor, current);

                    let newPath = false;
                    if (openSet.includes(neighbor)) {
                        if (tempG < neighbor.g) {
                            neighbor.g = tempG;
                            newPath = true;
                        }
                    } else {
                        neighbor.g = tempG;
                        newPath = true;
                        openSet.push(neighbor);
                    }

                    if (newPath) {
                        neighbor.h = heuristic(neighbor, end);
                        neighbor.f = neighbor.g + neighbor.h;
                        neighbor.previous = current;
                    }
                }
            }

        } else {
            // No solution
            statusText.innerText = "❌ 警告：航线被完全封堵，无法抵达目的地！";
            statusText.style.color = "#ef4444";
            isSolving = false;
            return;
        }
    }

    async function solveLoop() {
        const speedControl = document.getElementById('algo-speed') as HTMLSelectElement;
        const delay = parseInt(speedControl.value);

        resetSolver();
        isSolving = true;
        statusText.innerText = "🔄 无人机飞控进行高频路径演算中...";
        statusText.style.color = "var(--accent-blue)";

        // Async loop for animation
        while (isSolving) {
            aStarStep();
            draw();
            if (delay > 0) {
                await new Promise(r => setTimeout(r, delay));
            }
        }
        draw(); // Draw final result
    }

    // --- INTERACTION ---
    document.getElementById('btn-random-obs')!.addEventListener('click', () => {
        // 30% chance for block, don't block start/end
        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                if (grid[i][j] !== start && grid[i][j] !== end) {
                    grid[i][j].wall = Math.random() < 0.28;
                }
            }
        }
        resetSolver();
    });

    document.getElementById('btn-clear-obs')!.addEventListener('click', () => {
        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                grid[i][j].wall = false;
            }
        }
        resetSolver();
    });

    document.getElementById('btn-find-path')!.addEventListener('click', () => {
        if (!isSolving) solveLoop();
    });

    // Mouse interaction
    let isDraggingItem: 'start' | 'end' | 'wall' | 'eraser' | null = null;
    let isMouseDown = false;

    canvas.addEventListener('mousedown', (e: MouseEvent) => {
        if (isSolving) return;
        isMouseDown = true;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const i = Math.floor(x / w);
        const j = Math.floor(y / h);

        if (i < 0 || i >= cols || j < 0 || j >= rows) return;
        const cell = grid[i][j];

        if (cell === start) {
            isDraggingItem = 'start';
        } else if (cell === end) {
            isDraggingItem = 'end';
        } else {
            cell.wall = !cell.wall;
            isDraggingItem = cell.wall ? 'wall' : 'eraser';
            resetSolver();
        }
    });

    window.addEventListener('mousemove', (e: MouseEvent) => {
        if (!isMouseDown || !isDraggingItem || isSolving) return;

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const i = Math.floor(x / w);
        const j = Math.floor(y / h);

        if (i < 0 || i >= cols || j < 0 || j >= rows) return;
        const cell = grid[i][j];

        if (isDraggingItem === 'start' && !cell.wall && cell !== end) {
            start = cell;
            resetSolver();
            const speedControl = document.getElementById('algo-speed') as HTMLSelectElement;
            if (parseInt(speedControl.value) === 0) solveLoop(); // real-time preview if speed is extreme
        } else if (isDraggingItem === 'end' && !cell.wall && cell !== start) {
            end = cell;
            resetSolver();
            const speedControl = document.getElementById('algo-speed') as HTMLSelectElement;
            if (parseInt(speedControl.value) === 0) solveLoop();
        } else if (isDraggingItem === 'wall' && cell !== start && cell !== end) {
            cell.wall = true;
            resetSolver();
        } else if (isDraggingItem === 'eraser' && cell !== start && cell !== end) {
            cell.wall = false;
            resetSolver();
        }
    });

    window.addEventListener('mouseup', () => {
        isMouseDown = false;
        isDraggingItem = null;
    });
}
