// 全局变量
let currentProductId = null;
let currentSort = 'product_name';
let currentSortOrder = 'ASC';
let currentSearch = '';
let isLoading = false;

// Filter state
let currentFilters = {
    type: '',
    manufacturer: '',
    is_distributor: '',
    price_segment: '',
    comprehensive_price_segment: '',
    min_price: '',
    max_price: ''
};

// API基础URL - 智能识别环境
function getApiBaseUrl() {
    const hostname = window.location.hostname;
    const port = window.location.port;
    
    if (hostname === 'www.zeroboss.top') {
        return `${window.location.protocol}//www.zeroboss.top:${port}/api`;
    } else if (hostname === '192.168.1.68') {
        return `${window.location.protocol}//192.168.1.68:5000/api`;
    } else if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return `${window.location.protocol}//${hostname}:5000/api`;
    } else {
        return `${window.location.protocol}//${hostname}:5000/api`;
    }
}

const API_BASE_URL = getApiBaseUrl();

// 初始化
window.addEventListener('load', () => {
    // Initialize dynamic background
    initializeDynamicBackground();
    
    loadDashboard();
    loadProducts();
    loadPriceIndex();
    loadManufacturers();
    
    // Add event listeners for price segment checkboxes
    const priceSegmentCheckboxes = document.querySelectorAll('#priceSegmentFilter input[type="checkbox"]');
    priceSegmentCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });
    
    // Initialize sort order button
    const sortOrderBtn = document.getElementById('sortOrderBtn');
    sortOrderBtn.title = '当前：正序排列';
    
    // Add background animation toggle control
    const animationToggle = document.getElementById('backgroundAnimationToggle');
    if (animationToggle) {
        animationToggle.addEventListener('change', toggleBackgroundAnimation);
        
        // Load saved preference
        const savedPreference = localStorage.getItem('backgroundAnimationEnabled');
        if (savedPreference !== null) {
            animationToggle.checked = savedPreference === 'true';
            toggleBackgroundAnimation();
        }
    }
});

// Toggle background animation
function toggleBackgroundAnimation() {
    const toggle = document.getElementById('backgroundAnimationToggle');
    const backgroundContainer = document.getElementById('dynamic-background');
    
    if (!toggle || !backgroundContainer) return;
    
    const isEnabled = toggle.checked;
    
    // Save preference
    localStorage.setItem('backgroundAnimationEnabled', isEnabled.toString());
    
    if (isEnabled) {
        // Enable animation
        backgroundContainer.style.display = 'block';
        backgroundContainer.style.opacity = '0.15';
        
        // Restart animations if they were stopped
        if (!window.backgroundAnimations) {
            setTimeout(() => addRandomBackgroundAnimation(), 500);
        }
    } else {
        // Disable animation
        backgroundContainer.style.opacity = '0';
        
        // Clear all animations
        if (window.backgroundAnimations) {
            if (window.backgroundAnimations.wave) {
                clearInterval(window.backgroundAnimations.wave);
            }
            if (window.backgroundAnimations.scheduler) {
                clearInterval(window.backgroundAnimations.scheduler);
            }
            window.backgroundAnimations = null;
        }
        
        // Hide after fade out
        setTimeout(() => {
            if (!toggle.checked) {
                backgroundContainer.style.display = 'none';
            }
        }, 500);
    }
}

// Initialize dynamic background animation
function initializeDynamicBackground() {
    const backgroundContainer = document.getElementById('dynamic-background');
    if (backgroundContainer && window.BackgroundBoxes) {
        // Create custom background boxes with reduced grid size for performance
        const customBoxes = new window.BackgroundBoxes(backgroundContainer);
        
        // Override default settings for main page
        customBoxes.rows = 80;  // Reduced for performance
        customBoxes.cols = 60;  // Reduced for performance
        
        // Custom color palette for main page (more subtle)
        customBoxes.colors = [
            'rgba(255, 255, 255, 0.1)',
            'rgba(255, 255, 255, 0.15)',
            'rgba(255, 255, 255, 0.2)',
            'rgba(125, 211, 252, 0.1)',
            'rgba(147, 197, 253, 0.1)',
            'rgba(165, 180, 252, 0.1)',
        ];
        
        // Reinitialize with custom settings
        customBoxes.init();
        
        // Add automatic random animation
        addRandomBackgroundAnimation();
    }
}

