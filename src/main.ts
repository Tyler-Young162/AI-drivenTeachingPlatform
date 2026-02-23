import { initGeofencePlayground } from './projects/geofence';
import { initPathPlanningPlayground } from './projects/pathplanning';
import { initPayloadPlayground } from './projects/payload';
import { initVertiportPlayground } from './projects/vertiport';
import { initEconomicsPlayground } from './projects/economics';
import { store } from './store';
import { renderAdminDashboard, renderUserDashboard, attachDashboardEvents } from './dashboard';

// Project Data Model
interface Project {
  id: string;
  title: string;
  description: string;
  iconSvg: string;
  context: string;
  aiChallenge: string;
  iframeUrl?: string;
}

const projects: Project[] = [
  {
    id: 'geofence',
    title: '空域管理与合规',
    description: '理解低空空域划分，实操多边形禁飞区绘制与动态电子围栏碰撞检测。',
    iconSvg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    context: '在低空经济中，无人机绝不能"乱飞"。"电子围栏"是保障低空安全的数字基础设施。本沙盒演示了无人机如何识别并规避禁飞区。',
    aiChallenge: '请使用 ChatGPT 询问：在我国真实的《无人驾驶航空器飞行管理暂行条例》中，微型无人机在适飞空域的真高限制是多少？如果要在城市内设立临时禁飞区，一般走哪些审批流程？'
  },
  {
    id: 'pathplanning',
    title: '三维航线规划与避障',
    description: '深入复杂城市低空，学习基础寻路算法（如A*）并理解无人机安全路径选择的逻辑。',
    iconSvg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>',
    context: '在林立的高楼中送外卖，无人机如何找到既快又安全的路线？算法是核心动力。',
    aiChallenge: '由于城市高楼风切变效应，路径不仅要最短，还要避开强风区。请向 AI 提问：A* 算法如何修改其启发函数 (Heuristic Function) 来将"风流场风险"纳入寻路成本评估中？'
  },
  {
    id: 'payload',
    title: '物理续航与能耗模型',
    description: '交互式验证多旋翼/固定翼能量消耗，理解载重、风阻与最大作业半径的非线性关系。',
    iconSvg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
    context: '无人机是带电飞行的消耗品，载荷每增加一克，续航就少一秒。理解能量平衡法则。',
    aiChallenge: '目前的电池能量密度遭遇了物理瓶颈。询问大语言模型：以目前主流的固态电池研发进度，如果能量密度提升到 500Wh/kg，对低空物流行业的经济模型会产生什么量变到质变的影响？'
  },
  {
    id: 'vertiport',
    title: '城市级起降场选址演算',
    description: '借助空间聚类算法，模拟在随机产生的订单需求图中自动划分网格与设置最优充电站。',
    iconSvg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
    context: '低空经济不仅是天上的航空器，更是地面的基础设施网络。把充电台建在哪里才能实现全城覆盖且成本最低？',
    aiChallenge: '请使用 Claude/ChatGPT 协助你实现一段 Python 代码逻辑：利用 K-Means 算法对二维平面上的 100个散点（代表外卖订单）进行聚类，找出 3 个最佳的基站中心点坐标。'
  },
  {
    id: 'economics',
    title: '物流运营经济沙盘',
    description: '收支平衡模拟器，调整造价、电费、单量等参数，实时演算盈亏平衡点（ROI）。',
    iconSvg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    context: '技术上可行不代表商业上可持续。我们必须算得懂无人机送外卖的"经济账"，找到盈利的拐点。',
    aiChallenge: '给定条件：单架无人机成本5万元，折旧期3年，每天飞20单，单均收入5元，每次起降电费和运维成本1.5元。请向 AI 发问：计算出投资回报期（月）是多少？如果单均收入降至3元，需要每天飞多少单才能保证在2年内回本？'
  },
  {
    id: 'algorithm',
    title: '无人机算法对比系统',
    description: '独立外部部署服务，基于启发式算法与贪心算法的动态避障性能对齐比较平台。',
    iconSvg: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    context: '不同寻找路径的 AI 算法模型面对复杂三维城市环境时，时间和空间复杂度的消耗如何抉择？我们必须对其进行 Benchmark 和压力测试。',
    aiChallenge: '（外部挂载页面：默认使用全局的 Default AI Prompt 进行下发约束）',
    iframeUrl: 'https://uav-algorithm-comparison.vercel.app/'
  }
];

