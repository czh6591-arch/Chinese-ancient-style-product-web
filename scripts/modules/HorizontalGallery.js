/**
 * 横向滚动画廊模块
 * 包含：鼠标滚轮控制横向移动、视差效果、拖拽浏览、惯性滚动
 */
export class HorizontalGallery {
    constructor(wrapperId, options = {}) {
        this.wrapper = document.getElementById(wrapperId);
        this.options = {
            scrollSpeed: options.scrollSpeed || 1.5,
            inertiaFactor: options.inertiaFactor || 0.95,
            minInertiaSpeed: options.minInertiaSpeed || 0.5,
            parallaxIntensity: options.parallaxIntensity || 0.3,
            ...options
        };
        
        this.scrollX = 0;
        this.targetScrollX = 0;
        this.isDragging = false;
        this.startX = 0;
        this.startScrollX = 0;
        this.velocity = 0;
        this.lastX = 0;
        this.lastTime = 0;
        this.isAnimating = false;
        this.animationId = null;
        
        // 新增：控制标志
        this.isInteractionEnabled = true;
        
        this.workItems = [];
        
        this.init();
    }
    
    init() {
        // 生成示例作品数据
        this.generateWorkItems();
        
        // 绑定事件
        this.bindEvents();
        
        // 开始动画循环
        this.startAnimation();
    }
    
    generateWorkItems() {
        const works = [
            {
                title: '墨韵·山水',
                description: '传统山水画与现代设计的完美融合，展现东方美学的深邃意境。',
                image: 'https://picsum.photos/seed/ink-landscape/600/450'
            },
            {
                title: '竹韵·清风',
                description: '竹子在中国文化中象征高洁，此作品以水墨技法展现竹的风骨与神韵。',
                image: 'https://picsum.photos/seed/ink-bamboo/600/450'
            },
            {
                title: '梅香·傲骨',
                description: '梅花香自苦寒来，此作品表现梅花在寒冬中绽放的坚韧与美丽。',
                image: 'https://picsum.photos/seed/ink-plum/600/450'
            },
            {
                title: '荷韵·清雅',
                description: '荷花出淤泥而不染，此作品以细腻的笔触展现荷花的清雅与高洁。',
                image: 'https://picsum.photos/seed/ink-lotus/600/450'
            },
            {
                title: '兰香·幽远',
                description: '兰花在中国文化中象征君子，此作品展现兰花的幽香与雅致。',
                image: 'https://picsum.photos/seed/ink-orchid/600/450'
            },
            {
                title: '菊韵·悠然',
                description: '菊花象征隐逸与高洁，此作品以水墨技法展现菊花的悠然自得。',
                image: 'https://picsum.photos/seed/ink-chrysanthemum/600/450'
            }
        ];
        
        works.forEach((work, index) => {
            const workItem = this.createWorkItem(work, index);
            this.wrapper.appendChild(workItem);
            this.workItems.push({
                element: workItem,
                data: work,
                index: index
            });
        });
    }
    
    createWorkItem(work, index) {
        const item = document.createElement('div');
        item.className = 'work-item';
        item.dataset.index = index;
        
        item.innerHTML = `
            <div class="work-item-inner">
                <img src="${work.image}" alt="${work.title}" class="work-item-image" data-loaded="false">
                <div class="work-item-image work-item-placeholder" style="display: flex; align-items: center; justify-content: center; background-color: #e0e0e0; color: #7a7a7a;">
                    作品图片
                </div>
                <div class="work-item-info">
                    <h3 class="work-item-title">${work.title}</h3>
                    <p class="work-item-description">${work.description}</p>
                </div>
            </div>
        `;
        
        // 设置图片加载事件处理器
        const img = item.querySelector('img');
        const placeholder = item.querySelector('.work-item-placeholder');
        
        // 初始状态：显示占位符，隐藏图片
        img.style.display = 'none';
        placeholder.style.display = 'flex';
        
        // 图片加载成功
        img.onload = () => {
            img.style.display = 'block';
            placeholder.style.display = 'none';
            img.dataset.loaded = 'true';
        };
        
        // 图片加载失败
        img.onerror = () => {
            img.style.display = 'none';
            placeholder.style.display = 'flex';
            img.dataset.loaded = 'false';
        };
        
        return item;
    }
    
