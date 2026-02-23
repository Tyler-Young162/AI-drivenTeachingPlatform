import { store } from './store';

export function renderUserDashboard() {
    const user = store.getCurrentUser();
    const history = store.getSubmissions(user?.id);

    // Calculate simple stats
    const total = history.length;
    const passed = history.filter(h => h.status === 'approved').length;
    let avgScore = 0;
    if (passed > 0) {
        avgScore = Math.round(history.filter(h => h.status === 'approved').reduce((acc, curr) => acc + (curr.score || 0), 0) / passed);
    }

    const historyCards = history.map(h => {
        let statusTag = '';
        if (h.status === 'pending') statusTag = '<span style="background:rgba(245, 158, 11, 0.2); color:#f59e0b; padding:2px 8px; border-radius:12px; font-size:12px;">审核中</span>';
        if (h.status === 'approved') statusTag = `<span style="background:rgba(16, 185, 129, 0.2); color:#10b981; padding:2px 8px; border-radius:12px; font-size:12px;">已收录 · ${h.score}分</span>`;
        if (h.status === 'rejected') statusTag = '<span style="background:rgba(239, 68, 68, 0.2); color:#ef4444; padding:2px 8px; border-radius:12px; font-size:12px;">未收录</span>';

        return `
        <div style="background:rgba(255,255,255,0.02); border:1px solid var(--glass-border); padding:16px; border-radius:8px; margin-bottom:12px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                <strong style="color:var(--text-main);">${h.projectTitle}</strong>
                ${statusTag}
            </div>
            <p style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">提交于: ${new Date(h.timestamp).toLocaleString()}</p>
            ${h.feedback ? `<div style="background:rgba(0,0,0,0.3); padding:8px; border-radius:4px; font-size:13px; color:#94a3b8; border-left:2px solid #3b82f6;">管理员反馈: ${h.feedback}</div>` : ''}
        </div>
        `;
    }).join('') || '<div style="color:var(--text-muted); text-align:center; padding:40px;">暂无提交记录，赶紧去沙盒实操吧！</div>';

    return `
    <div style="max-width: 1000px; margin: 0 auto; color: var(--text-main);">
        <h2 style="font-size:28px; margin-bottom:24px; display:flex; align-items:center; gap:12px;">
            <span>👋 欢迎回来，${user?.name} (创作者)</span>
        </h2>
        
        <div style="display:grid; grid-template-columns: 1fr 2fr; gap:24px;">
            <!-- Data Profile -->
            <div style="background:rgba(30, 41, 59, 0.5); border:1px solid var(--glass-border); border-radius:16px; padding:24px;">
                <h3 style="margin-bottom:20px; color:#cbd5e1;">创作者数据</h3>
                <div style="display:flex; flex-direction:column; gap:16px;">
                    <div style="display:flex; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:8px;">
                        <span style="color:var(--text-muted);">提交项目总数</span>
                        <span style="font-size:20px; font-weight:bold;">${total}</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:8px;">
                        <span style="color:var(--text-muted);">被收录进库</span>
                        <span style="font-size:20px; font-weight:bold; color:#10b981;">${passed}</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:8px;">
                        <span style="color:var(--text-muted);">平均AI协作分</span>
                        <span style="font-size:20px; font-weight:bold; color:var(--accent-blue);">${avgScore || '--'}</span>
                    </div>
                </div>
            </div>

            <!-- Hub -->
            <div style="background:rgba(30, 41, 59, 0.5); border:1px solid var(--glass-border); border-radius:16px; padding:24px; display:flex; flex-direction:column;">
                 <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                    <h3 style="color:#cbd5e1;">沙盒项目分支提报 (Project Forks)</h3>
                    <button id="btn-show-upload" style="background:var(--accent-blue); color:white; border:none; padding:8px 16px; border-radius:8px; cursor:pointer;">新建分支</button>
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
                            <option value="algorithm">项目六：无人机算法对比系统</option>
                        </select>
                    </div>
                    <div style="margin-bottom:12px;">
                        <label style="display:block; margin-bottom:6px; font-size:13px; color:var(--text-muted);">使用的大模型 Prompt 及改良思路</label>
                        <textarea id="up-prompt" rows="3" placeholder="例如：改进了碰撞检测循环性能..." style="width:100%; padding:10px; background:#0f111a; border:1px solid var(--glass-border); color:white; border-radius:6px; outline:none; resize:vertical;"></textarea>
                    </div>
                    <div style="margin-bottom:16px;">
                        <label style="display:block; margin-bottom:6px; font-size:13px; color:var(--text-muted);">代码/模型链接验证</label>
                        <textarea id="up-report" rows="4" placeholder="附带上您的 Fork 或可运行结果 URL..." style="width:100%; padding:10px; background:#0f111a; border:1px solid var(--glass-border); color:white; border-radius:6px; outline:none; resize:vertical;"></textarea>
                    </div>
                    <div style="display:flex; justify-content:flex-end; gap:12px;">
                        <button id="btn-cancel-up" style="background:transparent; color:#94a3b8; border:1px solid #475569; padding:8px 20px; border-radius:6px; cursor:pointer;">取消</button>
                        <button id="btn-submit-up" style="background:#10b981; color:white; border:none; padding:8px 20px; border-radius:6px; cursor:pointer;">提交通关</button>
                    </div>
                 </div>

                 <div style="flex-grow:1; max-height:400px; overflow-y:auto; padding-right:10px;">
                    ${historyCards}
                 </div>
            </div>
        </div>
    </div>
    `;
}

