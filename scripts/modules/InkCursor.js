/**
 * 毛笔光标和墨痕效果模块
 * 自定义毛笔形状光标，鼠标滑动时留下淡出的墨痕
 */
export class InkCursor {
    constructor(options = {}) {
        this.cursor = document.getElementById('custom-cursor');
        this.trailCanvas = document.getElementById('ink-trail-canvas');
        this.ctx = this.trailCanvas.getContext('2d');
        
        this.options = {
            cursorSize: options.cursorSize || 24,
            trailSize: options.trailSize || 12,
            trailFadeSpeed: options.trailFadeSpeed || 0.02,
            trailInterval: options.trailInterval || 50, // 毫秒
            maxTrails: options.maxTrails || 30,
            inkColors: options.inkColors || ['#1a1a1a', '#2d2d2d', '#4a4a4a'],
            ...options
        };
        
        this.mouseX = 0;
        this.mouseY = 0;
        this.lastTrailTime = 0;
        this.trails = [];
        this.isAnimating = false;
        this.animationId = null;
        
        this.init();
    }
    
    init() {
        // 设置画布尺寸
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // 绑定事件
        this.bindEvents();
        
        // 开始动画循环
        this.startAnimation();
    }
    
    resize() {
        this.trailCanvas.width = window.innerWidth;
        this.trailCanvas.height = window.innerHeight;
    }
    
    bindEvents() {
        // 鼠标移动事件
        window.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        
        // 鼠标进入/离开事件
        window.addEventListener('mouseenter', () => {
            this.cursor.style.opacity = '1';
        });
        
        window.addEventListener('mouseleave', () => {
            this.cursor.style.opacity = '0';
        });
        
        // 触摸事件 - 移动端支持
        window.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                this.handleMouseMove({
                    clientX: e.touches[0].clientX,
                    clientY: e.touches[0].clientY
                });
            }
        }, { passive: true });
    }
    
    handleMouseMove(e) {
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
        
        // 更新光标位置
        this.updateCursorPosition();
        
        // 检查是否需要添加新的墨痕
        const currentTime = performance.now();
        if (currentTime - this.lastTrailTime >= this.options.trailInterval) {
            this.addInkTrail();
            this.lastTrailTime = currentTime;
        }
    }
    
    updateCursorPosition() {
        // 使用 CSS transform 更新光标位置
        this.cursor.style.transform = `translate(${this.mouseX}px, ${this.mouseY}px) translate(-50%, -50%)`;
    }
    
    addInkTrail() {
        // 创建新的墨痕
        const trail = {
            x: this.mouseX,
            y: this.mouseY,
            size: this.options.trailSize * (0.8 + Math.random() * 0.4), // 随机大小变化
            opacity: 0.6 + Math.random() * 0.4, // 随机初始透明度
            color: this.options.inkColors[Math.floor(Math.random() * this.options.inkColors.length)]
        };
        
        // 添加到墨痕数组
        this.trails.push(trail);
        
        // 限制墨痕数量
        if (this.trails.length > this.options.maxTrails) {
            this.trails.shift();
        }
    }
    
    startAnimation() {
        this.isAnimating = true;
        this.animate();
    }
    
    animate() {
        if (!this.isAnimating) return;
        
        // 清除画布
        this.ctx.clearRect(0, 0, this.trailCanvas.width, this.trailCanvas.height);
        
        // 更新和绘制墨痕
        this.updateAndDrawTrails();
        
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    updateAndDrawTrails() {
        // 从后向前遍历，以便安全删除
        for (let i = this.trails.length - 1; i >= 0; i--) {
            const trail = this.trails[i];
            
            // 降低透明度
            trail.opacity -= this.options.trailFadeSpeed;
            
            // 如果透明度太低，移除该墨痕
            if (trail.opacity <= 0) {
                this.trails.splice(i, 1);
                continue;
            }
            
            // 绘制墨痕
            this.drawInkTrail(trail);
        }
    }
    
    drawInkTrail(trail) {
        this.ctx.save();
        
        // 创建径向渐变，模拟水墨效果
        const gradient = this.ctx.createRadialGradient(
            trail.x, trail.y, 0,
            trail.x, trail.y, trail.size
        );
        
        // 解析颜色并添加透明度
        const color = this.hexToRgba(trail.color, trail.opacity);
        const edgeColor = this.hexToRgba(trail.color, 0);
        
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.5, this.hexToRgba(trail.color, trail.opacity * 0.7));
        gradient.addColorStop(1, edgeColor);
        
        // 添加一些随机的水墨边缘效果
        this.ctx.beginPath();
        
        // 绘制不规则边缘
        const points = 12;
        for (let i = 0; i <= points; i++) {
            const angle = (Math.PI * 2 / points) * i;
            const radiusVariation = trail.size * (0.9 + Math.random() * 0.2);
            const x = trail.x + Math.cos(angle) * radiusVariation;
            const y = trail.y + Math.sin(angle) * radiusVariation;
            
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
    
    hexToRgba(hex, alpha) {
        // 解析十六进制颜色为 RGBA
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        if (result) {
            return `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${alpha})`;
        }
        return `rgba(26, 26, 26, ${alpha})`;
    }
    
    getCurrentPosition() {
        return { x: this.mouseX, y: this.mouseY };
    }
    
    destroy() {
        this.isAnimating = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}