// Add automatic random animation to background
function addRandomBackgroundAnimation() {
    // Wave animation - creates moving waves across the background
    let waveAnimationId;
    function createWaveAnimation() {
        const backgroundCells = document.querySelectorAll('.dynamic-background .box-cell');
        if (backgroundCells.length === 0) return;
        
        const rows = Math.sqrt(backgroundCells.length / 1.5); // Approximate grid rows
        const cols = backgroundCells.length / rows; // Approximate grid cols
        
        let wave = 0;
        waveAnimationId = setInterval(() => {
            // Create wave effect
            for (let i = 0; i < Math.min(cols / 8, 10); i++) {
                const waveIndex = ((wave + i * 3) % Math.floor(cols)) * Math.floor(rows) + Math.floor(Math.random() * rows);
                const cell = backgroundCells[waveIndex];
                
                if (cell) {
                    cell.style.backgroundColor = `rgba(${125 + Math.random() * 130}, ${211 + Math.random() * 44}, 252, 0.${1 + Math.floor(Math.random() * 2)})`;
                    cell.style.boxShadow = '0 0 8px rgba(125, 211, 252, 0.4)';
                    
                    setTimeout(() => {
                        cell.style.backgroundColor = 'transparent';
                        cell.style.boxShadow = 'none';
                    }, 800 + Math.random() * 400);
                }
            }
            wave = (wave + 1) % cols;
        }, 150);
    }
    
    // Random sparkle animation
    function createSparkleAnimation() {
        const backgroundCells = document.querySelectorAll('.dynamic-background .box-cell');
        if (backgroundCells.length === 0) return;
        
        const numCells = Math.floor(Math.random() * 6) + 2; // 2-7 cells
        for (let i = 0; i < numCells; i++) {
            setTimeout(() => {
                const randomIndex = Math.floor(Math.random() * backgroundCells.length);
                const cell = backgroundCells[randomIndex];
                
                if (cell) {
                    // Sparkle effect with white
                    cell.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                    cell.style.boxShadow = '0 0 12px rgba(255, 255, 255, 0.6)';
                    
                    setTimeout(() => {
                        cell.style.backgroundColor = 'transparent';
                        cell.style.boxShadow = 'none';
                    }, 1200);
                }
            }, i * 200);
        }
    }
    
    // Pulse animation for groups of cells
    function createPulseAnimation() {
        const backgroundCells = document.querySelectorAll('.dynamic-background .box-cell');
        if (backgroundCells.length === 0) return;
        
        // Create a pulse in a circular pattern
        const centerIndex = Math.floor(Math.random() * backgroundCells.length);
        const centerCell = backgroundCells[centerIndex];
        
        if (centerCell) {
            const pulseRadius = 3 + Math.floor(Math.random() * 4); // 3-6 cells radius
            
            // Find nearby cells (simplified approximation)
            for (let i = Math.max(0, centerIndex - pulseRadius * 10); 
                 i < Math.min(backgroundCells.length, centerIndex + pulseRadius * 10); 
                 i += Math.floor(Math.random() * 3) + 1) {
                
                const cell = backgroundCells[i];
                if (cell) {
                    const delay = Math.abs(i - centerIndex) * 50;
                    setTimeout(() => {
                        cell.style.backgroundColor = 'rgba(147, 197, 253, 0.15)';
                        cell.style.transform = 'scale(1.1)';
                        
                        setTimeout(() => {
                            cell.style.backgroundColor = 'transparent';
                            cell.style.transform = 'scale(1)';
                        }, 600);
                    }, delay);
                }
            }
        }
    }
    
    // Start wave animation immediately
    setTimeout(createWaveAnimation, 1000);
    
    // Schedule different animation types
    const animationScheduler = setInterval(() => {
        const animationType = Math.random();
        
        if (animationType < 0.4) {
            createSparkleAnimation();
        } else if (animationType < 0.7) {
            createPulseAnimation();
        }
        // Wave animation runs continuously
        
    }, 3000 + Math.random() * 4000); // Every 3-7 seconds
    
    // Store animation IDs for cleanup if needed
    window.backgroundAnimations = {
        wave: waveAnimationId,
        scheduler: animationScheduler
    };
}

