/* ===================================================
   ELYAN SKINCARE - Main Application JavaScript
   Pure Vanilla JS - No Libraries
   =================================================== */

// ===== CONFIGURATION =====
const CONFIG = {
    API_BASE: 'tables',
    SHIPPING_COST: 60,
    FREE_SHIPPING_MIN: 500,
    WHATSAPP: '201234567890',
    CURRENCY: 'ج.م'
};

// ===== UTILITY FUNCTIONS =====
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}

function formatPrice(price) {
    return `${price.toLocaleString('ar-EG')} <span class="price-currency">${CONFIG.CURRENCY}</span>`;
}

// ===== LOADER =====
function initLoader() {
    const loader = $('#loader');
    if (!loader) return;
    
    window.addEventListener('load', () => {
        setTimeout(() => {
            loader.classList.add('hidden');
            document.body.style.overflow = '';
            // Trigger initial reveals after loader
            setTimeout(initScrollReveal, 200);
        }, 2200);
    });
    
    // Fallback - hide loader after max 4 seconds
    setTimeout(() => {
        if (!loader.classList.contains('hidden')) {
            loader.classList.add('hidden');
            document.body.style.overflow = '';
        }
    }, 4000);
}

// ===== HEADER =====
function initHeader() {
    const header = $('#header');
    if (!header) return;
    
    let lastScroll = 0;
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        lastScroll = currentScroll;
    }, { passive: true });
}

// ===== MOBILE NAVIGATION =====
function initMobileNav() {
    const hamburger = $('#hamburger');
    const navMobile = $('#navMobile');
    const navOverlay = $('#navOverlay');
    
    if (!hamburger || !navMobile) return;
    
    function toggleNav() {
        hamburger.classList.toggle('active');
        navMobile.classList.toggle('open');
        navOverlay.classList.toggle('show');
        document.body.style.overflow = navMobile.classList.contains('open') ? 'hidden' : '';
    }
    
    hamburger.addEventListener('click', toggleNav);
    navOverlay.addEventListener('click', toggleNav);
    
    // Close on link click
    $$('a', navMobile).forEach(link => {
        link.addEventListener('click', () => {
            if (navMobile.classList.contains('open')) toggleNav();
        });
    });
}

// ===== DARK MODE =====
function initThemeToggle() {
    const toggle = $('#themeToggle');
    if (!toggle) return;
    
    const savedTheme = localStorage.getItem('elyan-theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    toggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('elyan-theme', next);
    });
}

// ===== SCROLL REVEAL ANIMATIONS =====
function initScrollReveal() {
    const reveals = $$('.reveal, .reveal-left, .reveal-right, .reveal-scale');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    reveals.forEach(el => observer.observe(el));
}

