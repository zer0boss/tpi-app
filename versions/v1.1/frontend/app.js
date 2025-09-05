// 全局变量
let currentPage = 1;
let currentProductId = null;
let currentSort = 'product_name';
let currentSearch = '';
let currentType = '';

// API基础URL - 动态获取当前主机
const API_BASE_URL = `${window.location.protocol}//${window.location.hostname}:5000/api`;

// 初始化
window.addEventListener('load', () => {
    loadDashboard();
    loadProducts();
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
    try {
        const params = {
            page: currentPage,
            limit: 20,
            sort_by: currentSort,
            search: currentSearch
        };
        
        if (currentType) {
            params.type = currentType;
        }
        
        const response = await axios.get(`${API_BASE_URL}/products`, { params });
        const data = response.data;
        
        displayProducts(data.products);
        updatePagination(data.total, data.page, data.limit);
        
    } catch (error) {
        console.error('加载产品数据失败:', error);
        document.getElementById('productsTable').innerHTML = 
            '<div class="loading">加载失败，请稍后重试</div>';
    }
}

// 显示产品列表
function displayProducts(products) {
    const table = document.getElementById('productsTable');
    
    if (products.length === 0) {
        table.innerHTML = '<div class="loading">没有找到产品</div>';
        return;
    }
    
    let html = `
        <div class="product-item header">
            <div>产品名称</div>
            <div>最新价</div>
            <div>批发价</div>
            <div>涨跌</div>
        </div>
    `;
    
    products.forEach(product => {
        const priceClass = product.bili > 0 ? 'up' : product.bili < 0 ? 'down' : 'neutral';
        const priceSymbol = product.bili > 0 ? '+' : '';
        
        // 检查是否为倒挂品规（市场价低于批发价）
        const isInverted = product.current_price < product.guide_price;
        const nameClass = isInverted ? 'inverted' : '';
        
        html += `
            <div class="product-item" onclick="showChart('${product.product_id}', '${product.product_name}')">
                <div class="${nameClass}">${product.product_name}</div>
                <div class="price">¥${product.current_price}</div>
                <div>¥${product.guide_price}</div>
                <div class="${priceClass}">${priceSymbol}${product.bili}</div>
            </div>
        `;
    });
    
    table.innerHTML = html;
}

// 更新分页
function updatePagination(total, page, limit) {
    const totalPages = Math.ceil(total / limit);
    document.getElementById('pageInfo').textContent = `第${page}页/共${totalPages}页`;
    
    document.getElementById('prevBtn').disabled = page <= 1;
    document.getElementById('nextBtn').disabled = page >= totalPages;
}

// 分页控制
function changePage(direction) {
    currentPage += direction;
    if (currentPage < 1) currentPage = 1;
    loadProducts();
}

// 搜索功能
function searchProducts() {
    currentSearch = document.getElementById('searchInput').value;
    currentPage = 1;
    loadProducts();
}

// 清除搜索
function clearSearch() {
    document.getElementById('searchInput').value = '';
    currentSearch = '';
    currentPage = 1;
    loadProducts();
}

// 排序功能
function sortProducts() {
    currentSort = document.getElementById('sortSelect').value;
    currentPage = 1;
    loadProducts();
}

// 筛选功能
function filterByType() {
    currentType = document.getElementById('typeFilter').value;
    currentPage = 1;
    loadProducts();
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

// 全局变量存储图表实例和价格数据
let currentChart = null;
let currentPriceData = null;

// 渲染图表
function renderChart(history, productName) {
    const chartDom = document.getElementById('priceChart');
    if (currentChart) {
        currentChart.dispose();
    }
    currentChart = echarts.init(chartDom);
    currentPriceData = history;
    
    const dates = history.map(item => item.money_day);
    const prices = history.map(item => item.money);
    const wholesalePrice = history.length > 0 ? history[0].guide_price : 0;
    const retailPrice = history.length > 0 ? history[0].trade_price : 0;
    
    // 计算当前显示的数据范围
    const displayDays = Math.min(1095, history.length); // 最大3年
    const startIndex = Math.max(0, history.length - displayDays);
    const displayDates = dates.slice(startIndex);
    const displayPrices = prices.slice(startIndex);
    
    // 更新显示范围提示
    updateRangeInfo(history.length, displayDays);
    
    const option = {
        title: {
            text: `${productName} - 价格走势`,
            left: 'center'
        },
        legend: {
            data: ['市场价格', '批发价格'],
            top: 30
        },
        tooltip: {
            trigger: 'axis',
            formatter: function(params) {
                let result = `日期: ${params[0].axisValue}<br/>`;
                params.forEach(param => {
                    if (param.seriesName === '市场价格') {
                        result += `${param.seriesName}: ¥${param.value}<br/>`;
                    } else if (param.seriesName === '批发价格') {
                        result += `${param.seriesName}: ¥${param.value}<br/>`;
                    }
                });
                return result;
            }
        },
        xAxis: {
            type: 'category',
            data: displayDates,
            axisLabel: {
                rotate: 45,
                interval: Math.floor(displayDates.length / 10) // 自动调整标签密度
            },
            scale: true
        },
        yAxis: {
            type: 'value',
            name: '价格(¥)',
            axisLabel: {
                formatter: '¥{value}'
            },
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
                lineStyle: {
                    color: '#667eea',
                    width: 3
                },
                itemStyle: {
                    color: '#667eea'
                },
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
                lineStyle: {
                    color: '#ff9800',
                    width: 2,
                    type: 'dashed'
                },
                itemStyle: {
                    color: '#ff9800'
                },
                symbol: 'none',
                z: 10,
                show: document.getElementById('showWholesale').checked
            },
        ],
        grid: {
            left: '10%',
            right: '5%',
            bottom: '15%',
            containLabel: true
        }
    };
    
    currentChart.setOption(option);
    
    // 键盘事件监听
    document.addEventListener('keydown', (e) => {
        if (document.activeElement === document.body) {
            const zoom = currentChart.getOption().dataZoom[0];
            let start = zoom.start;
            let end = zoom.end;
            
            switch(e.key) {
                case 'ArrowUp':
                case 'ArrowLeft':
                    // 放大 - 减少显示天数
                    start = Math.min(start + 5, end - 5);
                    break;
                case 'ArrowDown':
                case 'ArrowRight':
                    // 缩小 - 增加显示天数
                    start = Math.max(start - 5, 0);
                    break;
                case 'Home':
                    // 重置到默认3年
                    start = Math.max(0, 100 - (1095 / history.length * 100));
                    end = 100;
                    break;
            }
            
            myChart.setOption({
                dataZoom: [
                    { start, end },
                    { start, end }
                ]
            });
            
            const currentDays = Math.round((end - start) / 100 * history.length);
            updateRangeInfo(history.length, currentDays);
        }
    });
    
    // 数据缩放事件监听
    currentChart.on('dataZoom', function(params) {
        const zoom = currentChart.getOption().dataZoom[0];
        const currentDays = Math.round((zoom.end - zoom.start) / 100 * history.length);
        updateRangeInfo(history.length, currentDays);
    });
    
    // 响应式调整
    window.addEventListener('resize', () => {
        currentChart.resize();
    });
    
    // 键盘事件监听
    document.addEventListener('keydown', (e) => {
        if (document.activeElement === document.body && currentChart) {
            const zoom = currentChart.getOption().dataZoom[0];
            let start = zoom.start;
            let end = zoom.end;
            
            switch(e.key) {
                case 'ArrowUp':
                case 'ArrowLeft':
                    start = Math.min(start + 5, end - 5);
                    break;
                case 'ArrowDown':
                case 'ArrowRight':
                    start = Math.max(start - 5, 0);
                    break;
                case 'Home':
                    start = Math.max(0, 100 - (1095 / history.length * 100));
                    end = 100;
                    break;
            }
            
            currentChart.setOption({
                dataZoom: [
                    { start, end },
                    { start, end }
                ]
            });
            
            const currentDays = Math.round((end - start) / 100 * history.length);
            updateRangeInfo(history.length, currentDays);
        }
    });
    
    // 数据缩放事件监听
    currentChart.on('dataZoom', function(params) {
        const zoom = currentChart.getOption().dataZoom[0];
        const currentDays = Math.round((zoom.end - zoom.start) / 100 * history.length);
        updateRangeInfo(history.length, currentDays);
    });
}

// 更新价格线显示
function updatePriceLines() {
    if (currentChart && currentPriceData) {
        const showWholesale = document.getElementById('showWholesale').checked;
        
        currentChart.setOption({
            series: [
                {}, // 市场价格保持不变
                { show: showWholesale }
            ]
        });
    }
}

// 初始化复选框事件监听
document.addEventListener('DOMContentLoaded', () => {
    // 确保复选框初始状态正确
    const showWholesaleCheckbox = document.getElementById('showWholesale');
    const showRetailCheckbox = document.getElementById('showRetail');
    
    if (showWholesaleCheckbox) {
        showWholesaleCheckbox.addEventListener('change', updatePriceLines);
    }
    if (showRetailCheckbox) {
        showRetailCheckbox.addEventListener('change', updatePriceLines);
    }
});

// 更新范围信息显示
function updateRangeInfo(totalDays, displayDays) {
    let rangeText = '';
    if (displayDays <= 7) {
        rangeText = '最近一周';
    } else if (displayDays <= 30) {
        rangeText = '最近一个月';
    } else if (displayDays <= 90) {
        rangeText = '最近三个月';
    } else if (displayDays <= 180) {
        rangeText = '最近半年';
    } else if (displayDays <= 365) {
        rangeText = '最近一年';
    } else if (displayDays <= 730) {
        rangeText = '最近两年';
    } else if (displayDays <= 1095) {
        rangeText = '最近三年';
    } else {
        rangeText = `全部 ${totalDays} 天数据`;
    }
    
    document.getElementById('currentRange').textContent = rangeText;
}

// 确保复选框事件监听
setTimeout(() => {
    const showWholesaleCheckbox = document.getElementById('showWholesale');
    
    if (showWholesaleCheckbox) {
        showWholesaleCheckbox.addEventListener('change', updatePriceLines);
    }
}, 500);

// 移除updateChart函数，改用交互式缩放
function updateChart() {
    // 此函数已不需要，交互式缩放由ECharts内部处理
    if (currentProductId) {
        showChart(currentProductId, '当前产品');
    }
}

// 更新图表
function updateChart() {
    // 此函数已不需要，交互式缩放由ECharts内部处理
    if (currentProductId) {
        showChart(currentProductId, '当前产品');
    }
}

// 键盘事件监听
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && document.activeElement === document.getElementById('searchInput')) {
        searchProducts();
    }
});

// 自动刷新数据
setInterval(() => {
    loadDashboard();
    if (!currentSearch && !currentType) {
        loadProducts();
    }
}, 30000); // 每30秒刷新一次