// 加载生产企业列表
async function loadManufacturers() {
    try {
        const response = await axios.get(`${API_BASE_URL}/manufacturers`);
        const manufacturers = response.data;
        const optionsContainer = document.getElementById('manufacturerOptions');
        
        // Clear existing options
        optionsContainer.innerHTML = '';
        
        // Add control buttons
        const controlsDiv = document.createElement('div');
        controlsDiv.className = 'multiselect-controls';
        controlsDiv.innerHTML = `
            <button type="button" onclick="selectAllManufacturers()" class="control-btn">全选</button>
            <button type="button" onclick="clearAllManufacturers()" class="control-btn">清空</button>
            <button type="button" onclick="invertAllManufacturers()" class="control-btn">反选</button>
        `;
        optionsContainer.appendChild(controlsDiv);
        
        // Add manufacturers as checkboxes
        manufacturers.forEach(manufacturer => {
            const option = document.createElement('div');
            option.className = 'multiselect-option';
            option.innerHTML = `
                <input type="checkbox" value="${manufacturer}" onchange="updateManufacturerSelection()">
                <span>${manufacturer}</span>
            `;
            optionsContainer.appendChild(option);
        });
    } catch (error) {
        console.error('加载生产企业失败:', error);
    }
}

// 切换生产企业下拉框显示状态
function toggleManufacturerDropdown() {
    const dropdown = document.getElementById('manufacturerFilter');
    const display = dropdown.querySelector('.multiselect-display');
    const options = dropdown.querySelector('.multiselect-options');
    
    const isActive = display.classList.contains('active');
    
    if (isActive) {
        display.classList.remove('active');
        options.classList.remove('show');
    } else {
        display.classList.add('active');
        options.classList.add('show');
    }
}

// 更新生产企业选择状态
function updateManufacturerSelection() {
    const checkboxes = document.querySelectorAll('#manufacturerOptions input[type="checkbox"]:checked');
    const selectedText = document.querySelector('#manufacturerFilter .selected-text');
    
    if (checkboxes.length === 0) {
        selectedText.textContent = '全部';
    } else if (checkboxes.length === 1) {
        selectedText.textContent = checkboxes[0].nextElementSibling.textContent;
    } else {
        selectedText.textContent = `已选择 ${checkboxes.length} 个企业`;
    }
    
    applyFilters();
}

// 全选生产企业
function selectAllManufacturers() {
    const checkboxes = document.querySelectorAll('#manufacturerOptions input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.checked = true;
    });
    updateManufacturerSelection();
}

// 反选生产企业
function deselectAllManufacturers() {
    const checkboxes = document.querySelectorAll('#manufacturerOptions input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
    updateManufacturerSelection();
}

// 清空所有选择（别名）
function clearAllManufacturers() {
    deselectAllManufacturers();
}

// 反选所有生产企业（反转选择状态）
function invertAllManufacturers() {
    const checkboxes = document.querySelectorAll('#manufacturerOptions input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.checked = !checkbox.checked;
    });
    updateManufacturerSelection();
}

// 点击外部关闭下拉框
document.addEventListener('click', function(event) {
    const dropdown = document.getElementById('manufacturerFilter');
    if (dropdown && !dropdown.contains(event.target)) {
        const display = dropdown.querySelector('.multiselect-display');
        const options = dropdown.querySelector('.multiselect-options');
        display.classList.remove('active');
        options.classList.remove('show');
    }
});