// ===== BACK TO TOP =====
function initBackToTop() {
    const btn = $('#backToTop');
    if (!btn) return;
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 400) {
            btn.classList.add('show');
        } else {
            btn.classList.remove('show');
        }
    }, { passive: true });
    
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type = 'success') {
    const container = $('#toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-icon">
            ${type === 'success' 
                ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>'
                : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>'
            }
        </div>
        <span class="toast-message">${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
    `;
    
    container.appendChild(toast);
    
    // Trigger animation
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });
    
    // Auto remove
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3500);
}

// Make globally accessible
window.showToast = showToast;

// ===== CART MANAGEMENT =====
const Cart = {
    KEY: 'elyan-cart',
    
    getItems() {
        try {
            return JSON.parse(localStorage.getItem(this.KEY)) || [];
        } catch { return []; }
    },
    
    saveItems(items) {
        localStorage.setItem(this.KEY, JSON.stringify(items));
        this.updateBadge();
        // Dispatch event for other pages
        window.dispatchEvent(new CustomEvent('cart-updated', { detail: items }));
    },
    
    addItem(product, quantity = 1) {
        const items = this.getItems();
        const existing = items.find(i => i.id === product.id);
        
        if (existing) {
            existing.quantity += quantity;
        } else {
            items.push({ ...product, quantity });
        }
        
        this.saveItems(items);
        showToast(`تمت إضافة "${product.name_ar}" إلى السلة ✨`, 'success');
    },
    
    removeItem(productId) {
        let items = this.getItems();
        items = items.filter(i => i.id !== productId);
        this.saveItems(items);
    },
    
    updateQuantity(productId, quantity) {
        const items = this.getItems();
        const item = items.find(i => i.id === productId);
        if (item) {
            item.quantity = Math.max(1, quantity);
            this.saveItems(items);
        }
    },
    
    clear() {
        this.saveItems([]);
    },
    
    getTotal() {
        return this.getItems().reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    
    getCount() {
        return this.getItems().reduce((sum, item) => sum + item.quantity, 0);
    },
    
    getShipping() {
        const total = this.getTotal();
        return total >= CONFIG.FREE_SHIPPING_MIN ? 0 : CONFIG.SHIPPING_COST;
    },
    
    updateBadge() {
        const badge = $('#cartCount');
        if (!badge) return;
        
        const count = this.getCount();
        badge.textContent = count;
        
        if (count > 0) {
            badge.classList.add('show');
        } else {
            badge.classList.remove('show');
        }
    }
};

// ===== API FUNCTIONS =====
async function fetchProducts(params = {}) {
    try {
        const queryParts = [];
        if (params.page) queryParts.push(`page=${params.page}`);
        if (params.limit) queryParts.push(`limit=${params.limit}`);
        if (params.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
        
        const query = queryParts.length ? '?' + queryParts.join('&') : '';
        const response = await fetch(`${CONFIG.API_BASE}/products${query}`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching products:', error);
        return { data: [], total: 0 };
    }
}

async function createOrder(orderData) {
    try {
        const response = await fetch(`${CONFIG.API_BASE}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        return await response.json();
    } catch (error) {
        console.error('Error creating order:', error);
        throw error;
    }
}

// ===== PRODUCT CARD RENDERER =====
function renderProductCard(product, index = 0) {
    const badgeMap = {
        'bestseller': '<span class="product-card-badge badge-bestseller">الأكثر مبيعاً</span>',
        'new': '<span class="product-card-badge badge-new">جديد</span>',
        'sale': '<span class="product-card-badge badge-sale">عرض</span>',
    };
    
    const categoryMap = {
        'oily': 'البشرة الدهنية',
        'combination': 'البشرة المختلطة',
        'dry': 'البشرة الجافة',
        'sensitive': 'البشرة الحساسة',
        'all': 'جميع أنواع البشرة'
    };
    
    const stars = '★'.repeat(Math.floor(product.rating || 5));
    
    return `
        <div class="product-card reveal stagger-${(index % 4) + 1}">
            <div class="product-card-image">
                <img src="${product.image_url}" alt="${product.name_ar}" loading="lazy">
                ${product.badge ? badgeMap[product.badge] || '' : ''}
                <div class="product-card-actions">
                    <button class="product-card-action-btn" onclick="Cart.addItem({id:'${product.id}', name_ar:'${product.name_ar}', price:${product.price}, image_url:'${product.image_url}', size:'${product.size || ''}'});" aria-label="أضف للسلة">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                    </button>
                    <a href="product-detail.html?id=${product.id}" class="product-card-action-btn" aria-label="تفاصيل المنتج">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </a>
                </div>
            </div>
            <div class="product-card-body">
                <div class="product-card-category">${categoryMap[product.category] || product.category}</div>
                <h3 class="product-card-name">
                    <a href="product-detail.html?id=${product.id}">${product.name_ar}</a>
                </h3>
                <p class="product-card-desc">${product.description_ar || ''}</p>
                <div class="product-card-footer">
                    <div class="product-card-price">
                        <span class="price-current">${product.price} <span class="price-currency">${CONFIG.CURRENCY}</span></span>
                        ${product.old_price > 0 ? `<span class="price-old">${product.old_price} ${CONFIG.CURRENCY}</span>` : ''}
                    </div>
                    <div class="product-card-rating">
                        <svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                        <span>${product.rating || '4.5'}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ===== FEATURED PRODUCTS (Home Page) =====
async function loadFeaturedProducts() {
    const container = $('#featuredProducts');
    if (!container) return;
    
    const result = await fetchProducts({ limit: 8 });
    const products = result.data || [];
    
    // Filter featured or show all if none featured
    let featured = products.filter(p => p.is_featured);
    if (featured.length === 0) featured = products.slice(0, 4);
    
    container.innerHTML = featured.map((p, i) => renderProductCard(p, i)).join('');
    
    // Re-observe new elements for reveal
    initScrollReveal();
}

// ===== PRODUCTS PAGE =====
async function initProductsPage() {
    const container = $('#productsGrid');
    if (!container) return;
    
    const params = new URLSearchParams(window.location.search);
    const category = params.get('category');
    
    const result = await fetchProducts({ limit: 100 });
    let products = result.data || [];
    
    // Apply category filter
    if (category && category !== 'all-types') {
        products = products.filter(p => p.category === category || p.category === 'all');
    }
    
    // Set active filter button
    $$('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === (category || 'all-types')) {
            btn.classList.add('active');
        }
    });
    
    if (products.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 4rem;">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width:60px;height:60px;color:var(--clr-text-muted);margin-bottom:1rem;opacity:0.3"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                <h3>لا توجد منتجات في هذه الفئة</h3>
                <p style="color:var(--clr-text-muted)">جرب اختيار فئة أخرى</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = products.map((p, i) => renderProductCard(p, i)).join('');
    initScrollReveal();
}

function initProductFilters() {
    const filterBtns = $$('.filter-btn');
    if (filterBtns.length === 0) return;
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.dataset.category;
            const url = new URL(window.location);
            
            if (category === 'all-types') {
                url.searchParams.delete('category');
            } else {
                url.searchParams.set('category', category);
            }
            
            window.history.pushState({}, '', url);
            initProductsPage();
        });
    });
    
    // Search
    const searchInput = $('#productSearch');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(async () => {
            const query = searchInput.value.trim();
            const container = $('#productsGrid');
            if (!container) return;
            
            const result = await fetchProducts({ search: query, limit: 100 });
            const products = result.data || [];
            
            container.innerHTML = products.map((p, i) => renderProductCard(p, i)).join('');
            initScrollReveal();
        }, 400));
    }
}

// ===== PRODUCT DETAIL PAGE =====
async function initProductDetail() {
    const container = $('#productDetail');
    if (!container) return;
    
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');
    
    if (!productId) {
        container.innerHTML = '<p style="text-align:center;padding:4rem;">المنتج غير موجود</p>';
        return;
    }
    
    try {
        const response = await fetch(`${CONFIG.API_BASE}/products/${productId}`);
        const product = await response.json();
        
        if (!product || !product.id) {
            container.innerHTML = '<p style="text-align:center;padding:4rem;">المنتج غير موجود</p>';
            return;
        }
        
        // Update page title
        document.title = `${product.name_ar} | إليان سكين كير`;
        
        const categoryMap = {
            'oily': 'البشرة الدهنية',
            'combination': 'البشرة المختلطة',
            'dry': 'البشرة الجافة',
            'sensitive': 'البشرة الحساسة',
            'all': 'جميع أنواع البشرة'
        };
        
        const badgeClassMap = {
            'bestseller': 'badge-bestseller',
            'new': 'badge-new',
            'sale': 'badge-sale'
        };
        
        const badgeLabelMap = {
            'bestseller': 'الأكثر مبيعاً',
            'new': 'جديد',
            'sale': 'عرض'
        };
        
        const discount = product.old_price > 0 ? Math.round(((product.old_price - product.price) / product.old_price) * 100) : 0;
        
        container.innerHTML = `
            <div class="product-gallery">
                <div class="product-gallery-main">
                    <img src="${product.image_url}" alt="${product.name_ar}">
                </div>
            </div>
            <div class="product-info">
                ${product.badge ? `<span class="product-info-badge ${badgeClassMap[product.badge] || ''}">${badgeLabelMap[product.badge] || ''}</span>` : ''}
                <h1 class="product-info-title">${product.name_ar}</h1>
                <p style="font-family: var(--ff-elegant); font-size: 1.1rem; color: var(--clr-text-muted); margin-bottom: var(--space-md); font-style: italic;">${product.name_en || ''}</p>
                
                <div class="product-info-rating">
                    <div class="stars">
                        ${'<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>'.repeat(Math.floor(product.rating || 5))}
                    </div>
                    <span class="count">${product.rating || '4.5'} (${product.reviews_count || 0} تقييم)</span>
                </div>
                
                <div class="product-info-price">
                    <span class="current-price">${product.price} ${CONFIG.CURRENCY}</span>
                    ${product.old_price > 0 ? `<span class="old-price">${product.old_price} ${CONFIG.CURRENCY}</span>` : ''}
                    ${discount > 0 ? `<span class="discount-badge">وفري ${discount}%</span>` : ''}
                </div>
                
                <p class="product-info-desc">${product.description_ar}</p>
                
                <div class="product-info-meta">
                    <div class="meta-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"></path><line x1="16" y1="8" x2="2" y2="22"></line><line x1="17.5" y1="15" x2="9" y2="15"></line></svg>
                        <div>
                            <div class="meta-label">نوع البشرة</div>
                            <div class="meta-value">${product.skin_type || categoryMap[product.category] || ''}</div>
                        </div>
                    </div>
                    <div class="meta-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line></svg>
                        <div>
                            <div class="meta-label">الحجم</div>
                            <div class="meta-value">${product.size || 'قياسي'}</div>
                        </div>
                    </div>
                    <div class="meta-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22c4-4 8-7.5 8-12a8 8 0 10-16 0c0 4.5 4 8 8 12z"/></svg>
                        <div>
                            <div class="meta-label">المكونات الرئيسية</div>
                            <div class="meta-value">${product.ingredients || 'طبيعية 100%'}</div>
                        </div>
                    </div>
                    <div class="meta-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                        <div>
                            <div class="meta-label">التوصيل</div>
                            <div class="meta-value">2-5 أيام عمل</div>
                        </div>
                    </div>
                </div>
                
                <div class="product-info-quantity">
                    <span style="font-weight:600;">الكمية:</span>
                    <div class="quantity-control">
                        <button class="quantity-btn" onclick="changeQuantity(-1)">−</button>
                        <span class="quantity-value" id="quantityValue">1</span>
                        <button class="quantity-btn" onclick="changeQuantity(1)">+</button>
                    </div>
                </div>
                
                <div style="display:flex;gap:var(--space-md);flex-wrap:wrap;">
                    <button class="btn btn-primary btn-lg" onclick="addProductToCart()" style="flex:1;">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                        أضف للسلة
                    </button>
                    <a href="https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent('مرحباً! أريد الاستفسار عن: ' + product.name_ar)}" class="btn btn-outline btn-lg" target="_blank">
                        استفسار واتساب
                    </a>
                </div>
            </div>
        `;
        
        // Store product data for cart
        window._currentProduct = product;
        
    } catch (error) {
        console.error('Error loading product:', error);
        container.innerHTML = '<p style="text-align:center;padding:4rem;">حدث خطأ في تحميل المنتج</p>';
    }
}

// Product detail helpers
window.changeQuantity = function(delta) {
    const el = $('#quantityValue');
    if (!el) return;
    let val = parseInt(el.textContent) + delta;
    if (val < 1) val = 1;
    if (val > 10) val = 10;
    el.textContent = val;
};

window.addProductToCart = function() {
    const product = window._currentProduct;
    if (!product) return;
    
    const quantity = parseInt($('#quantityValue')?.textContent || '1');
    Cart.addItem({
        id: product.id,
        name_ar: product.name_ar,
        price: product.price,
        image_url: product.image_url,
        size: product.size || ''
    }, quantity);
};

// ===== ORDER / CART PAGE =====
function initOrderPage() {
    const cartContainer = $('#cartItems');
    if (!cartContainer) return;
    
    renderCart();
    
    window.addEventListener('cart-updated', renderCart);
}

function renderCart() {
    const cartContainer = $('#cartItems');
    const summaryContainer = $('#orderSummary');
    if (!cartContainer) return;
    
    const items = Cart.getItems();
    
    if (items.length === 0) {
        cartContainer.innerHTML = `
            <div class="cart-empty">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                <h3>سلة التسوق فارغة</h3>
                <p>لم تضف أي منتجات بعد. تصفح منتجاتنا وأضف ما يناسبك!</p>
                <a href="products.html" class="btn btn-primary">تصفح المنتجات</a>
            </div>
        `;
        
        if (summaryContainer) {
            summaryContainer.innerHTML = '';
        }
        return;
    }
    
    let cartHTML = `
        <div class="cart-header">
            <h2>سلة التسوق (${Cart.getCount()} منتج)</h2>
            <button onclick="Cart.clear(); renderCart();" style="color:var(--clr-rose);font-size:0.85rem;font-weight:600;">مسح الكل</button>
        </div>
    `;
    
    items.forEach(item => {
        cartHTML += `
            <div class="cart-item">
                <div class="cart-item-image">
                    <img src="${item.image_url}" alt="${item.name_ar}">
                </div>
                <div>
                    <div class="cart-item-name">${item.name_ar}</div>
                    <div class="cart-item-meta">${item.size || ''} • الكمية: ${item.quantity}</div>
                    <div class="quantity-control" style="margin-top:8px;display:inline-flex;">
                        <button class="quantity-btn" onclick="Cart.updateQuantity('${item.id}', ${item.quantity - 1}); renderCart();">−</button>
                        <span class="quantity-value">${item.quantity}</span>
                        <button class="quantity-btn" onclick="Cart.updateQuantity('${item.id}', ${item.quantity + 1}); renderCart();">+</button>
                    </div>
                </div>
                <div class="cart-item-price">${item.price * item.quantity} ${CONFIG.CURRENCY}</div>
                <button class="cart-item-remove" onclick="Cart.removeItem('${item.id}'); renderCart();">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
            </div>
        `;
    });
    
    cartContainer.innerHTML = cartHTML;
    
    // Summary
    if (summaryContainer) {
        const subtotal = Cart.getTotal();
        const shipping = Cart.getShipping();
        const total = subtotal + shipping;
        
        summaryContainer.innerHTML = `
            <div class="order-summary-card">
                <h3>ملخص الطلب</h3>
                <div class="summary-row">
                    <span>المجموع الفرعي</span>
                    <span>${subtotal} ${CONFIG.CURRENCY}</span>
                </div>
                <div class="summary-row">
                    <span>الشحن</span>
                    <span>${shipping === 0 ? 'مجاني 🎉' : shipping + ' ' + CONFIG.CURRENCY}</span>
                </div>
                ${subtotal < CONFIG.FREE_SHIPPING_MIN ? `<div style="font-size:0.8rem;color:var(--clr-sage);padding:var(--space-sm) 0;">أضف ${CONFIG.FREE_SHIPPING_MIN - subtotal} ${CONFIG.CURRENCY} للشحن المجاني</div>` : ''}
                <div class="summary-row total">
                    <span>الإجمالي</span>
                    <span>${total} ${CONFIG.CURRENCY}</span>
                </div>
            </div>
            
            <div class="checkout-form">
                <h3>بيانات التوصيل</h3>
                <form id="checkoutForm" onsubmit="handleCheckout(event)">
                    <div class="form-row">
                        <div class="form-group">
                            <label>الاسم الكامل *</label>
                            <input type="text" name="customer_name" required placeholder="أدخل اسمك الكامل">
                        </div>
                        <div class="form-group">
                            <label>رقم الهاتف *</label>
                            <input type="tel" name="customer_phone" required placeholder="01xxxxxxxxx" pattern="^01[0-9]{9}$">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>البريد الإلكتروني</label>
                        <input type="email" name="customer_email" placeholder="example@mail.com">
                    </div>
                    <div class="form-group">
                        <label>المحافظة *</label>
                        <select name="governorate" required>
                            <option value="">اختر المحافظة</option>
                            <option>القاهرة</option>
                            <option>الجيزة</option>
                            <option>الإسكندرية</option>
                            <option>الشرقية</option>
                            <option>الدقهلية</option>
                            <option>المنوفية</option>
                            <option>القليوبية</option>
                            <option>الغربية</option>
                            <option>البحيرة</option>
                            <option>كفر الشيخ</option>
                            <option>دمياط</option>
                            <option>بورسعيد</option>
                            <option>الإسماعيلية</option>
                            <option>السويس</option>
                            <option>الفيوم</option>
                            <option>بني سويف</option>
                            <option>المنيا</option>
                            <option>أسيوط</option>
                            <option>سوهاج</option>
                            <option>قنا</option>
                            <option>الأقصر</option>
                            <option>أسوان</option>
                            <option>البحر الأحمر</option>
                            <option>الوادي الجديد</option>
                            <option>مطروح</option>
                            <option>شمال سيناء</option>
                            <option>جنوب سيناء</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>العنوان بالتفصيل *</label>
                        <textarea name="address" required placeholder="الشارع، المبنى، الشقة..."></textarea>
                    </div>
                    <div class="form-group">
                        <label>ملاحظات إضافية</label>
                        <textarea name="notes" placeholder="أي ملاحظات خاصة بالطلب..."></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">
                        تأكيد الطلب (${total} ${CONFIG.CURRENCY})
                    </button>
                </form>
            </div>
        `;
    }
}

// Make renderCart globally accessible
window.renderCart = renderCart;

window.handleCheckout = async function(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    
    const items = Cart.getItems();
    if (items.length === 0) {
        showToast('السلة فارغة!', 'error');
        return;
    }
    
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'جاري تأكيد الطلب...';
    
    try {
        const orderData = {
            customer_name: formData.get('customer_name'),
            customer_phone: formData.get('customer_phone'),
            customer_email: formData.get('customer_email') || '',
            governorate: formData.get('governorate'),
            address: formData.get('address'),
            notes: formData.get('notes') || '',
            city: formData.get('governorate'),
            items: JSON.stringify(items),
            total_amount: Cart.getTotal() + Cart.getShipping(),
            shipping_cost: Cart.getShipping(),
            status: 'pending'
        };
        
        const result = await createOrder(orderData);
        
        // Success
        Cart.clear();
        
        // Show success modal
        showOrderSuccess(result.id || 'ELY-' + Date.now());
        
    } catch (error) {
        showToast('حدث خطأ! حاول مرة أخرى.', 'error');
        btn.disabled = false;
        btn.textContent = 'تأكيد الطلب';
    }
};

function showOrderSuccess(orderId) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay active';
    overlay.innerHTML = `
        <div class="modal">
            <div class="success-animation">
                <div class="success-checkmark">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <h3 style="font-size:1.4rem;margin-bottom:var(--space-md);">تم تأكيد طلبك بنجاح! 🎉</h3>
                <p style="color:var(--clr-text-secondary);margin-bottom:var(--space-lg);">
                    رقم الطلب: <strong style="color:var(--clr-primary)">${orderId}</strong>
                    <br>سنتواصل معك قريباً لتأكيد التوصيل
                </p>
                <div style="display:flex;gap:var(--space-md);justify-content:center;flex-wrap:wrap;">
                    <a href="index.html" class="btn btn-primary">العودة للرئيسية</a>
                    <a href="products.html" class="btn btn-outline">تسوق المزيد</a>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(overlay);
    
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.remove();
    });
}

