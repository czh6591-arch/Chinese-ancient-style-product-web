/**
 * 主入口文件
 * 整合所有模块并初始化应用
 */

// 导入各个模块
import { InkSplashIntro } from './modules/InkSplashIntro.js';
import { HorizontalGallery } from './modules/HorizontalGallery.js';
import { WorkDetail } from './modules/WorkDetail.js';
import { DynamicBackground } from './modules/DynamicBackground.js';
import { InkCursor } from './modules/InkCursor.js';

/**
 * 应用主类
 * 负责整合和协调所有模块
 */
class ChineseAncientStyleGallery {
    constructor() {
        this.inkSplashIntro = null;
        this.horizontalGallery = null;
        this.workDetail = null;
        this.dynamicBackground = null;
        this.inkCursor = null;
        
        this.isInitialized = false;
    }
    
    /**
     * 初始化应用
     */
    init() {
        if (this.isInitialized) return;
        
        // 初始化水墨入场特效
        this.initInkSplashIntro();
        
        this.isInitialized = true;
        console.log('古韵·创意作品展示网站已初始化');
    }
    
    /**
     * 初始化水墨入场特效
     */
    initInkSplashIntro() {
        this.inkSplashIntro = new InkSplashIntro('intro-canvas', () => {
            // 入场特效完成后初始化其他模块
            this.initCoreModules();
        });
        
        // 启动入场特效
        this.inkSplashIntro.start();
    }
    
    /**
     * 初始化核心模块
     */
    initCoreModules() {
        // 初始化横向滚动画廊
        this.horizontalGallery = new HorizontalGallery('gallery-wrapper', {
            scrollSpeed: 1.5,
            inertiaFactor: 0.95,
            minInertiaSpeed: 0.5,
            parallaxIntensity: 0.3
        });
        
        // 初始化作品详情展示
        this.workDetail = new WorkDetail({
            animationDuration: 600,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
        });
        
        // 初始化动态背景
        this.dynamicBackground = new DynamicBackground({
            colorSchemes: [
                { name: 'default', gradient: 'linear-gradient(135deg, #faf9f6 0%, #f5f5f0 100%)' },
                { name: 'warm', gradient: 'linear-gradient(135deg, #fff5e6 0%, #ffe4c4 100%)' },
                { name: 'cool', gradient: 'linear-gradient(135deg, #e6f0ff 0%, #d4e4f7 100%)' },
                { name: 'nature', gradient: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)' },
                { name: 'elegant', gradient: 'linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)' },
                { name: 'minimal', gradient: 'linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%)' }
            ],
            transitionDuration: 1000
        });
        
        // 初始化毛笔光标和墨痕效果
        this.inkCursor = new InkCursor({
            cursorSize: 24,
            trailSize: 12,
            trailFadeSpeed: 0.02,
            trailInterval: 50,
            maxTrails: 30,
            inkColors: ['#1a1a1a', '#2d2d2d', '#4a4a4a']
        });
        
        // 绑定模块间的通信
        this.bindModuleCommunication();
        
        console.log('核心模块已初始化完成');
    }
    
    /**
     * 绑定模块间的通信
     */
    bindModuleCommunication() {
        // 监听画廊滚动事件，更新动态背景
        if (this.horizontalGallery && this.dynamicBackground) {
            // 创建一个定时器来定期检查滚动位置
            let lastScrollX = 0;
            const checkScroll = () => {
                const currentScrollX = this.horizontalGallery.getScrollPosition();
                if (Math.abs(currentScrollX - lastScrollX) > 1) {
                    // 触发自定义事件
                    window.dispatchEvent(new CustomEvent('galleryScroll', {
                        detail: { scrollX: currentScrollX }
                    }));
                    lastScrollX = currentScrollX;
                }
                
                requestAnimationFrame(checkScroll);
            };
            
            checkScroll();
        }
        
        // 监听作品详情显示事件
        window.addEventListener('workDetailShowing', () => {
            if (this.horizontalGallery) {
                this.horizontalGallery.disableInteraction();
            }
        });
        
        // 监听作品详情隐藏事件
        window.addEventListener('workDetailHidden', () => {
            if (this.horizontalGallery) {
                this.horizontalGallery.enableInteraction();
            }
        });
    }
    
    /**
     * 销毁应用
     */
    destroy() {
        if (this.inkSplashIntro) {
            this.inkSplashIntro.destroy();
        }
        
        if (this.horizontalGallery) {
            this.horizontalGallery.destroy();
        }
        
        if (this.workDetail) {
            this.workDetail.destroy();
        }
        
        if (this.dynamicBackground) {
            this.dynamicBackground.destroy();
        }
        
        if (this.inkCursor) {
            this.inkCursor.destroy();
        }
        
        this.isInitialized = false;
        console.log('古韵·创意作品展示网站已销毁');
    }
}

// 当 DOM 加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    const gallery = new ChineseAncientStyleGallery();
    gallery.init();
    
    // 暴露全局引用，便于调试
    window.gallery = gallery;
});

// 监听页面卸载事件，清理资源
window.addEventListener('beforeunload', () => {
    if (window.gallery) {
        window.gallery.destroy();
    }
});