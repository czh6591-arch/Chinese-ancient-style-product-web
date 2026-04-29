/**
 * 作品详情展示模块
 * 使用 FLIP 动画实现平滑过渡效果
 */
export class WorkDetail {
    constructor(options = {}) {
        this.overlay = document.getElementById('work-detail-overlay');
        this.placeholder = document.getElementById('detail-placeholder');
        this.imageElement = document.getElementById('detail-image');
        this.imagePlaceholder = document.getElementById('detail-image-placeholder');
        this.titleElement = document.getElementById('detail-title');
        this.descriptionElement = document.getElementById('detail-description');
        this.closeButton = document.getElementById('close-detail');
        
        this.options = {
            animationDuration: options.animationDuration || 600,
            easing: options.easing || 'cubic-bezier(0.4, 0, 0.2, 1)',
            ...options
        };
        
        this.isAnimating = false;
        this.currentWork = null;
        this.currentElement = null;
        
        this.init();
    }
    
    init() {
        // 绑定事件
        this.bindEvents();
    }
    
    bindEvents() {
        // 监听作品点击事件
        window.addEventListener('workItemClick', (e) => {
            this.showDetail(e.detail);
        });
        
        // 关闭按钮点击事件
        this.closeButton.addEventListener('click', () => {
            this.hideDetail();
        });
        
        // 点击遮罩层关闭
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) {
                this.hideDetail();
            }
        });
        
        // ESC 键关闭
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.overlay.classList.contains('active')) {
                this.hideDetail();
            }
        });
    }
    
    async showDetail(detail) {
        if (this.isAnimating) return;
        
        this.isAnimating = true;
        this.currentWork = detail.work;
        this.currentElement = detail.element;
        
        // 触发事件：详情即将显示
        window.dispatchEvent(new CustomEvent('workDetailShowing', {
            detail: { work: detail.work, element: detail.element }
        }));
        
        // 设置内容
        this.titleElement.textContent = detail.work.title;
        this.descriptionElement.textContent = detail.work.description;
        
        // 重置图片状态
        this.resetImageState();
        
        // 预加载图片
        this.preloadImage(detail.work.image, detail.work.title);
        
        // 执行 FLIP 动画
        await this.performFLIPAnimation(detail.element, 'forward');
        
        // 显示遮罩层
        this.overlay.classList.add('active');
        
        // 触发事件：详情已显示
        window.dispatchEvent(new CustomEvent('workDetailShown', {
            detail: { work: detail.work, element: detail.element }
        }));
        
        this.isAnimating = false;
    }
    
    async hideDetail() {
        if (this.isAnimating || !this.currentElement) return;
        
        this.isAnimating = true;
        
        // 触发事件：详情即将隐藏
        window.dispatchEvent(new CustomEvent('workDetailHiding', {
            detail: { work: this.currentWork, element: this.currentElement }
        }));
        
        // 执行反向 FLIP 动画
        await this.performFLIPAnimation(this.currentElement, 'backward');
        
        // 隐藏遮罩层
        this.overlay.classList.remove('active');
        
        // 触发事件：详情已隐藏
        window.dispatchEvent(new CustomEvent('workDetailHidden', {
            detail: { work: this.currentWork, element: this.currentElement }
        }));
        
        // 重置图片状态
        this.resetImageState();
        
        this.isAnimating = false;
        this.currentWork = null;
        this.currentElement = null;
    }
    
    async performFLIPAnimation(sourceElement, direction) {
        return new Promise((resolve) => {
            // 获取源元素的位置和尺寸
            const sourceRect = sourceElement.getBoundingClientRect();
            
            // 目标元素是占位符
            const targetRect = this.placeholder.getBoundingClientRect();
            
            // 确定动画方向
            const firstRect = direction === 'forward' ? sourceRect : targetRect;
            const lastRect = direction === 'forward' ? targetRect : sourceRect;
            
            // 创建临时元素用于动画
            const tempElement = document.createElement('div');
            tempElement.style.position = 'fixed';
            tempElement.style.zIndex = '9999';
            tempElement.style.pointerEvents = 'none';
            tempElement.style.transition = `transform ${this.options.animationDuration}ms ${this.options.easing}, opacity ${this.options.animationDuration}ms ${this.options.easing}`;
            
            // 设置初始状态
            tempElement.style.left = `${firstRect.left}px`;
            tempElement.style.top = `${firstRect.top}px`;
            tempElement.style.width = `${firstRect.width}px`;
            tempElement.style.height = `${firstRect.height}px`;
            tempElement.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
            tempElement.style.borderRadius = '8px';
            tempElement.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
            tempElement.style.opacity = direction === 'forward' ? '1' : '0';
            
            // 复制源元素内容
            const sourceContent = sourceElement.querySelector('.work-item-inner');
            if (sourceContent) {
                tempElement.innerHTML = sourceContent.innerHTML;
            }
            
            document.body.appendChild(tempElement);
            
            // 强制重绘
            void tempElement.offsetWidth;
            
            // 计算变换
            const scaleX = lastRect.width / firstRect.width;
            const scaleY = lastRect.height / firstRect.height;
            const translateX = lastRect.left - firstRect.left;
            const translateY = lastRect.top - firstRect.top;
            
            // 应用变换
            tempElement.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scaleX}, ${scaleY})`;
            tempElement.style.opacity = direction === 'forward' ? '0' : '1';
            
            // 动画完成后清理
            setTimeout(() => {
                document.body.removeChild(tempElement);
                resolve();
            }, this.options.animationDuration);
        });
    }
    
    /**
     * 重置图片状态
     */
    resetImageState() {
        // 隐藏图片，显示占位符
        if (this.imageElement) {
            this.imageElement.style.display = 'none';
            this.imageElement.src = '';
            this.imageElement.alt = '';
        }
        
        if (this.imagePlaceholder) {
            this.imagePlaceholder.style.display = 'flex';
        }
    }
    
    /**
     * 预加载图片
     */
    preloadImage(src, alt) {
        if (!this.imageElement || !this.imagePlaceholder) return;
        
        // 设置图片属性
        this.imageElement.src = src;
        this.imageElement.alt = alt;
        
        // 图片加载成功
        const handleImageLoad = () => {
            this.imageElement.style.display = 'block';
            this.imagePlaceholder.style.display = 'none';
            
            // 移除事件监听器
            this.imageElement.removeEventListener('load', handleImageLoad);
            this.imageElement.removeEventListener('error', handleImageError);
        };
        
        // 图片加载失败
        const handleImageError = () => {
            this.imageElement.style.display = 'none';
            this.imagePlaceholder.style.display = 'flex';
            
            // 移除事件监听器
            this.imageElement.removeEventListener('load', handleImageLoad);
            this.imageElement.removeEventListener('error', handleImageError);
        };
        
        // 添加事件监听器
        this.imageElement.addEventListener('load', handleImageLoad);
        this.imageElement.addEventListener('error', handleImageError);
    }
    
    destroy() {
        // 移除事件监听器
        window.removeEventListener('workItemClick', this.handleWorkItemClick);
        document.removeEventListener('keydown', this.handleKeyDown);
    }
}