// DOM Elements
const loginContainer = document.getElementById('login-container')!;
const appContainer = document.getElementById('app-container')!;
const mainNav = document.getElementById('main-nav')!;
const navLinks = document.querySelectorAll('.nav-links a[data-route]');
const navLogout = document.getElementById('nav-logout')!;
const btnLoginStudent = document.getElementById('btn-login-student')!;
const btnLoginTeacher = document.getElementById('btn-login-teacher')!;

// Initial Auth Check
store.injectMockSubmissionsIfEmpty();

function checkAuth() {
  const user = store.getCurrentUser();
  if (user) {
    // Logged in
    loginContainer.style.display = 'none';
    appContainer.style.display = 'block';
    mainNav.style.display = 'flex';
    navigate('home');
  } else {
    // Not logged in
    loginContainer.style.display = 'flex';
    appContainer.style.display = 'none';
    mainNav.style.display = 'none';
  }
}

// Login Events
btnLoginStudent.addEventListener('click', () => {
  store.login('user', '创作者访客：李雷');
  checkAuth();
});

btnLoginTeacher.addEventListener('click', () => {
  store.login('admin', '平台超管：张工');
  checkAuth();
});

navLogout.addEventListener('click', (e) => {
  e.preventDefault();
  store.logout();
  checkAuth();
});

// Setup Navigation
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const route = link.getAttribute('data-route');
    if (route) {
      navigate(route);
    }
  });
});

