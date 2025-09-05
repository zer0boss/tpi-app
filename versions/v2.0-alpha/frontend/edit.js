document.addEventListener('DOMContentLoaded', () => {
    const API_BASE_URL = 'http://127.0.0.1:5000/api';

    let currentSearch = '';
    let selectedProductId = null;
    let allProducts = []; // Cache for all products

    const productList = document.getElementById('product-list');
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const editForm = document.getElementById('edit-form');

    async function loadAllProducts() {
        try {
            const response = await axios.get(`${API_BASE_URL}/products`, {
                params: {
                    limit: 1000, // A large number to get all products
                    show_inactive: '1'
                }
            });
            allProducts = response.data.products;
            renderProductList();
        } catch (error) {
            console.error('Failed to load products:', error);
            productList.innerHTML = '<li>加载失败</li>';
        }
    }

    function renderProductList() {
        const filteredProducts = allProducts.filter(p => 
            p.product_name.toLowerCase().includes(currentSearch.toLowerCase())
        );

        productList.innerHTML = '';
        filteredProducts.forEach(product => {
            const item = document.createElement('div');
            item.className = 'product-item';
            item.textContent = product.product_name;
            item.dataset.id = product.id;

            if (!product.is_active) {
                item.classList.add('inactive');
            }
            
            if (product.id === selectedProductId) {
                item.classList.add('active');
            }

            item.addEventListener('click', () => {
                selectedProductId = product.id;
                loadProductDetails(product.id);
                document.querySelectorAll('.product-item').forEach(el => el.classList.remove('active'));
                item.classList.add('active');
            });
            productList.appendChild(item);
        });
    }

    async function loadProductDetails(productId) {
        try {
            const response = await axios.get(`${API_BASE_URL}/products/${productId}`);
            const product = response.data;
            
            // Populate form
            document.getElementById('product-name').value = product.product_name || '';
            document.getElementById('guide-price').value = product.guide_price || '';
            document.getElementById('trade-price').value = product.trade_price || '';
            document.getElementById('product-type').value = product.type || '1';
            document.getElementById('manufacturer').value = product.manufacturer || '';
            document.getElementById('company-code').value = product.company_code || '';
            document.getElementById('is-active').checked = !!product.is_active;
            document.getElementById('is-distributor').checked = !!product.is_distributor;
            document.getElementById('price-segment').value = product.price_segment || '';

        } catch (error) {
            console.error('Failed to load product details:', error);
            alert('加载商品详情失败');
        }
    }

    const saveStatus = document.getElementById('save-status');

    let autoSaveTimer = null;

    async function saveChanges() {
        if (!selectedProductId) return;

        saveStatus.textContent = '保存中...';
        
        const formData = {
            product_name: document.getElementById('product-name').value,
            type: document.getElementById('product-type').value,
            manufacturer: document.getElementById('manufacturer').value,
            company_code: document.getElementById('company-code').value,
            price_segment: document.getElementById('price-segment').value || null,
            is_active: document.getElementById('is-active').checked ? 1 : 0,
            is_distributor: document.getElementById('is-distributor').checked ? 1 : 0
        };

        const guidePrice = document.getElementById('guide-price').value;
        if (guidePrice && !isNaN(parseFloat(guidePrice))) {
            formData.guide_price = parseFloat(guidePrice);
        }

        const tradePrice = document.getElementById('trade-price').value;
        if (tradePrice && !isNaN(parseFloat(tradePrice))) {
            formData.trade_price = parseFloat(tradePrice);
        }

        try {
            await axios.put(`${API_BASE_URL}/products/${selectedProductId}`, formData);
            saveStatus.textContent = `已于 ${new Date().toLocaleTimeString()} 保存`;
            
            // Update local cache to reflect changes immediately
            const productIndex = allProducts.findIndex(p => p.id === selectedProductId);
            if (productIndex > -1) {
                allProducts[productIndex].product_name = formData.product_name;
                allProducts[productIndex].is_active = formData.is_active;
            }
            renderProductList();

        } catch (error) {
            console.error('Failed to update product:', error);
            saveStatus.textContent = '保存失败!';
        }
    }

    function triggerAutoSave() {
        clearTimeout(autoSaveTimer);
        saveStatus.textContent = '正在输入...';
        autoSaveTimer = setTimeout(saveChanges, 1500);
    }

    editForm.addEventListener('input', triggerAutoSave);

    editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearTimeout(autoSaveTimer);
        await saveChanges();
    });

    searchBtn.addEventListener('click', () => {
        currentSearch = searchInput.value;
        renderProductList();
    });
    
    searchInput.addEventListener('keydown', (e) => {
        if(e.key === 'Enter') {
            currentSearch = searchInput.value;
            renderProductList();
        }
    });

    // Initial load
    loadAllProducts();
});