    bindEvents() {
        // 鼠标滚轮事件 - 控制横向滚动
        window.addEventListener('wheel', (e) => this.handleWheel(e), { passive: false });
        
        // 鼠标拖拽事件 - 使用更健壮的事件处理
        this.wrapper.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        window.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        window.addEventListener('mouseup', () => this.handleMouseUp());
        
        // 添加 mouseleave 事件来处理鼠标离开窗口的情况
        window.addEventListener('mouseleave', () => this.handleMouseUp());
        
        // 添加 blur 事件来处理窗口失去焦点的情况
        window.addEventListener('blur', () => this.handleMouseUp());
        
        // 触摸事件 - 移动端支持
        this.wrapper.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: true });
        window.addEventListener('touchmove', (e) => this.handleTouchMove(e));
        window.addEventListener('touchend', () => this.handleTouchEnd());
        window.addEventListener('touchcancel', () => this.handleTouchEnd());
        
        // 点击事件 - 触发详情展示
        this.wrapper.addEventListener('click', (e) => this.handleClick(e));
    }
    
    handleWheel(e) {
        // 如果交互被禁用，不处理滚轮事件
        if (!this.isInteractionEnabled) return;
        
        // 阻止默认滚动行为
        e.preventDefault();
        
        // 更新目标滚动位置
        this.targetScrollX += e.deltaY * this.options.scrollSpeed;
        
        // 限制滚动范围
        this.constrainScroll();
    }
    
    handleMouseDown(e) {
        // 如果交互被禁用，不处理鼠标按下事件
        if (!this.isInteractionEnabled) return;
        
        // 确保只响应左键点击
        if (e.button !== 0) return;
        
        this.isDragging = true;
        this.startX = e.clientX;
        this.startScrollX = this.scrollX;
        this.velocity = 0;
        this.lastX = e.clientX;
        this.lastTime = performance.now();
        
        // 改变光标样式
        document.body.style.cursor = 'grabbing';
    }
    
    handleMouseMove(e) {
        if (!this.isDragging) return;
        
        const dx = e.clientX - this.startX;
        this.targetScrollX = this.startScrollX - dx;
        
        // 计算速度（用于惯性滚动）
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastTime;
        
        if (deltaTime > 0) {
            const deltaX = e.clientX - this.lastX;
            this.velocity = -deltaX / deltaTime * 16; // 转换为 60fps 的速度
        }
        
        this.lastX = e.clientX;
        this.lastTime = currentTime;
        
        // 限制滚动范围
        this.constrainScroll();
    }
    
    handleMouseUp() {
        if (!this.isDragging) return;
        
        this.isDragging = false;
        document.body.style.cursor = 'default';
        
        // 开始惯性滚动
        if (Math.abs(this.velocity) > this.options.minInertiaSpeed) {
            this.startInertiaScroll();
        }
    }
    
    handleTouchStart(e) {
        if (e.touches.length !== 1) return;
        
        this.isDragging = true;
        this.startX = e.touches[0].clientX;
        this.startScrollX = this.scrollX;
        this.velocity = 0;
        this.lastX = e.touches[0].clientX;
        this.lastTime = performance.now();
    }
    
    handleTouchMove(e) {
        if (!this.isDragging || e.touches.length !== 1) return;
        
        e.preventDefault();
        
        const dx = e.touches[0].clientX - this.startX;
        this.targetScrollX = this.startScrollX - dx;
        
        // 计算速度（用于惯性滚动）
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastTime;
        
        if (deltaTime > 0) {
            const deltaX = e.touches[0].clientX - this.lastX;
            this.velocity = -deltaX / deltaTime * 16; // 转换为 60fps 的速度
        }
        
        this.lastX = e.touches[0].clientX;
        this.lastTime = currentTime;
        
        // 限制滚动范围
        this.constrainScroll();
    }
    
    handleTouchEnd() {
        if (!this.isDragging) return;
        
        this.isDragging = false;
        
        // 开始惯性滚动
        if (Math.abs(this.velocity) > this.options.minInertiaSpeed) {
            this.startInertiaScroll();
        }
    }
    
    handleClick(e) {
        // 如果交互被禁用，不处理点击事件
        if (!this.isInteractionEnabled) return;
        
        // 如果正在拖拽，则不触发点击
        if (Math.abs(this.velocity) > 1) return;
        
        // 查找点击的作品项
        const workItem = e.target.closest('.work-item');
        if (workItem) {
            const index = parseInt(workItem.dataset.index);
            this.onWorkItemClick(index);
        }
    }
    
    onWorkItemClick(index) {
        // 触发自定义事件，通知详情模块
        const event = new CustomEvent('workItemClick', {
            detail: {
                index: index,
                work: this.workItems[index].data,
                element: this.workItems[index].element
            }
        });
        window.dispatchEvent(event);
    }
    
    constrainScroll() {
        // 计算最大滚动距离
        const wrapperWidth = this.wrapper.scrollWidth;
        const viewportWidth = window.innerWidth;
        const maxScroll = Math.max(0, wrapperWidth - viewportWidth);
        
        // 限制滚动范围
        this.targetScrollX = Math.max(0, Math.min(maxScroll, this.targetScrollX));
    }
    
    startInertiaScroll() {
        // 惯性滚动会在动画循环中处理
    }
    
    startAnimation() {
        this.isAnimating = true;
        this.animate();
    }
    
    animate() {
        if (!this.isAnimating) return;
        
        // 应用惯性滚动
        if (!this.isDragging && Math.abs(this.velocity) > this.options.minInertiaSpeed) {
            this.targetScrollX += this.velocity;
            this.velocity *= this.options.inertiaFactor;
            
            // 限制滚动范围
            this.constrainScroll();
            
            // 当速度足够小时停止惯性
            if (Math.abs(this.velocity) < this.options.minInertiaSpeed) {
                this.velocity = 0;
            }
        }
        
        // 平滑过渡到目标位置
        this.scrollX += (this.targetScrollX - this.scrollX) * 0.1;
        
        // 应用滚动
        this.wrapper.style.transform = `translateX(${-this.scrollX}px)`;
        
        // 更新视差效果
        this.updateParallax();
        
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    updateParallax() {
        // 计算视差效果
        this.workItems.forEach((item) => {
            const rect = item.element.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const viewportCenterX = window.innerWidth / 2;
            
            // 计算相对于视口中心的偏移
            const offsetX = (centerX - viewportCenterX) / window.innerWidth;
            
            // 应用视差效果
            const parallaxAmount = offsetX * this.options.parallaxIntensity * 100;
            const innerElement = item.element.querySelector('.work-item-inner');
            if (innerElement) {
                innerElement.style.transform = `translateX(${parallaxAmount}px) ${!this.isDragging ? 'translateY(-10px)' : ''}`;
            }
            
            // 调整透明度，创建深度感
            const distanceFromCenter = Math.abs(offsetX);
            const opacity = 1 - (distanceFromCenter * 0.3);
            item.element.style.opacity = Math.max(0.5, opacity);
        });
    }
    
    getScrollPosition() {
        return this.scrollX;
    }
    
    getTargetScrollPosition() {
        return this.targetScrollX;
    }
    
    scrollToPosition(x) {
        this.targetScrollX = x;
        this.constrainScroll();
    }
    
    /**
     * 启用交互功能
     */
    enableInteraction() {
        this.isInteractionEnabled = true;
    }
    
    /**
     * 禁用交互功能
     */
    disableInteraction() {
        this.isInteractionEnabled = false;
        // 确保任何正在进行的拖拽都被取消
        if (this.isDragging) {
            this.handleMouseUp();
        }
    }
    
    destroy() {
        this.isAnimating = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}