/**
 * 动态背景系统模块
 * 背景随滚动变化颜色/渐变
 */
export class DynamicBackground {
    constructor(options = {}) {
        this.mainContent = document.getElementById('main-content');
        this.options = {
            colorSchemes: options.colorSchemes || [
                { name: 'default', gradient: 'linear-gradient(135deg, #faf9f6 0%, #f5f5f0 100%)' },
                { name: 'warm', gradient: 'linear-gradient(135deg, #fff5e6 0%, #ffe4c4 100%)' },
                { name: 'cool', gradient: 'linear-gradient(135deg, #e6f0ff 0%, #d4e4f7 100%)' },
                { name: 'nature', gradient: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)' },
                { name: 'elegant', gradient: 'linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)' },
                { name: 'minimal', gradient: 'linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%)' }
            ],
            transitionDuration: options.transitionDuration || 1000,
            ...options
        };
        
        this.currentSchemeIndex = 0;
        this.isAnimating = false;
        this.scrollThreshold = 200;
        this.lastSchemeChangeScroll = 0;
        
        this.init();
    }
    
    init() {
        // 设置初始背景
        this.setCurrentScheme();
        
        // 监听滚动事件
        window.addEventListener('scroll', () => this.handleScroll());
        
        // 监听自定义滚动事件（用于横向滚动）
        window.addEventListener('galleryScroll', (e) => {
            this.handleGalleryScroll(e.detail.scrollX);
        });
    }
    
    handleScroll() {
        // 这里主要处理纵向滚动
        // 对于横向滚动画廊，我们主要使用 handleGalleryScroll
    }
    
    handleGalleryScroll(scrollX) {
        // 计算自上次方案变更后的滚动距离
        const scrollDifference = Math.abs(scrollX - this.lastSchemeChangeScroll);
        
        // 只有当滚动距离超过阈值时才切换背景
        if (scrollDifference >= this.scrollThreshold) {
            this.cycleColorScheme();
            this.lastSchemeChangeScroll = scrollX;
        }
    }
    
    cycleColorScheme() {
        if (this.isAnimating) return;
        
        this.isAnimating = true;
        
        // 切换到下一个颜色方案
        this.currentSchemeIndex = (this.currentSchemeIndex + 1) % this.options.colorSchemes.length;
        
        // 应用新的颜色方案
        this.setCurrentScheme();
        
        // 动画完成后重置状态
        setTimeout(() => {
            this.isAnimating = false;
        }, this.options.transitionDuration);
    }
    
    setCurrentScheme() {
        const scheme = this.options.colorSchemes[this.currentSchemeIndex];
        
        // 应用背景渐变
        this.mainContent.style.background = scheme.gradient;
        
        // 也可以设置 CSS 变量
        document.documentElement.style.setProperty('--current-bg-gradient', scheme.gradient);
    }
    
    setColorScheme(index) {
        if (index < 0 || index >= this.options.colorSchemes.length) return;
        if (this.isAnimating) return;
        
        this.currentSchemeIndex = index;
        this.setCurrentScheme();
    }
    
    getCurrentColorScheme() {
        return this.options.colorSchemes[this.currentSchemeIndex];
    }
    
    destroy() {
        window.removeEventListener('scroll', this.handleScroll);
        window.removeEventListener('galleryScroll', this.handleGalleryScroll);
    }
}