// 仪表盘数据
async function loadDashboard() {
    try {
        const response = await axios.get(`${API_BASE_URL}/dashboard`);
        const data = response.data;
        
        document.getElementById('totalProducts').textContent = data.total_products;
        document.getElementById('invertedProducts').textContent = data.inverted_products;
        
        if (data.recent_changes && data.recent_changes.length > 0) {
            const lastUpdate = new Date(data.recent_changes[0].updated_at);
            document.getElementById('lastUpdate').textContent = lastUpdate.toLocaleString('zh-CN');
        }
    } catch (error) {
        console.error('加载仪表盘数据失败:', error);
    }
}

// 加载产品列表
async function loadProducts() {
    if (isLoading) return;
    isLoading = true;

    try {
        const params = {
            limit: 10000, // Load all products at once
            sort_by: currentSort,
            sort_order: currentSortOrder,
            search: currentSearch,
            ...currentFilters
        };
        
        const response = await axios.get(`${API_BASE_URL}/products`, { params });
        const data = response.data;
        
        if (data.products.length > 0) {
            displayProducts(data.products);
        } else {
            document.getElementById('productsTable').innerHTML = '<div class="loading">没有找到产品</div>';
            updateFilterStats(0, 0);
        }
        
    } catch (error) {
        console.error('加载产品数据失败:', error);
        document.getElementById('productsTable').innerHTML = 
            '<div class="loading">加载失败，请稍后重试</div>';
    } finally {
        isLoading = false;
    }
}

// 显示产品列表
function displayProducts(products) {
    const table = document.getElementById('productsTable');
    
    // Create header and clear existing content
    table.innerHTML = `
        <div class="product-item header">
            <div>产品名称</div>
            <div>最新价</div>
            <div>涨跌</div>
            <div>批发价</div>
        </div>
    `;
    
    let html = '';
    let premiumCount = 0;
    
    products.forEach(product => {
        const priceClass = product.bili > 0 ? 'up' : product.bili < 0 ? 'down' : 'neutral';
        const priceSymbol = product.bili > 0 ? '+' : '';
        const isInverted = product.current_price < product.guide_price;
        const nameClass = isInverted ? 'inverted' : '';
        
        // Count premium products (current price > guide price)
        if (product.current_price > product.guide_price) {
            premiumCount++;
        }
        
        html += `
            <div class="product-item" onclick="showChart('${product.product_id}', '${product.product_name}')">
                <div class="${nameClass}">${product.product_name}</div>
                <div class="price">¥${product.current_price}</div>
                <div class="${priceClass}">${priceSymbol}${product.bili}</div>
                <div>¥${product.guide_price}</div>
            </div>
        `;
    });
    
    table.insertAdjacentHTML('beforeend', html);
    
    // Update statistics
    updateFilterStats(products.length, premiumCount);
}

// Update filter statistics display
function updateFilterStats(productCount, premiumCount) {
    document.getElementById('productCount').textContent = `${productCount} 个产品`;
    document.getElementById('premiumCount').textContent = `溢价 ${premiumCount} 个`;
}



function resetAndLoad() {
    const table = document.getElementById('productsTable');
    table.innerHTML = '<div class="loading">加载中...</div>';
    // Reset statistics
    updateFilterStats(0, 0);
    loadProducts();
}

// 搜索功能
function searchProducts() {
    currentSearch = document.getElementById('searchInput').value;
    resetAndLoad();
}

// 清除搜索
function clearSearch() {
    document.getElementById('searchInput').value = '';
    currentSearch = '';
    resetAndLoad();
}

// 排序功能
function sortProducts() {
    currentSort = document.getElementById('sortSelect').value;
    resetAndLoad();
}

// 切换排序方向
function toggleSortOrder() {
    const btn = document.getElementById('sortOrderBtn');
    const arrow = btn.querySelector('.sort-arrow');
    
    if (currentSortOrder === 'ASC') {
        currentSortOrder = 'DESC';
        arrow.textContent = '↓';
        btn.title = '当前：倒序排列';
    } else {
        currentSortOrder = 'ASC';
        arrow.textContent = '↑';
        btn.title = '当前：正序排列';
    }
    
    resetAndLoad();
}