// ===== TESTIMONIALS SWIPER =====
function initTestimonialsSwiper() {
    const track = $('#testimonialsTrack');
    const prevBtn = $('#testimPrev');
    const nextBtn = $('#testimNext');
    const dotsContainer = $('#testimDots');
    
    if (!track || !prevBtn || !nextBtn) return;
    
    const cards = $$('.testimonial-card', track);
    if (cards.length === 0) return;
    
    let currentIndex = 0;
    let cardWidth = 0;
    let visibleCards = 1;
    const gap = 24;
    
    function calculateDimensions() {
        const trackWidth = track.parentElement.offsetWidth;
        cardWidth = cards[0].offsetWidth + gap;
        
        if (trackWidth >= 1200) visibleCards = 3;
        else if (trackWidth >= 800) visibleCards = 2;
        else visibleCards = 1;
    }
    
    function maxIndex() {
        return Math.max(0, cards.length - visibleCards);
    }
    
    function updateSlider() {
        const offset = currentIndex * cardWidth;
        track.style.transform = `translateX(${offset}px)`;
        
        // Update dots
        if (dotsContainer) {
            const totalDots = maxIndex() + 1;
            dotsContainer.innerHTML = '';
            for (let i = 0; i < totalDots; i++) {
                const dot = document.createElement('div');
                dot.className = `swiper-dot${i === currentIndex ? ' active' : ''}`;
                dot.addEventListener('click', () => {
                    currentIndex = i;
                    updateSlider();
                });
                dotsContainer.appendChild(dot);
            }
        }
    }
    
    prevBtn.addEventListener('click', () => {
        if (currentIndex < maxIndex()) {
            currentIndex++;
            updateSlider();
        }
    });
    
    nextBtn.addEventListener('click', () => {
        if (currentIndex > 0) {
            currentIndex--;
            updateSlider();
        }
    });
    
    // Touch/Swipe support
    let startX = 0;
    let isDragging = false;
    
    track.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDragging = true;
    }, { passive: true });
    
    track.addEventListener('touchend', (e) => {
        if (!isDragging) return;
        isDragging = false;
        const diff = startX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) {
            if (diff > 0 && currentIndex > 0) {
                currentIndex--;
            } else if (diff < 0 && currentIndex < maxIndex()) {
                currentIndex++;
            }
            updateSlider();
        }
    }, { passive: true });
    
    calculateDimensions();
    updateSlider();
    
    window.addEventListener('resize', debounce(() => {
        calculateDimensions();
        if (currentIndex > maxIndex()) currentIndex = maxIndex();
        updateSlider();
    }));
    
    // Auto-advance
    let autoTimer = setInterval(() => {
        if (currentIndex < maxIndex()) {
            currentIndex++;
        } else {
            currentIndex = 0;
        }
        updateSlider();
    }, 5000);
    
    track.parentElement.addEventListener('mouseenter', () => clearInterval(autoTimer));
    track.parentElement.addEventListener('mouseleave', () => {
        autoTimer = setInterval(() => {
            if (currentIndex < maxIndex()) {
                currentIndex++;
            } else {
                currentIndex = 0;
            }
            updateSlider();
        }, 5000);
    });
}