export function renderAdminDashboard() {
    const subs = store.getSubmissions();
    const configs = store.getAllConfigs();

    const pending = subs.filter(s => s.status === 'pending');
    const sorted = [...pending, ...subs.filter(s => s.status !== 'pending')];

    const queueHtml = sorted.map(s => {
        let actHtml = '';
        if (s.status === 'pending') {
            actHtml = `
            <div style="display:flex; gap:8px; margin-top:12px;" class="review-actions" data-id="${s.id}">
                <input type="number" class="score-input" placeholder="打分评级(0-100)" style="width:120px; padding:6px; background:#0f111a; border:1px solid var(--glass-border); color:white; border-radius:4px;">
                <input type="text" class="feedback-input" placeholder="管理员回信/点评..." style="flex:1; padding:6px; background:#0f111a; border:1px solid var(--glass-border); color:white; border-radius:4px;">
                <button class="btn-pass" style="background:rgba(16,185,129,0.2); color:#10b981; border:1px solid rgba(16,185,129,0.4); padding:6px 12px; border-radius:4px; cursor:pointer;">收录入库</button>
                <button class="btn-reject" style="background:rgba(239,68,68,0.2); color:#ef4444; border:1px solid rgba(239,68,68,0.4); padding:6px 12px; border-radius:4px; cursor:pointer;">打回</button>
            </div>
            `;
        } else {
            actHtml = `<div style="margin-top:12px; font-size:12px; color:var(--text-muted);">状态: ${s.status === 'approved' ? '已收录 (' + s.score + '分)' : '未通过'}. 管理员反馈: ${s.feedback}</div>`;
        }

        return `
        <div style="background:rgba(255,255,255,0.02); border:1px solid var(--glass-border); padding:16px; border-radius:8px; margin-bottom:12px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                <strong style="color:var(--text-main);">${s.projectTitle} (创作者: ${s.userName})</strong>
                <span style="font-size:12px; color:var(--text-muted);">${new Date(s.timestamp).toLocaleString()}</span>
            </div>
            <div style="font-size:13px; color:#cbd5e1; margin-bottom:8px;">
                <div style="margin-bottom:4px;"><span style="color:var(--text-muted);">改良思路:</span> ${s.promptText}</div>
                <div><span style="color:var(--text-muted);">链接验证:</span> ${s.reportContent}</div>
            </div>
            ${actHtml}
        </div>
        `;
    }).join('') || '<div style="color:var(--text-muted); text-align:center;">目前没有创作者提交。</div>';

    const editorHtml = configs.map(c => `
      <div style="margin-bottom:16px; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:16px;" class="config-item" data-id="${c.id}">
         <div style="display:flex; justify-content:space-between; margin-bottom:8px; align-items:center;">
            <strong style="color:var(--accent-blue);">沙盒: ${c.id}</strong>
            <label style="display:flex; align-items:center; gap:8px; font-size:13px; cursor:pointer;">
               对社区可见
               <input type="checkbox" class="vis-check" ${c.isVisible ? 'checked' : ''}>
            </label>
         </div>
         <textarea class="prompt-text" rows="3" style="width:100%; padding:10px; background:#0f111a; border:1px solid var(--glass-border); color:var(--text-main); border-radius:6px; resize:vertical;">${c.customPrompt}</textarea>
         <div style="text-align:right; margin-top:8px;">
            <button class="btn-save-cfg" style="background:#3b82f6; color:white; border:none; padding:4px 12px; border-radius:4px; cursor:pointer; font-size:12px;">保存项目配置</button>
         </div>
      </div>
    `).join('');

    return `
    <div style="max-width: 1200px; margin: 0 auto; color: var(--text-main);">
        <h2 style="font-size:28px; margin-bottom:24px; display:flex; align-items:center; gap:12px;">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            <span>系统控制台 (Admin)</span>
        </h2>

        <div style="display:grid; grid-template-columns: 2fr 1fr; gap:24px;">
            <!-- Review Queue -->
            <div style="background:rgba(30, 41, 59, 0.5); border:1px solid var(--glass-border); border-radius:16px; padding:24px;">
                <h3 style="margin-bottom:20px; color:#cbd5e1; display:flex; justify-content:space-between;">
                   <span>全局创作者 Pull Request (Queue)</span>
                   <span style="background:#ef4444; color:white; padding:2px 8px; border-radius:12px; font-size:12px;">待处理: ${pending.length}</span>
                </h3>
                <div style="max-height:600px; overflow-y:auto; padding-right:10px;">
                    ${queueHtml}
                </div>
            </div>

            <!-- Content Editor -->
            <div style="background:rgba(30, 41, 59, 0.5); border:1px solid var(--glass-border); border-radius:16px; padding:24px; height:fit-content;">
                <h3 style="margin-bottom:20px; color:#cbd5e1;">沙盒项目面板控制权</h3>
                <p style="font-size:12px; color:var(--text-muted); margin-bottom:16px; line-height:1.5;">勾选沙盒开关可一键封禁或下架大厅项目。修改提示词可动态更改用户侧沙盒边栏展现的任务文档。</p>
                <div style="max-height:500px; overflow-y:auto;">
                    ${editorHtml}
                </div>
            </div>
        </div>
    </div>
    `;
}