// 应用筛选
function applyFilters() {
    currentFilters.type = document.getElementById('typeFilter').value;
    
    // Handle multiple manufacturer selection
    const checkedManufacturers = [];
    const manufacturerCheckboxes = document.querySelectorAll('#manufacturerOptions input[type="checkbox"]:checked');
    manufacturerCheckboxes.forEach(checkbox => {
        checkedManufacturers.push(checkbox.value);
    });
    currentFilters.manufacturer = checkedManufacturers.join(',');
    
    currentFilters.is_distributor = document.getElementById('distributorFilter').value;
    
    // Handle multiple price segment selection
    const checkedSegments = [];
    const priceSegmentCheckboxes = document.querySelectorAll('#priceSegmentFilter input[type="checkbox"]:checked');
    priceSegmentCheckboxes.forEach(checkbox => {
        checkedSegments.push(checkbox.value);
    });
    currentFilters.price_segment = checkedSegments.join(',');
    
    // Handle comprehensive price segment selection
    currentFilters.comprehensive_price_segment = document.getElementById('comprehensiveSegmentFilter').value;
    
    currentFilters.min_price = document.getElementById('minPrice').value;
    currentFilters.max_price = document.getElementById('maxPrice').value;
    resetAndLoad();
}

// 显示价格走势图
async function showChart(productId, productName) {
    try {
        const response = await axios.get(`${API_BASE_URL}/products/${productId}/price-history`);
        const history = response.data.history;
        
        if (history.length === 0) {
            alert('暂无价格历史数据');
            return;
        }
        
        renderChart(history, productName);
        
    } catch (error) {
        console.error('加载价格历史失败:', error);
        alert('加载价格历史失败');
    }
}

let currentChart = null;
let currentPriceData = null;

function renderChart(history, productName) {
    const chartDom = document.getElementById('priceChart');
    if (currentChart) {
        currentChart.dispose();
    }
    currentChart = echarts.init(chartDom);
    currentPriceData = history;
    
    const historyWithChange = history.map((item, index) => {
        if (index === 0) return { ...item, price_change: 0 };
        const change = (item.money - history[index - 1].money).toFixed(2);
        return { ...item, price_change: parseFloat(change) };
    });

    const dates = historyWithChange.map(item => item.money_day);
    const prices = historyWithChange.map(item => item.money);
    const wholesalePrice = historyWithChange.length > 0 ? historyWithChange[0].guide_price : 0;
    
    const displayDays = Math.min(1095, historyWithChange.length);
    const startIndex = Math.max(0, historyWithChange.length - displayDays);
    const displayDates = dates.slice(startIndex);
    const displayPrices = prices.slice(startIndex);
    
    updateRangeInfo(historyWithChange.length, displayDays);
    
    const option = {
        title: { text: `${productName} - 价格走势`, left: 'center' },
        legend: { data: ['市场价格', '批发价格'], top: 30 },
        tooltip: {
            trigger: 'axis',
            formatter: (params) => {
                let result = `日期: ${params[0].axisValue}<br/>`;
                const dataIndex = params[0].dataIndex;
                const dailyData = historyWithChange[startIndex + dataIndex];
                
                params.forEach(param => {
                    if (param.seriesName === '市场价格') {
                        result += `市场价格: ¥${param.value}<br/>`;
                    }
                });

                if (dailyData && dailyData.price_change !== undefined) {
                    const change = dailyData.price_change;
                    const priceClass = change > 0 ? 'up' : change < 0 ? 'down' : 'neutral';
                    const priceSymbol = change > 0 ? '+' : '';
                    result += `涨跌: <span class="${priceClass}">${priceSymbol}${change}</span>`;
                }
                
                return result;
            }
        },
        xAxis: {
            type: 'category',
            data: displayDates,
            axisLabel: { rotate: 45, interval: Math.floor(displayDates.length / 10) },
            scale: true
        },
        yAxis: {
            type: 'value',
            name: '价格(¥)',
            axisLabel: { formatter: '¥{value}' },
            scale: true
        },
        dataZoom: [
            {
                type: 'inside',
                start: Math.max(0, 100 - (displayDays / history.length * 100)),
                end: 100,
                zoomOnMouseWheel: true,
                moveOnMouseMove: true,
                moveOnMouseWheel: true
            },
            {
                type: 'slider',
                start: Math.max(0, 100 - (displayDays / history.length * 100)),
                end: 100,
                height: 20,
                bottom: 10
            }
        ],
        series: [
            {
                name: '市场价格',
                data: displayPrices,
                type: 'line',
                smooth: true,
                symbol: 'circle',
                symbolSize: 4,
                lineStyle: { color: '#667eea', width: 3 },
                itemStyle: { color: '#667eea' },
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(102, 126, 234, 0.3)' },
                        { offset: 1, color: 'rgba(102, 126, 234, 0.1)' }
                    ])
                }
            },
            {
                name: '批发价格',
                type: 'line',
                data: displayDates.map(() => wholesalePrice),
                lineStyle: { color: '#ff9800', width: 2, type: 'dashed' },
                itemStyle: { color: '#ff9800' },
                symbol: 'none',
                z: 10,
                show: document.getElementById('showWholesale').checked
            },
        ],
        grid: { left: '10%', right: '5%', bottom: '15%', containLabel: true }
    };
    
    currentChart.setOption(option);
    
    currentChart.on('dataZoom', function() {
        const zoom = currentChart.getOption().dataZoom[0];
        const currentDays = Math.round((zoom.end - zoom.start) / 100 * history.length);
        updateRangeInfo(history.length, currentDays);
    });
    
    window.addEventListener('resize', () => { currentChart.resize(); });
}