function navigate(route: string, projectId: string | null = null) {
  // Update nav UI
  navLinks.forEach(link => {
    if (link.getAttribute('data-route') === route) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Render Content
  if (appContainer) {
    if (route === 'dashboard') {
      const user = store.getCurrentUser();
      if (user?.role === 'admin') {
        appContainer.innerHTML = renderAdminDashboard();
      } else {
        appContainer.innerHTML = renderUserDashboard();
      }
      attachDashboardEvents();
    } else if (route === 'home') {
      appContainer.innerHTML = renderHome();
      attachHomeEvents();
    } else if (route === 'project' && projectId) {
      const p = projects.find(x => x.id === projectId);
      // Filter visible ones...
      const config = store.getProjectConfig(projectId);
      if (p && config?.isVisible) {
        appContainer.innerHTML = renderProjectDetail(p, config.customPrompt);
        attachProjectEvents(p.id);
      }
    } else {
      appContainer.innerHTML = renderHome();
      attachHomeEvents();
    }
  }
}

// Render Functions
function renderHome() {
  const cardsHtml = projects.map(p => {
    const stats = store.getProjectStats(p.id);
    const revCount = stats.reviews.length;
    let avg = 0;
    if (revCount > 0) {
      avg = stats.reviews.reduce((sum, r) => sum + r.rating, 0) / revCount;
    }
    const viewStr = stats.views > 10000 ? (stats.views / 10000).toFixed(1) + 'w' : stats.views.toString();

    return `
    <div class="glass-card" data-project="${p.id}" style="position:relative; display:flex; flex-direction:column;">
      <div class="card-icon">${p.iconSvg}</div>
      <h3 style="margin-bottom:8px;">${p.title}</h3>
      <p style="flex-grow:1;">${p.description}</p>
      
      <div style="margin-top:16px; display:flex; justify-content:space-between; align-items:center; font-size:12px; color:var(--text-muted); border-top:1px solid rgba(255,255,255,0.05); padding-top:12px;">
         <div style="display:flex; align-items:center; gap:4px; color:#f59e0b;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <span style="font-weight:bold;">${revCount > 0 ? avg.toFixed(1) : '无评'}</span>
            <span style="color:var(--text-muted); margin-left:2px;">(${revCount}条)</span>
         </div>
         <div style="display:flex; align-items:center; gap:6px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            ${viewStr}
         </div>
      </div>
    </div>
  `}).join('');

  return `
    <section class="hero">
      <h1>AI-driven教学平台</h1>
      <p>如同挑选 App 一般，找到你最感兴趣的虚拟交互沙盘。在这里探索算法碰撞、物理推演与商业博弈，在沉浸实操中获取行业真知灼见。</p>
    </section>
    <div class="projects-grid" style="margin-bottom:60px;">
      ${cardsHtml}
    </div>
  `;
}

function renderProjectDetail(project: Project, customAiPrompt?: string) {
  const challengeText = customAiPrompt || project.aiChallenge;
  const stats = store.getProjectStats(project.id);
  const revCount = stats.reviews.length;
  let avg = 0;
  if (revCount > 0) {
    avg = stats.reviews.reduce((sum, r) => sum + r.rating, 0) / revCount;
  }

  const reviewsHtml = stats.reviews.map(r => `
      <div style="background:rgba(255,255,255,0.02); padding:16px; border-radius:12px; border:1px solid rgba(255,255,255,0.05); margin-bottom:12px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:6px; align-items:center;">
             <div style="font-weight:600; font-size:13px; color:#cbd5e1; display:flex; align-items:center; gap:8px;">
                <div style="width:24px; height:24px; border-radius:50%; background:var(--accent-blue); display:flex; align-items:center; justify-content:center; font-size:12px; color:white;">${r.userName.charAt(0)}</div>
                ${r.userName}
             </div>
             <div style="color:#f59e0b; font-size:12px; display:flex;">
                ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}
             </div>
          </div>
          <div style="font-size:13px; color:var(--text-muted); line-height:1.5;">${r.comment}</div>
          <div style="font-size:11px; color:rgba(255,255,255,0.2); margin-top:8px; text-align:right;">${new Date(r.timestamp).toLocaleDateString()}</div>
      </div>
  `).join('');

  return `
    <div class="project-detail-header" style="display:flex; justify-content:space-between; align-items:flex-end;">
      <div>
        <a href="#" class="back-btn" data-action="back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          返回大门
        </a>
        <div style="display:flex; align-items:center; gap:16px;">
            <h2>${project.title}</h2>
            <div style="background:rgba(245,158,11,0.1); border:1px solid rgba(245,158,11,0.3); padding:4px 12px; border-radius:12px; color:#f59e0b; font-size:14px; font-weight:bold; display:flex; align-items:center; gap:6px;">
                ⭐️ ${revCount > 0 ? avg.toFixed(1) : 'NEW'}
            </div>
            <div style="color:var(--text-muted); font-size:13px; display:flex; align-items:center; gap:4px;">
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
               ${stats.views.toLocaleString()} 次加载体验
            </div>
        </div>
        <p style="color: var(--text-muted); margin-top:8px;">${project.description}</p>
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
      <!-- 独立演示程序与按需加载 iframe 沙盒区 -->
      <div class="playground-area" id="playground-${project.id}" style="${project.iframeUrl ? 'padding: 0; overflow: hidden;' : ''}">
        ${project.iframeUrl
      ? `<iframe src="${project.iframeUrl}" style="width:100%; height:100%; border:none; border-radius:12px; display:block;"></iframe>`
      : `<div style="display:flex; height:100%; align-items:center; justify-content:center; color: var(--text-muted);">
               <span>[ 本地演示系统 ${project.id} 载入中... ]</span>
             </div>`
    }
      </div>

      <!-- 侧边栏：知识与挑战及评价墙 -->
      <div class="side-panel" style="display:flex; flex-direction:column; gap:20px; max-height:100%; overflow-y:auto; padding-right:8px;">
        <div class="glass-panel">
          <h4>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            知识情景
          </h4>
          <p>${project.context}</p>
        </div>

        <div class="glass-panel ai-challenge">
          <h4>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73A2 2 0 1 1 12 2z"/></svg>
            AI 协同挑战
          </h4>
          <p>${challengeText}</p>
        </div>

        <!-- 评价瀑布流 -->
        <div class="glass-panel" style="flex-grow:1; display:flex; flex-direction:column;">
           <h4 style="border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:12px; margin-bottom:16px; color:#cbd5e1;">社区学员评价 (${revCount})</h4>
           <div style="flex-grow:1;">
               ${reviewsHtml || '<div style="color:var(--text-muted); font-size:13px; text-align:center; padding:20px;">暂无评价，快来抢沙发！</div>'}
           </div>
        </div>
      </div>
    </div>
  `;
}

// Event Attachments
function attachHomeEvents() {
  const cards = document.querySelectorAll('.glass-card');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      const pid = card.getAttribute('data-project');
      if (pid) {
        store.incrementViews(pid);
        navigate('project', pid);
      }
    });
  });
}

