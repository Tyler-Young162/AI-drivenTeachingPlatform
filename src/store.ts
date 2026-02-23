// src/store.ts
// 使用 LocalStorage 模拟后端数据库，提供基础 Auth 与数据存取能力

export type Role = 'user' | 'admin' | null;

export interface User {
    id: string;
    role: Role;
    name: string;
    avatar?: string;
}

export interface Submission {
    id: string;
    userId: string;
    userName: string;
    projectId: string;
    projectTitle: string;
    promptText: string;
    reportContent: string;
    timestamp: number;
    status: 'pending' | 'approved' | 'rejected';
    score?: number;
    feedback?: string;
}

export interface ProjectConfig {
    id: string;
    isVisible: boolean;
    customPrompt: string;
}

export interface Review {
    id: string;
    projectId: string;
    userId: string;
    userName: string;
    rating: number; // 1-5 stars
    comment: string;
    timestamp: number;
}

export interface ProjectStats {
    views: number;
    reviews: Review[];
}

// 默认的内置AI挑战说明
const defaultPrompts: Record<string, string> = {
    'geofence': '设计一段 AI Prompt，请求 ChatGPT 给出：在已知经纬度顶点集合的前提下，判断当前无人机坐标是否在禁飞区多边形内部的伪代码（推荐使用射线法）',
    'pathplanning': '将上述网格地图截图发送给 Claude，并附带起点、终点坐标，请 AI 大模型指出一条它认为无碰撞的安全最短路径，并说明它采用的是类似于 DFS、BFS 还是 A* 的启发式思路。',
    'payload': '请描述一组极端的飞行参数（如高载荷+强风速），尝试使用 ChatGPT 或 Claude 根据所列能量公式帮你重构续航计算逻辑，并判断这些参数下无人机能否完成单趟 5km 的配送任务？',
    'vertiport': '获取生成的随机点坐标系（或截图），请 AI 以数据专聘分析师的身份给出选址优化建议：除了单纯看空间距离计算聚类中心外，现实中建设微型充电站还要额外考虑哪些安全与合规的限制因素？',
    'economics': '利用经济模型 Demo，假设市面竞争加剧必须打价格战（单均收入砍半），请你和 AI 一起头脑风暴，推演出该如何在保证生命周期内能回本的前提下，去压低单件电费成本提高翻台率的全新商业算账模式。',
    'algorithm': '这是个外部独立部署的性能评估沙盒。请观察不同路径规划算法（如A*对比贪心）在遭遇动态高密度障碍物时的寻路表现，向 AI 询问在实际低空算力受限时，如何做算法效能与安全性的 Trade-off？'
};

class DataStore {
    private storageKeyStr = 'uav_portal_db_v4'; // Update key to v4 to wipe incompatible old format

    private db: {
        currentUser: User | null;
        submissions: Submission[];
        configs: Record<string, ProjectConfig>;
        stats: Record<string, ProjectStats>;
    } = {
            currentUser: null,
            submissions: [],
            configs: {},
            stats: {}
        };

    constructor() {
        this.load();
    }

    private load() {
        const data = localStorage.getItem(this.storageKeyStr);
        if (data) {
            try {
                this.db = JSON.parse(data);
            } catch (e) {
                console.error("Failed to parse local DB");
            }
        }

        // Ensure default configs and stats exist
        const projectIds = ['geofence', 'pathplanning', 'payload', 'vertiport', 'economics', 'algorithm'];
        let hasInjectedMock = false;

        projectIds.forEach(id => {
            if (!this.db.configs[id]) {
                this.db.configs[id] = { id, isVisible: true, customPrompt: defaultPrompts[id] };
            }
            if (!this.db.stats[id]) {
                this.db.stats[id] = { views: Math.floor(Math.random() * 50000) + 10000, reviews: [] };
                hasInjectedMock = true; // Needs mock reviews at very first init
            }
        });

        if (hasInjectedMock) {
            this.injectMockReviews();
        }

        this.save();
    }

    private save() {
        localStorage.setItem(this.storageKeyStr, JSON.stringify(this.db));
    }

    // --- Auth API ---
    public login(role: Role, name: string) {
        this.db.currentUser = {
            id: role === 'admin' ? 'a1' : 'u1',
            role,
            name
        };
        this.save();
    }

    public logout() {
        this.db.currentUser = null;
        this.save();
    }

    public getCurrentUser(): User | null {
        return this.db.currentUser;
    }

    // --- Submissions API ---
    public getSubmissions(userId?: string): Submission[] {
        if (userId) {
            return this.db.submissions.filter(s => s.userId === userId);
        }
        return this.db.submissions;
    }

