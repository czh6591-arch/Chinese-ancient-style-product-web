/**
 * 水墨入场特效模块
 * 使用 Canvas 绘制水墨扩散效果
 */
export class InkSplashIntro {
    constructor(canvasId, onComplete) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.onComplete = onComplete;
        this.drops = [];
        this.isPlaying = false;
        this.animationId = null;
        
        this.init();
    }
    
    init() {
        // 设置画布尺寸
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // 创建多个墨滴
        this.createInitialDrops();
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createInitialDrops() {
        // 创建多个墨滴，从中心和四周扩散
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        // 中心大墨滴
        this.drops.push({
            x: centerX,
            y: centerY,
            radius: 0,
            maxRadius: Math.max(this.canvas.width, this.canvas.height),
            opacity: 0.9,
            growthSpeed: 8,
            color: '#1a1a1a'
        });
        
        // 随机添加一些小墨滴
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 / 8) * i;
            const distance = Math.min(this.canvas.width, this.canvas.height) * 0.3;
            this.drops.push({
                x: centerX + Math.cos(angle) * distance,
                y: centerY + Math.sin(angle) * distance,
                radius: 0,
                maxRadius: Math.max(this.canvas.width, this.canvas.height) * 0.8,
                opacity: 0.7,
                growthSpeed: 6 + Math.random() * 2,
                color: '#2d2d2d'
            });
        }
    }
    
    start() {
        this.isPlaying = true;
        this.animate();
    }
    
    animate() {
        if (!this.isPlaying) return;
        
        // 清除画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        let allDropsComplete = true;
        
        // 更新并绘制每个墨滴
        this.drops.forEach(drop => {
            if (drop.radius < drop.maxRadius) {
                drop.radius += drop.growthSpeed;
                drop.opacity = Math.max(0, drop.opacity - 0.005);
                allDropsComplete = false;
            }
            
            // 绘制水墨效果
            this.drawInkDrop(drop);
        });
        
        if (allDropsComplete) {
            this.complete();
        } else {
            this.animationId = requestAnimationFrame(() => this.animate());
        }
    }
    
    drawInkDrop(drop) {
        // 创建径向渐变，模拟水墨扩散效果
        const gradient = this.ctx.createRadialGradient(
            drop.x, drop.y, 0,
            drop.x, drop.y, drop.radius
        );
        
        gradient.addColorStop(0, `rgba(26, 26, 26, ${drop.opacity})`);
        gradient.addColorStop(0.3, `rgba(45, 45, 45, ${drop.opacity * 0.8})`);
        gradient.addColorStop(0.7, `rgba(74, 74, 74, ${drop.opacity * 0.5})`);
        gradient.addColorStop(1, `rgba(122, 122, 122, 0)`);
        
        // 添加一些随机的水墨边缘效果
        this.ctx.save();
        this.ctx.beginPath();
        
        // 绘制不规则边缘
        const points = 20;
        for (let i = 0; i <= points; i++) {
            const angle = (Math.PI * 2 / points) * i;
            const radiusVariation = drop.radius * (0.95 + Math.random() * 0.1);
            const x = drop.x + Math.cos(angle) * radiusVariation;
            const y = drop.y + Math.sin(angle) * radiusVariation;
            
            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }
        
        this.ctx.closePath();
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
        this.ctx.restore();
    }
    
    complete() {
        this.isPlaying = false;
        
        // 添加淡出效果
        const introLayer = document.getElementById('ink-splash-intro');
        introLayer.classList.add('fade-out');
        
        // 显示主内容
        const mainContent = document.getElementById('main-content');
        mainContent.classList.remove('hidden');
        
        // 执行完成回调
        if (this.onComplete) {
            setTimeout(() => {
                this.onComplete();
                // 移除入场层
                introLayer.style.display = 'none';
            }, 800);
        }
    }
    
    destroy() {
        this.isPlaying = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}