function attachProjectEvents(projectId: string) {
  const backBtn = document.querySelector('.back-btn');
  if (backBtn) {
    backBtn.addEventListener('click', (e) => {
      e.preventDefault();
      navigate('home');
    });
  }

  // --- Review Form Logic ---
  const btnShowRev = document.getElementById('btn-show-review');
  const btnCancelRev = document.getElementById('btn-cancel-review');
  const btnSubmitRev = document.getElementById('btn-submit-review');
  const formBox = document.getElementById('review-form-container');
  const starsContainer = document.getElementById('star-picker');
  const starHint = document.getElementById('star-hint');
  const revText = document.getElementById('review-text') as HTMLTextAreaElement;

  let currentStars = 0;

  if (btnShowRev && formBox) {
    btnShowRev.addEventListener('click', () => {
      formBox.style.display = 'block';
      btnShowRev.style.display = 'none';
    });

    btnCancelRev?.addEventListener('click', () => {
      formBox.style.display = 'none';
      btnShowRev.style.display = 'flex';
    });

    if (starsContainer) {
      const stars = starsContainer.querySelectorAll('span');
      stars.forEach(s => {
        s.addEventListener('click', () => {
          currentStars = parseInt(s.getAttribute('data-val') || '0');
          stars.forEach(inner => {
            const v = parseInt(inner.getAttribute('data-val') || '0');
            inner.style.color = v <= currentStars ? '#f59e0b' : '#475569';
          });
          if (starHint) starHint.innerText = currentStars + ' 星';
        });
      });
    }

    btnSubmitRev?.addEventListener('click', () => {
      if (!store.getCurrentUser()) {
        alert('您必须登录后才能评价 (哪怕是系统内置Mock账号)');
        return;
      }
      if (currentStars === 0) {
        alert('请先选择得分星级。');
        return;
      }
      if (!revText.value.trim()) {
        alert('请写点什么短评吧！');
        return;
      }

      store.addReview(projectId, currentStars, revText.value.trim());
      // Refresh the page
      navigate('project', projectId);
    });
  }

  // Initialize specific playground based on project ID
  const containerId = `playground-${projectId}`;
  if (projectId === 'geofence') {
    initGeofencePlayground(containerId);
  } else if (projectId === 'pathplanning') {
    initPathPlanningPlayground(containerId);
  } else if (projectId === 'payload') {
    initPayloadPlayground(containerId);
  } else if (projectId === 'vertiport') {
    initVertiportPlayground(containerId);
  } else if (projectId === 'economics') {
    initEconomicsPlayground(containerId);
  }

  console.log('Project loaded:', projectId);
}

// Initialize
navigate('home');