    public addSubmission(sub: Omit<Submission, 'id' | 'timestamp' | 'status'>) {
        const newSub: Submission = {
            ...sub,
            id: 'sub_' + Date.now() + Math.floor(Math.random() * 1000),
            timestamp: Date.now(),
            status: 'pending'
        };
        this.db.submissions.unshift(newSub); // prepend to top
        this.save();
    }

    public reviewSubmission(id: string, status: 'approved' | 'rejected', score: number, feedback: string) {
        const sub = this.db.submissions.find(s => s.id === id);
        if (sub) {
            sub.status = status;
            sub.score = score;
            sub.feedback = feedback;
            this.save();
        }
    }

    // --- Project Configs API ---
    public getProjectConfig(projectId: string): ProjectConfig {
        return this.db.configs[projectId];
    }

    public getAllConfigs(): ProjectConfig[] {
        return Object.values(this.db.configs);
    }

    public updateConfig(projectId: string, isVisible: boolean, customPrompt: string) {
        if (this.db.configs[projectId]) {
            this.db.configs[projectId].isVisible = isVisible;
            this.db.configs[projectId].customPrompt = customPrompt;
            this.save();
        }
    }

    // --- Stats & Reviews API ---
    public getProjectStats(projectId: string): ProjectStats {
        return this.db.stats[projectId] || { views: 0, reviews: [] };
    }

    public incrementViews(projectId: string) {
        if (this.db.stats[projectId]) {
            this.db.stats[projectId].views += 1;
            this.save();
        }
    }

    public addReview(projectId: string, rating: number, comment: string) {
        if (!this.db.currentUser) return;
        if (this.db.stats[projectId]) {
            this.db.stats[projectId].reviews.unshift({
                id: 'rev_' + Date.now(),
                projectId,
                userId: this.db.currentUser.id,
                userName: this.db.currentUser.name,
                rating,
                comment,
                timestamp: Date.now()
            });
            this.save();
        }
    }

    private injectMockReviews() {
        const mockReviews = [
            { text: "界面非常生动直观，彻底搞懂了能耗算法的非线性部分！", rate: 5 },
            { text: "这个沙盒真的很赞，就是参数可以再开放一点自由度。", rate: 4 },
            { text: "物流经济测算那边一拉到底就亏死了，真是血淋淋的商业现实哈哈哈", rate: 5 },
            { text: "图表发光效果很棒，学到了不少。", rate: 5 },
            { text: "一般般吧，没想象中那么难。", rate: 3 },
            { text: "希望后续更新加入更多的地形地貌支持。", rate: 4 },
            { text: "作为教具绝对是一流水平了。", rate: 5 }
        ];

        ['geofence', 'pathplanning', 'payload', 'vertiport', 'economics'].forEach(pid => {
            // 随机塞入 2-5 条评论
            const count = Math.floor(Math.random() * 3) + 2;
            for (let i = 0; i < count; i++) {
                const rndMsg = mockReviews[Math.floor(Math.random() * mockReviews.length)];
                const isT = Math.random() > 0.5;
                this.db.stats[pid].reviews.push({
                    id: 'mock_rev_' + pid + i,
                    projectId: pid,
                    userId: isT ? 'mock_a' : 'mock_u',
                    userName: isT ? '平台管理员' : '内测创作者',
                    rating: rndMsg.rate,
                    comment: rndMsg.text,
                    timestamp: Date.now() - Math.floor(Math.random() * 1000000000)
                });
            }
        });
    }

    // 生成一些模拟数据辅助展示
    public injectMockSubmissionsIfEmpty() {
        if (this.db.submissions.length === 0) {
            this.addSubmission({
                userId: 'u1',
                userName: '小李不敲代码',
                projectId: 'geofence',
                projectTitle: '项目一：空域管理与电子围栏',
                promptText: '请帮我写一段判断坐标是否在多边形内的代码...',
                reportContent: '通过此次试验我对射线判断点到多边形碰撞检测的核心机制有了很直观的理解，我使用了 ChatGPT 获取了算法骨架。'
            });
            // 模拟教师已批阅
            this.reviewSubmission(this.db.submissions[0].id, 'approved', 92, '做得很棒，算法封装得非常优雅。');

            this.addSubmission({
                userId: 'u1',
                userName: '小李不敲代码',
                projectId: 'economics',
                projectTitle: '项目五：低空物流运营经济测算模型',
                promptText: 'AI请帮我分析如果是强行内卷亏本运送，我怎么修改投资标的？',
                reportContent: '我截图发给了大模型，经过数据重算，我觉得如果强行把配送单价砍半但没法扩大规模的情况下，必亏无疑！'
            });
        }
    }
}

export const store = new DataStore();
