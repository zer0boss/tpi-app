// 全局变量
let currentTab = 'high-price';
let charts = {};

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

// 价位段映射
const SEGMENT_MAPPING = {
    'high-price': { value: 1, name: '高价烟', color: '#e74c3c' },
    'high-end': { value: 2, name: '高端烟', color: '#9b59b6' },
    'regular-class': { value: 3, name: '普一类', color: '#3498db' },
    'low-price': { value: 4, name: '低价烟', color: '#27ae60' }
};

// 初始化
window.addEventListener('load', () => {
    loadAllCategoryData();
});

// 切换选项卡
function switchTab(tabId) {
    // 更新按钮状态
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
    
    // 更新内容显示
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
    });
    document.getElementById(`${tabId}-tab`).classList.add('active');
    
    currentTab = tabId;
    
    // 如果图表还未加载，则加载
    if (!charts[tabId]) {
        loadCategoryData(tabId);
    } else {
        // 重新调整图表大小
        setTimeout(() => {
            charts[tabId].resize();
        }, 300);
    }
}

// 加载所有类别数据
async function loadAllCategoryData() {
    // 首先加载当前选中的标签
    await loadCategoryData(currentTab);
    
    // 然后异步加载其他标签的数据
    for (const tabId of Object.keys(SEGMENT_MAPPING)) {
        if (tabId !== currentTab) {
            setTimeout(() => loadCategoryData(tabId), 100);
        }
    }
}

// 加载特定类别的数据
async function loadCategoryData(tabId) {
    try {
        const segment = SEGMENT_MAPPING[tabId];
        if (!segment) return;
        
        // 加载该类别的产品数量
        const productsResponse = await axios.get(`${API_BASE_URL}/products`, {
            params: {
                comprehensive_price_segment: segment.value,
                limit: 1
            }
        });
        
        const productCount = productsResponse.data.total || 0;
        document.getElementById(`${tabId}-count`).textContent = `${productCount} 个`;
        
        // 加载价格历史数据 (这里需要创建新的API端点来获取分类价格指数)
        const indexData = await loadCategoryPriceIndex(segment.value);
        
        // 更新统计信息
        if (indexData && indexData.length > 0) {
            const latestIndex = indexData[indexData.length - 1];
            document.getElementById(`${tabId}-current`).textContent = latestIndex.index;
            document.getElementById(`${tabId}-updated`).textContent = new Date(latestIndex.date).toLocaleDateString('zh-CN');
        }
        
        // 渲染图表
        renderCategoryChart(tabId, indexData, segment);
        
    } catch (error) {
        console.error(`加载${tabId}数据失败:`, error);
        document.getElementById(`${tabId}-current`).textContent = 'N/A';
        document.getElementById(`${tabId}-count`).textContent = '0 个';
        document.getElementById(`${tabId}-updated`).textContent = '-';
    }
}

// 加载分类价格指数数据 (模拟数据，实际需要后端支持)
async function loadCategoryPriceIndex(segmentValue) {
    try {
        // 这里应该调用专门的分类价格指数API
        // 暂时使用模拟数据
        const startDate = new Date('2022-09-19');
        const endDate = new Date();
        const data = [];
        
        // 生成模拟的价格指数数据
        const daysDiff = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24));
        const baseIndex = 100;
        
        for (let i = 0; i <= daysDiff; i += 7) { // 每周一个数据点
            const currentDate = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
            
            // 根据不同类别生成不同的波动模式
            let indexValue = baseIndex;
            const timeRatio = i / daysDiff;
            
            switch (segmentValue) {
                case 1: // 高价烟 - 相对稳定，小幅上涨
                    indexValue = baseIndex + Math.sin(timeRatio * Math.PI * 4) * 5 + timeRatio * 15;
                    break;
                case 2: // 高端烟 - 温和波动
                    indexValue = baseIndex + Math.sin(timeRatio * Math.PI * 6) * 8 + timeRatio * 12;
                    break;
                case 3: // 普一类 - 较大波动
                    indexValue = baseIndex + Math.sin(timeRatio * Math.PI * 8) * 12 + timeRatio * 8;
                    break;
                case 4: // 低价烟 - 波动最大
                    indexValue = baseIndex + Math.sin(timeRatio * Math.PI * 10) * 15 + timeRatio * 5;
                    break;
            }
            
            // 添加随机噪声
            indexValue += (Math.random() - 0.5) * 3;
            
            data.push({
                date: currentDate.toISOString().split('T')[0],
                index: Math.round(indexValue * 100) / 100
            });
        }
        
        return data;
        
    } catch (error) {
        console.error('加载价格指数数据失败:', error);
        return [];
    }
}

// 渲染类别图表
function renderCategoryChart(tabId, data, segment) {
    const chartDom = document.getElementById(`${tabId}-chart`);
    
    // 如果图表已存在，先销毁
    if (charts[tabId]) {
        charts[tabId].dispose();
    }
    
    charts[tabId] = echarts.init(chartDom);
    
    if (!data || data.length === 0) {
        charts[tabId].setOption({
            title: {
                text: '暂无数据',
                left: 'center',
                top: 'middle',
                textStyle: {
                    color: '#999',
                    fontSize: 16
                }
            }
        });
        return;
    }
    
    const dates = data.map(item => item.date);
    const indices = data.map(item => item.index);
    
    const option = {
        title: {
            text: `${segment.name}价格指数走势`,
            left: 'center',
            textStyle: {
                color: '#333',
                fontSize: 18
            }
        },
        tooltip: {
            trigger: 'axis',
            formatter: function(params) {
                const param = params[0];
                return `日期: ${param.axisValue}<br/>${segment.name}指数: ${param.value}`;
            }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '15%',
            top: '15%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: dates,
            axisLabel: {
                rotate: 45,
                interval: Math.floor(dates.length / 8)
            }
        },
        yAxis: {
            type: 'value',
            name: '指数',
            axisLabel: { 
                formatter: '{value}' 
            },
            scale: true
        },
        dataZoom: [
            {
                type: 'inside',
                start: Math.max(0, 100 - (90 / data.length * 100)),
                end: 100
            },
            {
                type: 'slider',
                start: Math.max(0, 100 - (90 / data.length * 100)),
                end: 100,
                height: 20,
                bottom: 10
            }
        ],
        series: [{
            name: `${segment.name}指数`,
            type: 'line',
            data: indices,
            smooth: true,
            symbol: 'circle',
            symbolSize: 4,
            lineStyle: { 
                color: segment.color, 
                width: 3 
            },
            itemStyle: { 
                color: segment.color 
            },
            areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: segment.color.replace('rgb', 'rgba').replace(')', ', 0.3)') },
                    { offset: 1, color: segment.color.replace('rgb', 'rgba').replace(')', ', 0.1)') }
                ])
            }
        }]
    };
    
    charts[tabId].setOption(option);
    
    // 添加窗口大小变化监听
    window.addEventListener('resize', () => {
        if (charts[tabId]) {
            charts[tabId].resize();
        }
    });
}

// 页面卸载时清理资源
window.addEventListener('beforeunload', () => {
    Object.values(charts).forEach(chart => {
        if (chart) {
            chart.dispose();
        }
    });
});