// ===== CONTACT FORM =====
function initContactForm() {
    const form = $('#contactForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('تم إرسال رسالتك بنجاح! سنرد عليك قريباً ✨', 'success');
        form.reset();
    });
}

// ===== COUNTER ANIMATION =====
function animateCounters() {
    const counters = $$('.hero-stat-number, .about-value-number');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const text = el.textContent;
                const match = text.match(/(\d+)/);
                
                if (match) {
                    const target = parseInt(match[1]);
                    const suffix = text.replace(match[0], '');
                    const prefix = text.substring(0, text.indexOf(match[0]));
                    let current = 0;
                    const increment = Math.ceil(target / 60);
                    
                    const timer = setInterval(() => {
                        current += increment;
                        if (current >= target) {
                            current = target;
                            clearInterval(timer);
                        }
                        el.textContent = prefix + current + suffix;
                    }, 25);
                }
                
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });
    
    counters.forEach(c => observer.observe(c));
}

// ===== SMOOTH SCROLL FOR ANCHORS =====
function initSmoothScroll() {
    $$('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// ===== INITIALIZE EVERYTHING =====
document.addEventListener('DOMContentLoaded', () => {
    // Core
    initLoader();
    initHeader();
    initMobileNav();
    initThemeToggle();
    initBackToTop();
    initSmoothScroll();
    
    // Update cart badge
    Cart.updateBadge();
    
    // Page-specific
    loadFeaturedProducts();
    initProductsPage();
    initProductFilters();
    initProductDetail();
    initTestimonialsSwiper();
    initOrderPage();
    initContactForm();
    animateCounters();
});