export function attachDashboardEvents() {
    // Student Form
    const btnShowUpload = document.getElementById('btn-show-upload');
    const formPanel = document.getElementById('upload-form');
    if (btnShowUpload && formPanel) {
        btnShowUpload.addEventListener('click', () => {
            formPanel.style.display = 'block';
            btnShowUpload.style.display = 'none';
        });

        document.getElementById('btn-cancel-up')?.addEventListener('click', () => {
            formPanel.style.display = 'none';
            btnShowUpload.style.display = 'block';
        });

        document.getElementById('btn-submit-up')?.addEventListener('click', () => {
            const upProject = document.getElementById('up-project') as HTMLSelectElement;
            const title = upProject.options[upProject.selectedIndex].text;
            const pt = (document.getElementById('up-prompt') as HTMLTextAreaElement).value;
            const rp = (document.getElementById('up-report') as HTMLTextAreaElement).value;

            if (!pt || !rp) { alert('内容不得为空！'); return; }

            store.addSubmission({
                userId: store.getCurrentUser()!.id,
                userName: store.getCurrentUser()!.name,
                projectId: upProject.value,
                projectTitle: title,
                promptText: pt,
                reportContent: rp
            });
            // Re-render
            const navDashboard = document.getElementById('nav-dashboard');
            navDashboard?.click();
        });
    }

    // Teacher Review Actions
    document.querySelectorAll('.review-actions').forEach(row => {
        const id = row.getAttribute('data-id');
        const btnPass = row.querySelector('.btn-pass');
        const btnReject = row.querySelector('.btn-reject');
        const inputScore = row.querySelector('.score-input') as HTMLInputElement;
        const inputFeed = row.querySelector('.feedback-input') as HTMLInputElement;

        btnPass?.addEventListener('click', () => {
            if (!inputScore.value) { alert('通过前必须输入分数打分！'); return; }
            store.reviewSubmission(id!, 'approved', parseInt(inputScore.value), inputFeed.value || '通过评价');
            document.getElementById('nav-dashboard')?.click();
        });

        btnReject?.addEventListener('click', () => {
            store.reviewSubmission(id!, 'rejected', 0, inputFeed.value || '不符合预期，被打回重做了');
            document.getElementById('nav-dashboard')?.click();
        });
    });

    // Teacher Config Actions
    document.querySelectorAll('.config-item').forEach(item => {
        const btnSave = item.querySelector('.btn-save-cfg');
        const id = item.getAttribute('data-id')!;

        btnSave?.addEventListener('click', () => {
            const isVis = (item.querySelector('.vis-check') as HTMLInputElement).checked;
            const txt = (item.querySelector('.prompt-text') as HTMLTextAreaElement).value;
            store.updateConfig(id, isVis, txt);

            const originTxt = btnSave.innerHTML;
            btnSave.innerHTML = '已保存 ✓';
            setTimeout(() => { btnSave.innerHTML = originTxt; }, 2000);
        });
    });
}