function updatePriceLines() {
    if (currentChart) {
        currentChart.setOption({
            series: [{}, { show: document.getElementById('showWholesale').checked }]
        });
    }
}

function updateRangeInfo(totalDays, displayDays) {
    let rangeText = '';
    if (displayDays <= 7) rangeText = '最近一周';
    else if (displayDays <= 30) rangeText = '最近一个月';
    else if (displayDays <= 90) rangeText = '最近三个月';
    else if (displayDays <= 180) rangeText = '最近半年';
    else if (displayDays <= 365) rangeText = '最近一年';
    else if (displayDays <= 730) rangeText = '最近两年';
    else if (displayDays <= 1095) rangeText = '最近三年';
    else rangeText = `全部 ${totalDays} 天数据`;
    document.getElementById('currentRange').textContent = rangeText;
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && document.activeElement === document.getElementById('searchInput')) {
        searchProducts();
    }
});

setInterval(() => {
    loadDashboard();
    if (!currentSearch && Object.values(currentFilters).every(v => !v)) {
        loadProducts();
    }
}, 30000);

let priceIndexChart = null;
async function loadPriceIndex() {
    try {
        const response = await axios.get(`${API_BASE_URL}/price-index`);
        const data = response.data;

        if (data.latest_index) {
            document.getElementById('priceIndex').textContent = data.latest_index.index;
        }
        if (data.history) {
            renderPriceIndexChart(data.history);
        }
    } catch (error) {
        console.error('加载价格指数数据失败:', error);
        document.getElementById('priceIndex').textContent = 'N/A';
    }
}

function renderPriceIndexChart(history) {
    const chartDom = document.getElementById('priceIndexChart');
    if (priceIndexChart) priceIndexChart.dispose();
    priceIndexChart = echarts.init(chartDom);

    const dates = history.map(item => item.date);
    const indices = history.map(item => item.index);

    const option = {
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: dates },
        yAxis: { type: 'value', name: '指数', scale: true },
        dataZoom: [
            { type: 'inside', start: 0, end: 100 }, 
            { type: 'slider', height: 20, bottom: 10 }
        ],
        series: [{
            name: '价格指数',
            data: indices,
            type: 'line',
            smooth: true,
            lineStyle: { color: '#faad14', width: 3 },
            itemStyle: { color: '#faad14' },
            areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: 'rgba(250, 173, 20, 0.3)' }, 
                    { offset: 1, color: 'rgba(250, 173, 20, 0.1)' }
                ])
            }
        }],
        grid: { left: '10%', right: '5%', bottom: '15%', containLabel: true }
    };

    priceIndexChart.setOption(option);
    window.addEventListener('resize', () => { priceIndexChart.resize(); });
}
