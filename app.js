// Database Initialization
const db = new Dexie("IceCreamAgencyDB");
db.version(3).stores({
  products: '++id, name, flavor, type, costPrice, retailPrice, wholesalePrice, stock, expiryDate',
  sales: '++id, date, customerName, customerType, totalAmount, paymentStatus, paymentMethod, profit',
  vendors: '++id, name, contactInfo',
  production: '++id, productId, quantity, batchDate',
  stockHistory: '++id, productId, type, previousStock, change, newStock, date, reference',
  dealers: '++id, name, address, contact'
}).upgrade(tx => {
    // Upgrades handled seamlessly by Dexie
});

// Seed Data
db.on('populate', () => {
    db.products.bulkAdd([
        { name: 'Vanilla Tub 5L', flavor: 'Vanilla', type: 'අපගේ නිෂ්පාදන', costPrice: 1500, retailPrice: 2500, wholesalePrice: 2000, stock: 50, expiryDate: '2025-12-31' },
        { name: 'Choco Crunch Cone (Box/50)', flavor: 'Chocolate', type: 'බාහිර සමාගම් නිෂ්පාදන (Discount)', costPrice: 4000, retailPrice: 5000, wholesalePrice: 4500, stock: 20, expiryDate: '2025-06-30' },
        { name: 'Strawberry Scoop 100g', flavor: 'Strawberry', type: 'අපගේ නිෂ්පාදන', costPrice: 150, retailPrice: 350, wholesalePrice: 250, stock: 150, expiryDate: '2025-11-15' },
    ]);
    db.dealers.bulkAdd([
        { name: 'සිරිසඳ ස්ටෝර්ස්', address: 'ගණේමුල්ල', contact: '0712345678' },
        { name: 'නිව් සිටි සුපර්', address: 'රාගම', contact: '0778765432' }
    ]).then(()=>{ console.log("Seed data populated."); });
});

const STORE_COLORS = [
    { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200' },
    { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
    { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200' },
    { bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-200' },
    { bg: 'bg-pink-100', text: 'text-pink-700', border: 'border-pink-200' },
    { bg: 'bg-indigo-100', text: 'text-indigo-700', border: 'border-indigo-200' },
    { bg: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-200' },
    { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200' },
    { bg: 'bg-cyan-100', text: 'text-cyan-700', border: 'border-cyan-200' },
    { bg: 'bg-fuchsia-100', text: 'text-fuchsia-700', border: 'border-fuchsia-200' }
];

function getStoreColor(storeName) {
    if (!storeName || storeName === 'Cash Customer' || storeName === 'Store') {
        return { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' };
    }
    let hash = 0;
    for (let i = 0; i < storeName.length; i++) {
        hash = storeName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % STORE_COLORS.length;
    return STORE_COLORS[index];
}

// App State
const state = {
    cart: [], // Array of { id, name, flavor, price, costPrice, qty, stock }
    customerMode: 'Retail', 
    paymentMethod: 'මුදල් (Cash)',
    posSearch: '',
    posFilter: 'All'
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    updateClock();
    setInterval(updateClock, 1000);
    
    // View Navigation
    document.querySelectorAll('.nav-btn[data-target]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active', 'text-pink-600', 'bg-white', 'shadow-sm'));
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.add('text-gray-600'));
            
            e.currentTarget.classList.add('active', 'text-pink-600', 'bg-white', 'shadow-sm');
            e.currentTarget.classList.remove('text-gray-600');
            
            const targetId = e.currentTarget.getAttribute('data-target');
            document.querySelectorAll('.view-section').forEach(view => {
                view.classList.remove('active');
                view.classList.add('hidden');
            });
            
            const targetView = document.getElementById(targetId);
            targetView.classList.remove('hidden');
            setTimeout(() => targetView.classList.add('active'), 10);
            
            if (targetId === 'pos-view') { loadPOSProducts(); populateDealersDatalist(); }
            if (targetId === 'inventory-view') loadInventory();
            if (targetId === 'stores-view') loadDealers();
            if (targetId === 'vendors-view') loadVendors();
            if (targetId === 'reports-view') loadReports();
        });
    });

    // POS Interactions
    const posSearchInput = document.getElementById('pos-search');
    posSearchInput.addEventListener('input', (e) => { state.posSearch = e.target.value.toLowerCase(); loadPOSProducts(); });
    posSearchInput.addEventListener('keypress', async (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const query = e.target.value.trim();
            if (query) {
                let products = await db.products.toArray();
                products = products.filter(p => !p.isDeleted && p.barcode === query);
                
                // Sort to prefer highest ID (newest batch)
                products.sort((a,b) => b.id - a.id);
                
                const matchedProduct = products.length > 0 ? products[0] : null;
                if (matchedProduct) {
                    if (matchedProduct.stock > 0) {
                        addToCart(matchedProduct);
                        showToast(products.length > 1 ? 'භාණ්ඩය එකතු කරන ලදී (Barcode - නවතම තොගය)' : 'භාණ්ඩය එකතු කරන ලදී (Barcode)', 'success');
                    } else {
                        showToast('මෙම භාණ්ඩයේ තොග අවසන් වී ඇත!', 'error');
                    }
                    e.target.value = '';
                    state.posSearch = '';
                    loadPOSProducts();
                }
            }
        }
    });
    document.getElementById('pos-filter').addEventListener('change', (e) => { state.posFilter = e.target.value; loadPOSProducts(); });
    
    // Dynamic Split payments update listeners
    ['cart-discount', 'pay-cash', 'pay-card'].forEach(id => {
        document.getElementById(id).addEventListener('input', calculatePayments);
    });

    document.getElementById('checkout-btn').addEventListener('click', handleCheckout);
    document.getElementById('clear-cart-btn').addEventListener('click', clearCart);

    // Initial Load
    db.open().then(() => {
        loadPOSProducts();
        updateCartUI();
        populateDealersDatalist();
    }).catch(err => { showToast('දත්ත සමුදායේ දෝෂයක්: ' + err.message, 'error'); });

    // Forms
    document.getElementById('product-form').addEventListener('submit', handleProductSubmit);
    document.getElementById('vendor-form').addEventListener('submit', handleVendorSubmit);
    document.getElementById('stock-form').addEventListener('submit', handleStockSubmit);
    document.getElementById('store-form').addEventListener('submit', handleStoreSubmit);

    // Auto delete toggle logic
    const adToggle = document.getElementById('auto-delete-toggle');
    if (adToggle) {
        adToggle.checked = localStorage.getItem('autoDeleteExpired') === 'true';
        adToggle.addEventListener('change', (e) => {
            localStorage.setItem('autoDeleteExpired', e.target.checked);
            showToast(e.target.checked ? 'කල් ඉකුත් වූ ද්‍රව්‍ය ඉබේ මකා දැමීම ක්‍රියාත්මකයි!' : 'ඔටෝ-ඩිලීට් කිරීම අක්‍රිය කරන ලදී.', e.target.checked ? 'success' : 'error');
            if (e.target.checked) checkAutoDelete();
        });
    }

    // Hide wholesale discount message toggle
    const hideMsgToggle = document.getElementById('hide-discount-msg-toggle');
    if (hideMsgToggle) {
        hideMsgToggle.checked = localStorage.getItem('hideDiscountMsg') === 'true';
        hideMsgToggle.addEventListener('change', (e) => {
            localStorage.setItem('hideDiscountMsg', e.target.checked);
        });
    }

    // Interval checkers
    setInterval(checkAutoDelete, 60000); // Check every minute
    setTimeout(checkAutoDelete, 3000);   // Check shortly after load
});

// ==================== AUTO DELETE EXPIRATIONS ====================
async function checkAutoDelete() {
    if (localStorage.getItem('autoDeleteExpired') !== 'true') return;
    try {
        const products = await db.products.toArray();
        const now = new Date();
        let deletedCount = 0;
        
        for (const p of products) {
            if (!p.expiryDate || p.isDeleted) continue;
            // Expiry is end of that day (23:59:59)
            const expiryEnd = new Date(`${p.expiryDate}T23:59:59`);
            // Add half an hour (30 mins = 1800000 ms)
            const autoDeleteTime = new Date(expiryEnd.getTime() + 30 * 60000);
            
            if (now >= autoDeleteTime) {
                p.isDeleted = true;
                await db.products.put(p);
                deletedCount++;
            }
        }
        
        if (deletedCount > 0) {
            showToast(`කල් ඉකුත් වූ අයිතම ${deletedCount} ක් ඉබේ මකා දමන ලදී!`, 'error');
            if (document.getElementById('inventory-view').classList.contains('active')) loadInventory();
            if (document.getElementById('pos-view').classList.contains('active')) loadPOSProducts();
            if (document.getElementById('reports-view').classList.contains('active')) loadReports();
        }
    } catch (err) { console.error("Auto delete check failed", err); }
}

// UI Helpers
function updateClock() {
    const now = new Date();
    document.getElementById('current-time').textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const isError = type === 'error';
    
    toast.className = `toast flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold z-50 transition-all ${isError ? 'bg-red-50 border-red-200 text-red-700' : 'bg-gray-900 border-gray-800 text-white'}`;
    toast.innerHTML = `<i data-lucide="${isError ? 'alert-circle' : 'check-circle-2'}" class="w-5 h-5 ${isError ? 'text-red-500' : 'text-pink-400'}"></i><span>${message}</span>`;
    container.appendChild(toast);
    lucide.createIcons({root: toast});
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(100%)'; setTimeout(() => toast.remove(), 300); }, 3000);
}

const formatCurrency = (val) => `Rs ${parseFloat(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const generateInvoiceNo = () => 'INV-' + Math.floor(100000 + Math.random() * 900000);

// ==================== STORES (DEALERS) LOGIC ====================

async function loadDealers() {
    try {
        const dealers = await db.dealers.toArray();
        const tbody = document.getElementById('stores-table-body');
        tbody.innerHTML = '';
        dealers.forEach(d => {
            const tr = document.createElement('tr');
            const storeColor = getStoreColor(d.name);
            tr.className = 'hover:bg-gray-50/50 transition-colors group';
            tr.innerHTML = `
                <td class="px-6 py-4 flex items-center gap-3">
                    ${d.image ? `<img src="${d.image}" class="w-10 h-10 rounded-xl object-cover border border-gray-200 shadow-sm shrink-0">` : `<div class="w-10 h-10 rounded-xl flex justify-center items-center text-lg font-bold border ${storeColor.bg} ${storeColor.text} ${storeColor.border} shrink-0">${d.name.charAt(0).toUpperCase()}</div>`}
                    <span class="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-bold border ${storeColor.bg} ${storeColor.text} ${storeColor.border}">
                        ${d.name}
                    </span>
                </td>
                <td class="px-6 py-4 text-gray-600 font-medium">${d.address || '-'}</td>
                <td class="px-6 py-4 text-gray-600 font-medium">${d.contact || '-'}</td>
                <td class="px-6 py-4 text-right space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onclick="editStore(${d.id})" class="text-gray-400 hover:text-pink-600 p-2 rounded-lg bg-gray-100 hover:bg-pink-100 transition-colors"><i data-lucide="edit-2" class="w-4 h-4"></i></button>
                    <button onclick="deleteStore(${d.id})" class="text-gray-400 hover:text-red-600 p-2 rounded-lg bg-red-50 hover:bg-red-100 transition-colors"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </td>`;
            tbody.appendChild(tr);
        });
        lucide.createIcons({root: tbody});
        populateDealersDatalist(dealers);
    } catch (err) { showToast('වෙළඳසැල් පැටවීමේදී දෝෂයක්', 'error'); }
}

async function populateDealersDatalist(dealersArray) {
    const list = document.getElementById('dealers-list');
    list.innerHTML = '';
    const dealers = dealersArray || await db.dealers.toArray();
    dealers.forEach(d => {
        const option = document.createElement('option');
        option.value = d.name;
        list.appendChild(option);
    });
}

window.openStoreModal = () => {
    document.getElementById('store-form').reset();
    document.getElementById('store-id').value = '';
    document.getElementById('store-image-data').value = '';
    document.getElementById('store-image-preview').innerHTML = '<i data-lucide="image" class="w-6 h-6"></i>';
    document.getElementById('store-modal-title').textContent = 'වෙළඳසැලක් එකතු කරන්න';
    const modal = document.getElementById('store-modal'); modal.classList.remove('hidden');
    setTimeout(() => { modal.classList.remove('opacity-0'); modal.firstElementChild.classList.remove('scale-95'); }, 10);
    lucide.createIcons({root: modal});
};

document.getElementById('store-image-upload')?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(evt) {
            document.getElementById('store-image-data').value = evt.target.result;
            document.getElementById('store-image-preview').innerHTML = `<img src="${evt.target.result}" class="w-full h-full object-cover">`;
        };
        reader.readAsDataURL(file);
    }
});

window.closeStoreModal = () => {
    const modal = document.getElementById('store-modal');
    modal.classList.add('opacity-0'); modal.firstElementChild.classList.add('scale-95');
    setTimeout(() => modal.classList.add('hidden'), 300);
};

async function handleStoreSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('store-id').value;
    const storeObj = {
        name: document.getElementById('store-name').value.trim(),
        address: document.getElementById('store-address').value.trim(),
        contact: document.getElementById('store-contact').value.trim(),
        image: document.getElementById('store-image-data').value
    };
    try {
        if (id) { await db.dealers.update(parseInt(id), storeObj); showToast('වෙළඳසැල යාවත්කාලීන කරන ලදී'); } 
        else { await db.dealers.add(storeObj); showToast('නව වෙළඳසැලක් එකතු කරන ලදී'); }
        closeStoreModal(); loadDealers();
    } catch (err) { showToast('සුරැකීමේදී දෝෂයක්', 'error'); }
}

window.editStore = async (id) => {
    try {
        const d = await db.dealers.get(id); if (!d) return;
        document.getElementById('store-id').value = d.id;
        document.getElementById('store-name').value = d.name;
        document.getElementById('store-address').value = d.address;
        document.getElementById('store-contact').value = d.contact;
        document.getElementById('store-image-data').value = d.image || '';
        document.getElementById('store-modal-title').textContent = 'වෙළඳසැල සංස්කරණය';
        
        const preview = document.getElementById('store-image-preview');
        if (d.image) preview.innerHTML = `<img src="${d.image}" class="w-full h-full object-cover">`;
        else preview.innerHTML = '<i data-lucide="image" class="w-6 h-6"></i>';
        
        const modal = document.getElementById('store-modal'); modal.classList.remove('hidden');
        setTimeout(() => { modal.classList.remove('opacity-0'); modal.firstElementChild.classList.remove('scale-95'); }, 10);
        lucide.createIcons({root: modal});
    } catch (err) { }
};

window.deleteStore = async (id) => {
    if (confirm('මෙම වෙළඳසැල ඉවත් කිරීමට අවශ්‍යද?')) {
        try { await db.dealers.delete(id); showToast('වෙළඳසැල ඉවත්කරන ලදී'); loadDealers(); } catch (err) { }
    }
};

// ==================== POS LOGIC ====================

window.setCustomerMode = (mode) => {
    state.customerMode = mode;
    const slider = document.getElementById('mode-slider');
    const btnRetail = document.getElementById('mode-retail');
    const btnWholesale = document.getElementById('mode-wholesale');
    const nameInputGroup = document.getElementById('pos-customer-name');
    
    if (mode === 'Retail') {
        slider.style.transform = 'translateX(0)';
        btnRetail.classList.replace('text-gray-500', 'text-pink-600');
        btnWholesale.classList.replace('text-pink-600', 'text-gray-500');
        nameInputGroup.placeholder = "නම (විකල්ප)";
    } else {
        slider.style.transform = 'translateX(100%)';
        btnWholesale.classList.replace('text-gray-500', 'text-pink-600');
        btnRetail.classList.replace('text-pink-600', 'text-gray-500');
        nameInputGroup.placeholder = "වෙළඳසැලේ නම (අනිවාර්යයි) - ලැයිස්තුවෙන් තෝරන්න";
    }
    updateCartPrices();
};

async function loadPOSProducts() {
    try {
        let products = await db.products.toArray();
        products = products.filter(p => !p.isDeleted); // Filter out soft-deleted
        products = products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(state.posSearch) || 
                                  p.flavor.toLowerCase().includes(state.posSearch) ||
                                  (p.barcode && p.barcode.toLowerCase().includes(state.posSearch));
            const matchesType = state.posFilter === 'All' || p.type === state.posFilter;
            return matchesSearch && matchesType;
        });

        const grid = document.getElementById('pos-product-grid'); grid.innerHTML = '';
        if (products.length === 0) {
            grid.innerHTML = `<div class="col-span-full py-12 text-center text-gray-400"><i data-lucide="package-search" class="w-12 h-12 mx-auto mb-3 opacity-50"></i><p>ගැලපෙන තොරතුරු නැත.</p></div>`;
            lucide.createIcons({root: grid}); return;
        }

        // Group products to identify Old vs New batches
        const groups = {};
        products.forEach(p => {
            const key = (p.barcode || 'NO_BARCODE') + '###' + p.name;
            if(!groups[key]) groups[key] = [];
            groups[key].push(p);
        });

        const sortedProductsToRender = [];
        Object.values(groups).forEach(g => {
            g.sort((a,b) => a.id - b.id);
            g.forEach((p, idx) => {
                p._isGrouped = g.length > 1;
                if (p._isGrouped) {
                    p._batchLabel = idx === 0 ? 'පැරණි මිල/තොගය' : idx === g.length - 1 ? 'නව මිල/තොගය' : `Update ${idx}`;
                    p._batchColor = idx === 0 ? 'bg-gray-100 text-gray-600 border-gray-300' : idx === g.length - 1 ? 'bg-indigo-100 text-indigo-700 border-indigo-300 shadow-sm' : 'bg-blue-50 text-blue-600 border-blue-200';
                }
                sortedProductsToRender.push(p);
            });
        });

        sortedProductsToRender.forEach(p => {
            const priceToDisplay = state.customerMode === 'Retail' ? p.retailPrice : p.wholesalePrice;
            const isOutOfStock = p.stock <= 0;
            const isLowStock = p.stock > 0 && p.stock <= 10;
            
            const card = document.createElement('div');
            const highlightBorder = p._isGrouped ? (p._batchLabel === 'නව මිල/තොගය' ? 'border-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.2)]' : 'border-gray-300 border-dashed opacity-80') : (isOutOfStock ? 'border-red-200' : 'border-gray-200 hover:border-pink-300');
            
            card.className = `bg-white rounded-2xl border-[1.5px] ${highlightBorder} ${isOutOfStock ? 'bg-red-50/30' : ''} p-4 flex flex-col cursor-pointer transition-all shadow-sm hover:shadow-md relative overflow-hidden group select-none`;
            card.onclick = () => !isOutOfStock && openQtyModal(p);
            
            const iconName = p.type === 'අපගේ නිෂ්පාදන' ? 'ice-cream' : 'box';
            const iconBg = p.type === 'අපගේ නිෂ්පාදන' ? 'bg-pink-100 text-pink-500' : 'bg-orange-100 text-orange-500';
            const cmpStoreColor = p.company ? getStoreColor(p.company) : {bg:'bg-gray-100', text:'text-gray-500', border:'border-gray-200'};
            const displayCompany = p.company || p.type || 'නිෂ්පාදනය';

            let imageHtml = `<div class="w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center shrink-0"><i data-lucide="${iconName}" class="w-5 h-5"></i></div>`;
            if (p.image) {
                imageHtml = `<img src="${p.image}" class="w-10 h-10 rounded-xl object-cover shrink-0 shadow-sm border border-gray-100 bg-white">`;
            }

            const batchBadge = p._isGrouped ? `<div class="text-[9px] font-extrabold px-2 py-0.5 rounded border ${p._batchColor} uppercase tracking-wider mb-1 inline-block">${p._batchLabel}</div>` : '';

            card.innerHTML = `
                <div class="flex justify-between items-start mb-2 gap-2">
                    <div class="flex flex-col items-start gap-1">
                        ${batchBadge}
                        ${imageHtml}
                    </div>
                    <div class="flex-1 flex flex-col items-end">
                    ${isOutOfStock ? `<span class="px-2 py-1 bg-red-100 text-red-700 text-[11px] font-black uppercase rounded-md mb-1 shadow-sm tracking-widest border border-red-200">තොග නැත</span>` : 
                      isLowStock ? `<span class="px-2 py-1 bg-orange-100 text-orange-700 text-[11px] font-black uppercase rounded-md mb-1 shadow-sm tracking-widest border border-orange-200">ඉතිරිව: ${p.stock}යි</span>` : 
                      `<span class="px-2 py-1 bg-emerald-100 text-emerald-800 text-[11px] font-black uppercase rounded-md bg-opacity-90 mb-1 shadow-sm tracking-widest border border-emerald-200">තොග: ${p.stock}යි</span>`}
                        <div class="text-[11px] font-black px-2 py-0.5 rounded border shadow-sm ${cmpStoreColor.bg} ${cmpStoreColor.text.replace('500','800').replace('700','800')} ${cmpStoreColor.border} uppercase truncate max-w-[120px]" title="${displayCompany}">${displayCompany}</div>
                    </div>
                </div>
                <div class="flex-1 mt-1">
                    <p class="text-[12px] text-indigo-700 font-extrabold mb-1.5 truncate bg-indigo-50 inline-block px-1.5 py-0.5 rounded border border-indigo-100">${p.flavor} ${p.barcode ? `<span class="text-indigo-400 font-bold ml-1">| <i data-lucide="scan-barcode" class="w-3 h-3 inline"></i> ${p.barcode}</span>` : ''}</p>
                    <h3 class="text-[15px] font-black text-gray-900 leading-tight mb-2 truncate-2-lines" title="${p.name}">${p.name}</h3>
                </div>
                <div class="mt-2 flex items-center justify-between border-t border-gray-200 pt-3">
                    <div class="flex flex-col">
                        <span class="text-[11px] text-gray-600 font-black uppercase">${state.customerMode === 'Retail' ? 'සිල්ලර' : 'තොග'} මිල</span>
                        <span class="${p._isGrouped && p._batchLabel === 'නව මිල/තොගය' ? 'text-indigo-800' : 'text-pink-700'} font-black text-[19px] tracking-tight">${formatCurrency(priceToDisplay)}</span>
                    </div>
                    ${!isOutOfStock ? `<div class="w-9 h-9 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 group-hover:bg-pink-600 group-hover:text-white group-hover:border-pink-600 shadow-sm transition-all"><i data-lucide="plus" class="w-5 h-5 font-bold"></i></div>` : ''}
                </div>`;
            grid.appendChild(card);
        });
        lucide.createIcons({root: grid});
    } catch (err) {}
}

let pendingItemToAdd = null;
window.openQtyModal = (p) => {
    pendingItemToAdd = p;
    document.getElementById('qty-modal-product-name').textContent = p.name + (p.flavor ? ` (${p.flavor})` : '');
    document.getElementById('qty-modal-input').value = '1';
    document.getElementById('qty-modal-input').max = p.stock;
    const modal = document.getElementById('qty-modal');
    modal.classList.remove('hidden');
    setTimeout(() => { modal.classList.remove('opacity-0'); modal.firstElementChild.classList.remove('scale-95'); }, 10);
    setTimeout(() => { 
        const input = document.getElementById('qty-modal-input');
        input.focus(); 
        input.select(); 
    }, 200);   
};
window.closeQtyModal = () => {
    const modal = document.getElementById('qty-modal');
    modal.classList.add('opacity-0');
    modal.firstElementChild.classList.add('scale-95');
    setTimeout(() => modal.classList.add('hidden'), 300);
    pendingItemToAdd = null;
};
window.changeQtyModalValue = (delta) => {
    const input = document.getElementById('qty-modal-input');
    let v = parseInt(input.value) || 0;
    v += delta;
    if (v < 1) v = 1;
    if (pendingItemToAdd && v > pendingItemToAdd.stock) {
        v = pendingItemToAdd.stock;
        showToast('උපරිම සීමාවට පැමිණ ඇත!', 'error');
    }
    input.value = v;
};

// Listen for Enter key on qty input
document.addEventListener('DOMContentLoaded', () => {
    const qtyInput = document.getElementById('qty-modal-input');
    if(qtyInput) {
        qtyInput.addEventListener('keypress', function(e) {
            if(e.key === 'Enter') {
                document.getElementById('qty-modal-add-btn').click();
            }
        });
    }
    
    document.getElementById('qty-modal-add-btn').addEventListener('click', () => {
        if(!pendingItemToAdd) return;
        const qty = parseInt(document.getElementById('qty-modal-input').value) || 1;
        if(qty > pendingItemToAdd.stock) {
            showToast('තොගයට වඩා එකතු කළ නොහැක!', 'error');
            return;
        }
        addToCart(pendingItemToAdd, qty);
        closeQtyModal();
    });
});

function addToCart(product, qty = 1) {
    const existing = state.cart.find(item => item.id === product.id);
    const price = state.customerMode === 'Retail' ? product.retailPrice : product.wholesalePrice;
    if (existing) {
        if (existing.qty + qty > product.stock) { showToast('තොගයට වඩා එකතු කළ නොහැක!', 'error'); return; }
        existing.qty += qty;
    } else {
        if (product.stock <= 0) return;
        state.cart.push({ id: product.id, name: product.name, flavor: product.flavor, price: price, costPrice: product.costPrice, qty: qty, stock: product.stock, productData: product });
    }
    updateCartUI();
}

function updateCartPrices() { state.cart.forEach(item => { item.price = state.customerMode === 'Retail' ? item.productData.retailPrice : item.productData.wholesalePrice; }); updateCartUI(); loadPOSProducts(); }
function removeFromCart(id) { state.cart = state.cart.filter(item => item.id !== id); updateCartUI(); }
function updateCartQty(id, delta) {
    const item = state.cart.find(i => i.id === id); if (!item) return;
    const newQty = item.qty + delta;
    if (newQty <= 0) { removeFromCart(id); } else if (newQty > item.stock) { showToast('උපරිම සීමාවට පැමිණ ඇත!', 'error'); } else { item.qty = newQty; updateCartUI(); }
}
window.updateCartItemPrice = (id, newPrice) => {
    const item = state.cart.find(i => i.id === id);
    if (item) { item.price = parseFloat(newPrice) || 0; updateCartUI(); }
};

function clearCart() { 
    state.cart = []; 
    document.getElementById('pos-customer-name').value = ''; 
    document.getElementById('cart-discount').value = '0';
    document.getElementById('pay-cash').value = '';
    document.getElementById('pay-card').value = '';
    updateCartUI(); 
}

function calculatePayments() {
    let subtotal = 0;
    state.cart.forEach(i => subtotal += i.price * i.qty);
    
    let discount = parseFloat(document.getElementById('cart-discount').value) || 0;
    let total = Math.max(0, subtotal - discount);
    
    document.getElementById('cart-subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('cart-total').textContent = formatCurrency(total);
    
    if (state.cart.length > 0) {
        let cash = parseFloat(document.getElementById('pay-cash').value) || 0;
        let card = parseFloat(document.getElementById('pay-card').value) || 0;
        let creditOrChange = total - (cash + card);
        
        let creditEl = document.getElementById('pay-credit');
        creditEl.value = creditOrChange.toFixed(2);
        
        if (creditOrChange < 0) {
            // Change to give back
            creditEl.classList.remove('text-pink-700'); creditEl.classList.add('text-green-600');
        } else {
            // Due amount
            creditEl.classList.add('text-pink-700'); creditEl.classList.remove('text-green-600');
        }
    } else {
        document.getElementById('pay-credit').value = '';
    }
}

function updateCartUI() {
    const container = document.getElementById('cart-items');
    const emptyState = document.getElementById('empty-cart-state');
    const clearBtn = document.getElementById('clear-cart-btn');
    const checkoutBtn = document.getElementById('checkout-btn');
    const itemCountText = document.getElementById('cart-item-count');
    
    if (itemCountText) itemCountText.textContent = state.cart.length;
    
    if (state.cart.length === 0) {
        container.innerHTML = ''; emptyState.classList.remove('hidden');
        clearBtn.disabled = true; checkoutBtn.disabled = true;
        calculatePayments();
        return;
    }
    emptyState.classList.add('hidden'); clearBtn.disabled = false; checkoutBtn.disabled = false;
    container.innerHTML = '';
    
    state.cart.forEach(item => {
        const subtotal = item.price * item.qty;
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-gray-50/50 transition-colors group border-b border-gray-50 last:border-0';
        tr.innerHTML = `
            <td class="py-3 px-5">
                <div class="font-black text-gray-900 text-[14px] leading-tight">${item.name}</div>
                <div class="text-[12px] text-indigo-700 font-extrabold mt-1 tracking-wide">${item.flavor}</div>
            </td>
            <td class="py-3 px-3 text-right">
                <div class="flex items-center justify-end gap-1">
                    <span class="text-[11px] text-gray-500 font-bold">Rs</span>
                    <input type="number" value="${item.price}" onchange="updateCartItemPrice(${item.id}, this.value)" class="w-24 bg-white border-2 border-indigo-100 rounded-lg px-2 py-1.5 text-[14px] font-black text-gray-900 outline-none focus:border-pink-400 transition-colors text-right shadow-sm">
                </div>
            </td>
            <td class="py-3 px-4">
                <div class="flex items-center justify-center gap-2 bg-white rounded-xl p-1.5 border-2 border-indigo-50 shadow-sm max-w-max mx-auto">
                    <button onclick="updateCartQty(${item.id}, -1)" class="w-7 h-7 flex items-center justify-center bg-gray-100 rounded-lg shadow-sm text-gray-700 hover:text-white hover:bg-pink-500 active:scale-95 transition-all"><i data-lucide="minus" class="w-4 h-4 font-bold"></i></button>
                    <span class="text-[15px] font-black w-8 text-center select-none text-gray-900">${item.qty}</span>
                    <button onclick="updateCartQty(${item.id}, 1)" class="w-7 h-7 flex items-center justify-center bg-gray-100 rounded-lg shadow-sm text-gray-700 hover:text-white hover:bg-indigo-500 active:scale-95 transition-all"><i data-lucide="plus" class="w-4 h-4 font-bold"></i></button>
                </div>
            </td>
            <td class="py-3 px-5 text-right">
                <div class="font-black text-pink-700 text-[16px]">${formatCurrency(subtotal)}</div>
            </td>
            <td class="py-3 px-3 text-center">
                <button onclick="removeFromCart(${item.id})" class="text-gray-400 hover:text-white hover:bg-red-500 p-2.5 rounded-xl shadow-sm transition-all mx-auto opacity-0 group-hover:opacity-100 focus:opacity-100 border border-transparent hover:border-red-600">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
            </td>
        `;
        container.appendChild(tr);
    });
    lucide.createIcons({root: container});
    calculatePayments();
}

// ==================== CHECKOUT ====================

async function handleCheckout() {
    if (state.cart.length === 0) return;
    const checkoutBtn = document.getElementById('checkout-btn');
    const custName = document.getElementById('pos-customer-name').value.trim();
    
    if (state.customerMode === 'Wholesale' && !custName) {
        showToast('කරුණාකර වෙළඳසැලේ නම ඇතුලත් කරන්න!', 'error');
        document.getElementById('pos-customer-name').focus();
        return;
    }

    checkoutBtn.disabled = true; checkoutBtn.innerHTML = '<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> සැකසෙමින් පවතී...';
    lucide.createIcons({root: checkoutBtn});
    
    try {
        let subtotalAmt = 0; let totalProfit = 0;
        const now = new Date().toISOString();
        const invoiceNo = generateInvoiceNo();
        
        state.cart.forEach(i => subtotalAmt += i.price * i.qty);
        let discount = parseFloat(document.getElementById('cart-discount').value) || 0;
        let totalAmount = Math.max(0, subtotalAmt - discount);
        
        let cash = parseFloat(document.getElementById('pay-cash').value) || 0;
        let card = parseFloat(document.getElementById('pay-card').value) || 0;
        let creditOrChange = totalAmount - (cash + card);
        let actualCredit = creditOrChange > 0 ? creditOrChange : 0;
        
        let paymentMethods = [];
        if (cash > 0) paymentMethods.push('Cash');
        if (card > 0) paymentMethods.push('Card');
        if (actualCredit > 0) paymentMethods.push('Credit');
        if (paymentMethods.length === 0) paymentMethods.push('Cash'); // default if fully 0
        
        // Auto-save customer/dealer if it doesn't exist and in Wholesale mode
        if (state.customerMode === 'Wholesale' && custName) {
            const existingDealer = await db.dealers.where('name').equalsIgnoreCase(custName).first();
            if (!existingDealer) {
                await db.dealers.add({ name: custName, address: '', contact: '' });
                populateDealersDatalist();
            }
        }

        await db.transaction('rw', db.products, db.sales, db.stockHistory, async () => {
            for (const item of state.cart) {
                const itemProfit = (item.price - item.costPrice) * item.qty;
                totalProfit += itemProfit;
                
                const product = await db.products.get(item.id);
                if (product) {
                    const previousStock = product.stock;
                    product.stock -= item.qty;
                    await db.products.put(product);
                    
                    await db.stockHistory.add({
                        productId: product.id, type: 'SALE', previousStock: previousStock,
                        change: -item.qty, newStock: product.stock, date: now,
                        reference: custName ? `Sale (${invoiceNo}) to ${custName}` : `Sale (${invoiceNo})`
                    });
                }
            }
            
            await db.sales.add({
                date: now, customerName: custName || 'මාර්ගගත සිල්ලර', customerType: state.customerMode,
                totalAmount: totalAmount, subtotal: subtotalAmt, discount: discount, cashPaid: cash, cardPaid: card, creditDue: actualCredit,
                profit: totalProfit - discount, paymentStatus: actualCredit > 0 ? 'Pending' : 'Completed', paymentMethod: paymentMethods.join('+'),
                items: state.cart.map(i => ({ id: i.id, name: i.name, qty: i.qty, price: i.price, costPrice: i.costPrice }))
            });
        });
        
        generateReceipt(state.cart, subtotalAmt, discount, cash, card, creditOrChange, state.customerMode, new Date(now), custName, invoiceNo);
        showToast('ගෙවීම සාර්ථකයි!'); clearCart(); loadPOSProducts();
    } catch (err) {
        showToast('ගෙවීම අසාර්ථක විය: ' + err.message, 'error');
    } finally {
        checkoutBtn.disabled = false; checkoutBtn.innerHTML = '<i data-lucide="receipt" class="w-5 h-5"></i> විකිණුම සම්පූර්ණ කරන්න';
        lucide.createIcons({root: checkoutBtn});
    }
}

function generateReceipt(cartItems, subtotal, discount, cash, card, creditOrChange, mode, dateObj, custName, invoiceNo) {
    const printArea = document.getElementById('receipt-print-area');
    const contentArea = document.getElementById('receipt-content-area');
    if (mode === 'Wholesale') {
        printArea.classList.remove('max-w-[80mm]'); printArea.classList.add('max-w-2xl', 'invoice-mode', 'border', 'border-gray-200');
        if(contentArea) { contentArea.classList.remove('text-sm'); contentArea.classList.add('text-base', 'sm:p-10'); }
    } else {
        printArea.classList.add('max-w-[80mm]'); printArea.classList.remove('max-w-2xl', 'invoice-mode', 'border', 'border-gray-200');
        if(contentArea) { contentArea.classList.add('text-sm'); contentArea.classList.remove('text-base', 'sm:p-10'); }
    }

    document.getElementById('receipt-date').textContent = dateObj.toLocaleDateString() + ' ' + dateObj.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
    document.getElementById('receipt-invoice-no').textContent = invoiceNo;
    document.getElementById('receipt-customer-name').textContent = custName || 'Cash Customer';
    document.getElementById('receipt-discount').textContent = formatCurrency(discount);
    
    const marginNote = document.getElementById('receipt-savings');
    if (mode === 'Wholesale' && localStorage.getItem('hideDiscountMsg') !== 'true') { 
        marginNote.classList.remove('hidden'); marginNote.textContent = 'DEALER MARGIN GUARANTEED - WHOLESALE INVOICE'; 
    } 
    else { marginNote.classList.add('hidden'); }

    const tbody = document.getElementById('receipt-items'); tbody.innerHTML = '';
    cartItems.forEach(item => {
        const tr = document.createElement('tr');
        tr.className = 'border-b-[1.5px] border-dashed border-gray-200 last:border-0 align-top';
        tr.innerHTML = `<td class="py-1.5 pr-1 break-words"><span class="block text-[11px] font-semibold">${item.name}</span></td>
            <td class="py-1.5 text-center font-bold px-1">${item.qty}</td>
            <td class="py-1.5 text-right font-medium">${item.price}</td><td class="py-1.5 text-right font-bold text-black">${item.qty * item.price}</td>`;
        tbody.appendChild(tr);
    });
    
    document.getElementById('receipt-total').textContent = formatCurrency(subtotal - discount);
    document.getElementById('receipt-cash').textContent = formatCurrency(cash);
    document.getElementById('receipt-card').textContent = formatCurrency(card);
    document.getElementById('receipt-credit').textContent = formatCurrency(Math.abs(creditOrChange)) + (creditOrChange < 0 ? ' (Change)' : '');
    
    const modal = document.getElementById('receipt-modal'); modal.classList.remove('hidden');
    setTimeout(() => { modal.classList.remove('opacity-0'); modal.firstElementChild.classList.remove('scale-95'); }, 10);
}

window.closeReceiptModal = () => { const modal = document.getElementById('receipt-modal'); modal.classList.add('opacity-0'); modal.firstElementChild.classList.add('scale-95'); setTimeout(() => modal.classList.add('hidden'), 300); };

// ==================== INVENTORY LOGIC ====================

async function loadInventory() {
    try {
        let products = await db.products.toArray();
        products = products.filter(p => !p.isDeleted);
        const tbody = document.getElementById('inventory-table-body'); tbody.innerHTML = '';
        
        const groups = {};
        products.forEach(p => {
            const key = (p.barcode || 'NO_BARCODE') + '###' + p.name;
            if(!groups[key]) groups[key] = [];
            groups[key].push(p);
        });

        Object.values(groups).forEach(group => {
            group.sort((a,b) => a.id - b.id);
            
            if (group.length > 1) {
                const p = group[0];
                const headerTr = document.createElement('tr');
                headerTr.className = 'bg-gray-50 border-y border-gray-200';
                const barcodeStr = p.barcode ? `<span class="bg-gray-200 text-gray-600 px-2 py-0.5 rounded text-[10px] font-mono ml-2 mt-0.5 inline-block"><i data-lucide="scan-barcode" class="w-3 h-3 inline"></i> ${p.barcode}</span>` : '';
                headerTr.innerHTML = `
                    <td colspan="7" class="px-6 py-3">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-500 flex items-center justify-center shrink-0 border border-indigo-200"><i data-lucide="layers" class="w-4 h-4"></i></div>
                            <div><span class="font-bold text-gray-900 text-sm">${p.name}</span><span class="text-xs text-gray-500 font-semibold ml-2">(සමාගම: ${p.company || p.type || '-'})</span>${barcodeStr}</div>
                            <span class="ml-auto text-[11px] font-bold text-indigo-600 bg-indigo-100 px-3 py-1 rounded-full border border-indigo-200 shadow-inner tracking-wide uppercase">Products Updates: ${group.length}</span>
                        </div>
                    </td>
                `;
                tbody.appendChild(headerTr);
            }

            group.forEach((p, index) => {
                const isGrouped = group.length > 1;
                const isLowStock = p.stock <= 10;
                const daysToExpiry = Math.ceil((new Date(p.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
                
                let expiryBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700 capitalize">වලංගුයි</span>`;
                if (daysToExpiry <= 0) expiryBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 capitalize">කල්ඉකුත් වී ඇත</span>`;
                else if (daysToExpiry <= 14) expiryBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-700 capitalize">දින ${daysToExpiry}යි</span>`;
                
                const tr = document.createElement('tr');
                if(isGrouped) tr.className = "bg-white border-l-4 border-l-indigo-400";
                
                const typeStr = p.company || p.type || '-';
                const barcodeStr = (!isGrouped && p.barcode) ? `<div class="text-[10px] text-gray-400 font-mono mt-0.5 tracking-wider"><i data-lucide="scan-barcode" class="w-3 h-3 inline mr-1"></i>${p.barcode}</div>` : '';
                
                let nameHtml = `<div class="font-bold text-gray-900">${p.name}</div><div class="text-xs text-gray-500 font-semibold">${typeStr}</div>${barcodeStr}`;
                if (isGrouped) {
                    const badgeText = index === 0 ? 'පැරණි Update' : index === group.length - 1 ? 'නව Update' : `Update ${index}`;
                    const badgeColor = index === 0 ? 'bg-gray-200 text-gray-600' : index === group.length - 1 ? 'bg-pink-100 text-pink-700 border border-pink-200' : 'bg-blue-100 text-blue-700';
                    nameHtml = `<div class="flex items-center gap-2 mt-1"><span class="px-2 py-0.5 text-[9px] font-bold rounded ${badgeColor} uppercase tracking-wider">${badgeText}</span><span class="text-[10px] font-bold text-gray-400">ID: ${p.id}</span></div>`;
                }

                const imageHtml = p.image 
                    ? `<img src="${p.image}" class="w-10 h-10 ${isGrouped?'w-8 h-8 rounded-md':'rounded-xl'} object-cover border border-gray-200 shadow-sm shrink-0 bg-white">` 
                    : `<div class="w-10 h-10 ${isGrouped?'w-8 h-8 rounded-md':'rounded-xl'} bg-pink-100 text-pink-500 flex items-center justify-center shrink-0 border border-pink-200"><i data-lucide="package" class="${isGrouped?'w-4 h-4':'w-5 h-5'}"></i></div>`;

                tr.innerHTML = `<td class="px-6 py-4 flex items-center gap-3">
                    ${isGrouped ? `<div class="pl-2"></div>` : ''}
                    ${imageHtml}
                    <div>${nameHtml}</div>
                </td>
                    <td class="px-6 py-${isGrouped?'3':'4'} text-right font-semibold text-gray-600 text-sm">${formatCurrency(p.costPrice || 0)}</td><td class="px-6 py-${isGrouped?'3':'4'} text-right font-bold text-indigo-700 bg-indigo-50/50 text-sm">${formatCurrency(p.wholesalePrice)}</td>
                    <td class="px-6 py-${isGrouped?'3':'4'} text-right font-semibold text-gray-800 text-sm">${formatCurrency(p.retailPrice)}</td><td class="px-6 py-${isGrouped?'3':'4'} text-center"><span class="${isLowStock ? 'text-red-600 bg-red-50' : 'text-gray-900 bg-gray-50'} py-1 px-3 rounded-lg font-bold">${p.stock}</span></td>
                    <td class="px-6 py-${isGrouped?'3':'4'}">${expiryBadge}</td>
                    <td class="px-6 py-${isGrouped?'3':'4'} text-right space-x-1 flex justify-end">
                        <button onclick="openStockHistoryModal(${p.id}, '${p.name}')" class="text-indigo-500 hover:bg-indigo-100 bg-indigo-50 p-1.5 rounded-lg transition-colors border border-indigo-100" title="තොග ඉතිහාසය"><i data-lucide="history" class="w-4 h-4"></i></button>
                        <button onclick="openStockModal(${p.id}, ${p.stock})" class="text-teal-500 hover:bg-teal-100 bg-teal-50 p-1.5 rounded-lg transition-colors border border-teal-100" title="තොග වෙනස් කරන්න"><i data-lucide="package-plus" class="w-4 h-4"></i></button>
                        <button onclick="editProduct(${p.id})" class="text-gray-500 hover:text-pink-600 hover:bg-pink-100 bg-gray-100 border border-gray-200 p-1.5 rounded-lg transition-colors" title="සංස්කරණය/Products Updates"><i data-lucide="edit-2" class="w-4 h-4"></i></button>
                        <button onclick="deleteProduct(${p.id})" class="text-red-400 hover:text-red-700 hover:bg-red-100 bg-red-50 p-1.5 rounded-lg transition-colors border border-red-100" title="මකන්න (Archive)"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                    </td>`;
                tbody.appendChild(tr);
            });
        });
        lucide.createIcons({root: tbody});
    } catch (err) {}
}

window.openProductModal = async () => { 
    document.getElementById('product-form').reset(); 
    document.getElementById('prod-id').value = ''; 
    document.getElementById('prod-image-data').value = '';
    document.getElementById('prod-image-preview').innerHTML = '<i data-lucide="image" class="w-8 h-8"></i>';
    document.getElementById('div-prod-update-as-new').classList.add('hidden');
    document.getElementById('prod-update-as-new').checked = false;
    document.getElementById('product-modal-title').textContent = 'නව නිෂ්පාදනයක් එක් කරන්න'; 
    const modal = document.getElementById('product-modal'); 
    modal.classList.remove('hidden'); 
    setTimeout(() => { modal.classList.remove('opacity-0'); modal.firstElementChild.classList.remove('scale-95'); }, 10);
    lucide.createIcons({root: modal});
    
    // Populate companies datalist from vendors
    const datalist = document.getElementById('companies-datalist'); datalist.innerHTML = '';
    const vendors = await db.vendors.toArray();
    vendors.forEach(v => { const opt = document.createElement('option'); opt.value = v.name; datalist.appendChild(opt); });
};

// Handle product image preview
document.getElementById('prod-image-upload')?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(evt) {
            document.getElementById('prod-image-data').value = evt.target.result;
            document.getElementById('prod-image-preview').innerHTML = `<img src="${evt.target.result}" class="w-full h-full object-cover">`;
        };
        reader.readAsDataURL(file);
    }
});

window.closeProductModal = () => { const modal = document.getElementById('product-modal'); modal.classList.add('opacity-0'); modal.firstElementChild.classList.add('scale-95'); setTimeout(() => modal.classList.add('hidden'), 300); };
async function handleProductSubmit(e) {
    e.preventDefault(); const id = document.getElementById('prod-id').value;
    const isUpdateAsNew = document.getElementById('prod-update-as-new').checked;
    
    const prod = { 
        name: document.getElementById('prod-name').value, 
        flavor: document.getElementById('prod-flavor').value, 
        company: document.getElementById('prod-company').value,
        barcode: document.getElementById('prod-barcode').value.trim(),
        image: document.getElementById('prod-image-data').value,
        // Since type is still required in the app, we set a default based on external state if empty
        type: document.getElementById('prod-company').value || 'අපගේ නිෂ්පාදන', 
        costPrice: parseFloat(document.getElementById('prod-cost').value), 
        wholesalePrice: parseFloat(document.getElementById('prod-wholesale').value), 
        retailPrice: parseFloat(document.getElementById('prod-retail').value), 
        stock: parseInt(document.getElementById('prod-stock').value), 
        expiryDate: document.getElementById('prod-expiry').value 
    };
    try {
        if (id && !isUpdateAsNew) {
            const oldProd = await db.products.get(parseInt(id));
            await db.products.update(parseInt(id), prod);
            if (oldProd && oldProd.stock !== prod.stock) {
                await db.stockHistory.add({ productId: parseInt(id), type: 'MANUAL_EDIT', previousStock: oldProd.stock, change: prod.stock - oldProd.stock, newStock: prod.stock, date: new Date().toISOString(), reference: 'Manual Edit' });
            }
            showToast('නිෂ්පාදනය යාවත්කාලීන කරන ලදී!');
        } else {
            const newId = await db.products.add(prod);
            await db.stockHistory.add({ productId: newId, type: 'ADD', previousStock: 0, change: prod.stock, newStock: prod.stock, date: new Date().toISOString(), reference: isUpdateAsNew ? 'Product Update (New Batch)' : 'Initial Stock' });
            showToast(isUpdateAsNew ? 'නව Product Update එකක් ලෙස එක් කරන ලදී!' : 'නිෂ්පාදනය එක් කරන ලදී!');
        }
        closeProductModal(); loadInventory(); loadPOSProducts();
    } catch (err) {}
}

window.editProduct = async (id) => {
    try {
        const p = await db.products.get(id); if (!p) return;
        document.getElementById('prod-id').value = p.id; 
        document.getElementById('prod-name').value = p.name; 
        document.getElementById('prod-flavor').value = p.flavor; 
        document.getElementById('prod-company').value = p.company || p.type || '';
        document.getElementById('prod-barcode').value = p.barcode || '';
        document.getElementById('prod-image-data').value = p.image || '';
        document.getElementById('prod-cost').value = p.costPrice || 0; 
        document.getElementById('prod-wholesale').value = p.wholesalePrice; 
        document.getElementById('prod-retail').value = p.retailPrice; 
        document.getElementById('prod-stock').value = p.stock; 
        document.getElementById('prod-expiry').value = p.expiryDate;
        
        const preview = document.getElementById('prod-image-preview');
        if (p.image) preview.innerHTML = `<img src="${p.image}" class="w-full h-full object-cover">`;
        else preview.innerHTML = '<i data-lucide="image" class="w-8 h-8"></i>';

        // Show update as new checkbox, check by default to encourage proper batching for prices
        const updateAsNewDiv = document.getElementById('div-prod-update-as-new');
        updateAsNewDiv.classList.remove('hidden');
        document.getElementById('prod-update-as-new').checked = true;

        document.getElementById('product-modal-title').textContent = 'Products Updates (යාවත්කාලීන කිරීම)'; 
        const modal = document.getElementById('product-modal'); 
        modal.classList.remove('hidden'); 
        setTimeout(() => { modal.classList.remove('opacity-0'); modal.firstElementChild.classList.remove('scale-95'); }, 10);
        lucide.createIcons({root: modal});
        
        const datalist = document.getElementById('companies-datalist'); datalist.innerHTML = '';
        const vendors = await db.vendors.toArray();
        vendors.forEach(v => { const opt = document.createElement('option'); opt.value = v.name; datalist.appendChild(opt); });
    } catch (err) {}
};

window.openStockModal = (id, currentStock) => { document.getElementById('stock-form').reset(); document.getElementById('stock-prod-id').value = id; document.getElementById('current-stock-display').textContent = currentStock; document.getElementById('stock-qty').value = ''; document.querySelector('input[name="stock-action"][value="add"]').checked = true; const modal = document.getElementById('stock-modal'); modal.classList.remove('hidden'); setTimeout(() => { modal.classList.remove('opacity-0'); modal.firstElementChild.classList.remove('scale-95'); }, 10); };
window.closeStockModal = () => { const modal = document.getElementById('stock-modal'); modal.classList.add('opacity-0'); modal.firstElementChild.classList.add('scale-95'); setTimeout(() => modal.classList.add('hidden'), 300); };
async function handleStockSubmit(e) {
    e.preventDefault(); const id = parseInt(document.getElementById('stock-prod-id').value); const qty = parseInt(document.getElementById('stock-qty').value); const action = document.querySelector('input[name="stock-action"]:checked').value;
    try {
        await db.transaction('rw', db.products, db.stockHistory, async () => {
            const p = await db.products.get(id);
            if (p) {
                const prev = p.stock; let actualChange = 0; let logType = ''; let ref = '';
                if (action === 'add') { p.stock += qty; actualChange = qty; logType = 'ADD'; ref = 'Stock Top-up'; }
                else if (action === 'deduct') { if (p.stock < qty) throw new Error('පවතින තොගයට වඩා අඩුවෙන් ඇතුලත් කරන්න!'); p.stock -= qty; actualChange = -qty; logType = 'DEDUCT'; ref = 'Stock Deduction/Damage'; }
                await db.products.put(p);
                await db.stockHistory.add({ productId: id, type: logType, previousStock: prev, change: actualChange, newStock: p.stock, date: new Date().toISOString(), reference: ref });
            }
        });
        showToast('තොගය සාර්ථකව යාවත්කාලීන කරන ලදී!'); closeStockModal(); loadInventory(); loadPOSProducts();
    } catch (err) { showToast(err.message || 'තොග වෙනස් කිරීමේදී දෝෂයක්', 'error'); }
}

window.openStockHistoryModal = async (productId, productName) => {
    document.getElementById('history-product-name').textContent = productName;
    const modal = document.getElementById('stock-history-modal'); modal.classList.remove('hidden'); setTimeout(() => { modal.classList.remove('opacity-0'); modal.firstElementChild.classList.remove('scale-95'); }, 10);
    const tbody = document.getElementById('stock-history-body'); tbody.innerHTML = `<tr><td colspan="5" class="text-center py-8 text-gray-400"><i data-lucide="loader-2" class="w-6 h-6 animate-spin mx-auto mb-2"></i>Loading History...</td></tr>`; lucide.createIcons({root: tbody});
    try {
        const history = await db.stockHistory.where('productId').equals(productId).reverse().sortBy('date');
        tbody.innerHTML = '';
        if (history.length === 0) { tbody.innerHTML = `<tr><td colspan="5" class="text-center py-8 text-indigo-400 font-medium bg-indigo-50/20">සියලුම තොග සටහන් හිස්ය. (No records found)</td></tr>`; return; }
        history.forEach(log => {
            const tr = document.createElement('tr'); const dateObj = new Date(log.date); const dateStr = dateObj.toLocaleDateString() + ' ' + dateObj.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
            let eventBadge = ''; let changeText = '';
            if (log.type === 'SALE') { eventBadge = `<span class="bg-orange-100 text-orange-700 font-bold px-2 py-0.5 rounded text-[10px]">විකුණුම් (SALE)</span><div class="text-[10px] text-gray-500 mt-0.5">${log.reference}</div>`; changeText = `<span class="text-orange-600 font-bold">${log.change}</span>`; }
            else if (log.type === 'ADD') { eventBadge = `<span class="bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded text-[10px]">නව තොග (RESTOCK)</span><div class="text-[10px] text-gray-500 mt-0.5">${log.reference}</div>`; changeText = `<span class="text-indigo-600 font-bold">+${log.change}</span>`; }
            else if (log.type === 'DEDUCT') { eventBadge = `<span class="bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded text-[10px]">අඩු කිරීම (DEDUCT)</span><div class="text-[10px] text-gray-500 mt-0.5">${log.reference}</div>`; changeText = `<span class="text-red-600 font-bold">${log.change}</span>`; }
            else { eventBadge = `<span class="bg-gray-100 text-gray-700 font-bold px-2 py-0.5 rounded text-[10px]">සංස්කරණය (EDIT)</span><div class="text-[10px] text-gray-500 mt-0.5">${log.reference}</div>`; changeText = `<span class="text-gray-600 font-bold">${log.change > 0 ? '+'+log.change : log.change}</span>`; }
            tr.className = "hover:bg-gray-50 transition-colors";
            tr.innerHTML = `<td class="px-6 py-4 text-xs font-semibold text-gray-600 align-top"><div class="max-w-[120px] whitespace-normal">${dateStr}</div></td><td class="px-6 py-4 align-top w-[30%] whitespace-normal leading-tight">${eventBadge}</td><td class="px-6 py-4 text-center font-bold text-gray-400 text-sm align-top">${log.previousStock}</td><td class="px-6 py-4 text-center text-sm align-top bg-white/50">${changeText}</td><td class="px-6 py-4 text-center font-bold text-gray-800 text-sm align-top bg-gray-50/50">${log.newStock}</td>`;
            tbody.appendChild(tr);
        });
    } catch { tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-red-500">Error loading history</td></tr>`; }
}
window.closeStockHistoryModal = () => { const modal = document.getElementById('stock-history-modal'); modal.classList.add('opacity-0'); modal.firstElementChild.classList.add('scale-95'); setTimeout(() => modal.classList.add('hidden'), 300); }

// ==================== COMPANY/VENDORS LOGIC ====================
async function loadVendors() {
    try {
        const vendors = await db.vendors.toArray();
        const tbody = document.getElementById('vendors-table-body'); tbody.innerHTML = '';
        vendors.forEach(v => {
            const tr = document.createElement('tr');
            const compPhone = v.phone || v.contactInfo || '-';
            const repName = v.repName || '-';
            const repPhone = v.repPhone || '-';
            
            tr.innerHTML = `
                <td class="px-6 py-4 font-bold text-gray-900">${v.name}</td>
                <td class="px-6 py-4 text-gray-600 font-medium">${compPhone}</td>
                <td class="px-6 py-4">
                    <div class="text-sm font-bold text-gray-800">${repName}</div>
                    <div class="text-[11px] text-gray-500 font-semibold">${repPhone}</div>
                </td>
                <td class="px-6 py-4 text-right space-x-2">
                    <button onclick="db.vendors.delete(${v.id}).then(loadVendors)" class="text-gray-400 hover:text-red-600 p-2 rounded-lg bg-red-50 hover:bg-red-100 transition-colors"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </td>`;
            tbody.appendChild(tr);
        });
        lucide.createIcons({root: tbody});
    } catch (err) { }
}
window.openVendorModal = () => { document.getElementById('vendor-form').reset(); document.getElementById('vendor-id').value = ''; document.getElementById('vendor-modal').classList.remove('hidden'); setTimeout(()=>document.getElementById('vendor-modal').classList.remove('opacity-0'),10) };
window.closeVendorModal = () => { document.getElementById('vendor-modal').classList.add('opacity-0'); setTimeout(()=>document.getElementById('vendor-modal').classList.add('hidden'),300) };
async function handleVendorSubmit(e) { 
    e.preventDefault(); 
    const vendor = { 
        name: document.getElementById('vendor-name').value, 
        phone: document.getElementById('vendor-phone').value,
        repName: document.getElementById('vendor-rep-name').value,
        repPhone: document.getElementById('vendor-rep-phone').value 
    }; 
    await db.vendors.add(vendor); 
    closeVendorModal(); 
    loadVendors(); 
    showToast('සමාගම සාර්ථකව එක් කරන ලදී', 'success'); 
}

// ==================== REPORTS LOGIC ====================
async function loadReports() {
    try {
        const todayStr = new Date().toISOString().split('T')[0];
        const sales = await db.sales.toArray();
        let todaySalesTotal = 0; let todayProfitTotal = 0;
        const recentSales = sales.sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 50);
        let todayBillCount = 0;
        sales.forEach(s => {
            if (s.date.startsWith(todayStr)) { 
                todaySalesTotal += s.totalAmount; 
                todayProfitTotal += (s.profit || 0); 
                todayBillCount++;
            }
        });
        
        document.getElementById('report-today-sales').textContent = formatCurrency(todaySalesTotal); 
        document.getElementById('report-today-profit').textContent = formatCurrency(todayProfitTotal);
        const billEl = document.getElementById('report-today-bills');
        if(billEl) billEl.textContent = todayBillCount;
        
        const salesTbody = document.getElementById('reports-sales-body'); salesTbody.innerHTML = '';
        recentSales.forEach(s => {
            const tr = document.createElement('tr');
            let pModes = [];
            if (s.cashPaid > 0) pModes.push(`<span class="text-green-600 font-bold bg-green-50 px-1 py-0.5 rounded border border-green-100 mb-1 inline-block text-[10px]">මුදල්: Rs ${s.cashPaid}</span>`);
            if (s.cardPaid > 0) pModes.push(`<span class="text-blue-600 font-bold bg-blue-50 px-1 py-0.5 rounded border border-blue-100 mb-1 inline-block text-[10px]">කාඩ්: Rs ${s.cardPaid}</span>`);
            if (s.creditDue > 0) pModes.push(`<span class="text-pink-600 font-bold bg-pink-50 px-1 py-0.5 rounded border border-pink-100 mb-1 inline-block text-[10px]">ණය: Rs ${s.creditDue}</span>`);
            const paymentBreakdown = pModes.length > 0 ? pModes.join('') : '<span class="text-gray-500">නොමැත</span>';
            const storeColor = getStoreColor(s.customerName);

            tr.className = "hover:bg-pink-50/50 cursor-pointer transition-colors group";
            tr.onclick = () => openSaleDetailsModal(s.id);

            tr.innerHTML = `<td class="px-5 py-3 text-xs text-gray-500 font-medium group-hover:text-pink-600">${new Date(s.date).toLocaleDateString()} ${new Date(s.date).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</td>
            <td class="px-5 py-3 whitespace-normal">
                <span class="inline-flex items-center px-2 py-1 rounded text-xs font-bold border ${storeColor.bg} ${storeColor.text} ${storeColor.border}">
                    ${s.customerName || 'Cash Customer'}
                </span>
                <span class="block text-[10px] text-gray-400 font-semibold mt-1 uppercase tracking-wider">INV-${s.id}</span>
            </td>
            <td class="px-5 py-3 text-xs font-bold leading-tight whitespace-normal bg-gray-50/50 flex flex-col justify-center min-h-16">${paymentBreakdown}</td>
            <td class="px-5 py-3 text-right font-bold text-indigo-600 bg-indigo-50/30">${formatCurrency(s.profit || 0)}</td>
            <td class="px-5 py-3 text-right font-extrabold text-gray-900 group-hover:text-pink-600">${formatCurrency(s.totalAmount)}</td>`;
            salesTbody.appendChild(tr);
        });
        
        const products = await db.products.toArray(); let lowStockCount = 0; let nearExpiryCount = 0;
        const alertsContainer = document.getElementById('reports-alerts-body'); alertsContainer.innerHTML = '';
        products.forEach(p => {
            if (p.stock <= 10) lowStockCount++; if (Math.ceil((new Date(p.expiryDate) - new Date()) / 86400000) <= 14) nearExpiryCount++;
            if (p.stock <= 10 || Math.ceil((new Date(p.expiryDate) - new Date()) / 86400000) <= 14) {
                const el = document.createElement('div');
                el.className = `p-3 rounded-xl border flex gap-3 text-sm ${p.stock <= 10 ? 'bg-orange-50/50 border-orange-100' : 'bg-red-50/50 border-red-100'}`;
                el.innerHTML = `<div class="${p.stock<=10 ? 'text-orange-500' : 'text-red-500'} mt-0.5"><i data-lucide="${p.stock<=10 ? 'alert-circle' : 'calendar-x'}" class="w-4 h-4"></i></div>
                <div><p class="font-bold ${p.stock<=10 ? 'text-orange-900' : 'text-red-900'}">${p.name}</p><p class="text-[11px] font-semibold ${p.stock<=10 ? 'text-orange-700' : 'text-red-700'} mt-1">${p.stock<=10 ? `තොගය ඉතා අඩුයි (${p.stock}ක් ඉතිරිව ඇත) ` : ''}${Math.ceil((new Date(p.expiryDate) - new Date()) / 86400000) <= 14 ? `කල් ඉකුත්වීමට දින ${Math.ceil((new Date(p.expiryDate) - new Date()) / 86400000)}යි` : ''}</p></div>`;
                alertsContainer.appendChild(el);
            }
        });
        document.getElementById('report-low-stock').textContent = lowStockCount; document.getElementById('report-near-expiry').textContent = nearExpiryCount;
        if (alertsContainer.innerHTML === '') alertsContainer.innerHTML = `<div class="flex flex-col items-center justify-center py-10 opacity-50"><i data-lucide="check-circle" class="w-8 h-8 text-green-500 mb-2"></i><p class="text-gray-500 text-sm font-bold">ගැටළු කිසිවක් නැත</p></div>`;
        lucide.createIcons({root: alertsContainer});
    } catch (err) {}
}

// ==================== SALE DETAILS MODAL ====================

async function openSaleDetailsModal(saleId) {
    const sale = await db.sales.get(saleId);
    if (!sale) return;

    const modalBody = document.getElementById('sd-modal-body');
    const storeColor = getStoreColor(sale.customerName);
    
    let itemsHtml = sale.items.map(item => `
        <tr class="border-b border-gray-100 hover:bg-gray-50">
            <td class="py-3 px-3">
                <p class="text-[14px] font-black text-gray-900">${item.name}</p>
                <p class="text-[12px] font-extrabold text-indigo-600 mt-0.5">${item.flavor || ''}</p>
            </td>
            <td class="py-3 px-3 text-right text-[13px] font-black text-gray-700">${formatCurrency(item.price)}</td>
            <td class="py-3 px-3 text-center text-[14px] font-black text-indigo-700">${item.qty}</td>
            <td class="py-3 px-3 text-right text-[15px] font-black text-pink-700">${formatCurrency(item.price * item.qty)}</td>
        </tr>
    `).join('');

    let pModes = [];
    if (sale.cashPaid > 0) pModes.push(`<span class="text-green-600 font-bold bg-green-50 px-2 py-1 rounded border border-green-100 flex-1 text-center">මුදල්: Rs ${sale.cashPaid}</span>`);
    if (sale.cardPaid > 0) pModes.push(`<span class="text-blue-600 font-bold bg-blue-50 px-2 py-1 rounded border border-blue-100 flex-1 text-center">කාඩ්: Rs ${sale.cardPaid}</span>`);
    if (sale.creditDue > 0) pModes.push(`<span class="text-pink-600 font-bold bg-pink-50 px-2 py-1 rounded border border-pink-100 flex-1 text-center">ණය/ඉතිරිය: Rs ${sale.creditDue}</span>`);
    const paymentBreakdown = pModes.length > 0 ? pModes.join(' ') : '<span class="text-gray-500">නොමැත</span>';

    modalBody.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div class="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                <p class="text-[11px] font-black text-indigo-500 uppercase tracking-wider mb-2 drop-shadow-sm">ගනුදෙනුකරු (Customer)</p>
                <div class="inline-flex items-center px-3 py-1.5 rounded-lg text-[15px] font-black border shadow-sm ${storeColor.bg} ${storeColor.text.replace('text-','text-').replace('500','800')} ${storeColor.border}">
                    ${sale.customerName || 'Cash Customer'}
                </div>
                <div class="mt-3 bg-white p-2.5 rounded-xl border border-indigo-100 shadow-sm">
                    <p class="text-[12px] text-gray-600 font-extrabold">බිල්පත් අංකය: <span class="font-black text-indigo-800 uppercase tracking-wider bg-indigo-50 px-2 py-0.5 rounded">INV-${sale.id}</span></p>
                    <p class="text-[12px] text-gray-600 mt-2 font-extrabold">මාදිලිය: <span class="font-black text-pink-700 uppercase bg-pink-50 px-2 py-0.5 rounded">${sale.customerType}</span></p>
                </div>
            </div>
            
            <div class="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col justify-center shadow-sm">
                <p class="text-[11px] font-black text-gray-500 uppercase tracking-wider mb-1">දිනය සහ වේලාව</p>
                <p class="text-[14px] font-black text-gray-900 bg-white p-2.5 rounded-xl border border-gray-200 inline-block drop-shadow-sm mt-1 mb-2">${new Date(sale.date).toLocaleDateString()} ${new Date(sale.date).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</p>
                
                <p class="text-[11px] font-black text-gray-500 uppercase tracking-wider mt-2 mb-2">ගෙවීම් තත්ත්වය</p>
                <div class="flex flex-wrap gap-2">${paymentBreakdown}</div>
            </div>
        </div>

        <h4 class="text-sm font-bold text-gray-800 mb-3 uppercase tracking-wide border-b border-gray-200 pb-2">අළෙවි කළ භාණ්ඩ ලැයිස්තුව</h4>
        <div class="border border-gray-200 rounded-xl overflow-hidden mb-6 bg-white shadow-sm">
            <table class="w-full text-left border-collapse">
                <thead class="bg-gray-50 text-[11px] text-gray-500 font-bold uppercase border-b border-gray-200">
                    <tr>
                        <th class="py-2.5 px-3">භාණ්ඩය</th>
                        <th class="py-2.5 px-3 text-right">මිල</th>
                        <th class="py-2.5 px-3 text-center">ප්‍රමාණය</th>
                        <th class="py-2.5 px-3 text-right">එකතුව</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-100 text-sm">
                    ${itemsHtml}
                </tbody>
            </table>
        </div>

        <div class="flex justify-end">
            <div class="w-full sm:w-80 bg-white p-5 rounded-2xl border-2 border-pink-100 shadow-md relative overflow-hidden">
                <div class="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-pink-400 to-rose-600"></div>
                <div class="flex justify-between text-[13px] text-gray-600 font-black mb-3 pl-2">
                    <span>උප එකතුව:</span>
                    <span class="text-gray-900">${formatCurrency(sale.subtotal)}</span>
                </div>
                <div class="flex justify-between text-[13px] font-black mb-4 border-b-2 border-gray-100 pb-3 pl-2 ${sale.discount > 0 ? 'text-pink-600' : 'text-gray-500'}">
                    <span>වට්ටම් (Discount):</span>
                    <span>- ${formatCurrency(sale.discount)}</span>
                </div>
                <div class="flex justify-between text-[20px] font-black text-gray-900 pl-2">
                    <span>ගෙවිය යුතු මුදල:</span>
                    <span class="text-pink-700 drop-shadow-sm">${formatCurrency(sale.totalAmount)}</span>
                </div>
                <div class="flex justify-between text-[13px] font-black text-indigo-700 mt-4 pt-3 border-t-2 border-dashed border-indigo-200 pl-2 bg-indigo-50/50 -mx-5 px-5 -mb-5 pb-5">
                    <span>ලාභය (Profit):</span>
                    <span class="text-[16px]">${formatCurrency(sale.profit || 0)}</span>
                </div>
            </div>
        </div>
    `;

    document.getElementById('sd-print-btn').onclick = () => {
        closeSaleDetailsModal();
        generateReceipt(sale.items, sale.subtotal, sale.discount, sale.cashPaid, sale.cardPaid, sale.creditDue, sale.customerType, new Date(sale.date), sale.customerName, `INV-${sale.id}`);
        openReceipt();
    };

    const modal = document.getElementById('sale-details-modal');
    modal.classList.remove('hidden');
    setTimeout(() => { modal.classList.remove('opacity-0'); modal.children[0].classList.remove('scale-95'); }, 10);
    lucide.createIcons({root: modal});
}

function closeSaleDetailsModal() {
    const modal = document.getElementById('sale-details-modal');
    modal.classList.add('opacity-0'); modal.children[0].classList.add('scale-95');
    setTimeout(() => { modal.classList.add('hidden'); }, 300);
}

// ==================== DELETED / ARCHIVED PRODUCTS LOGIC ====================
window.deleteProduct = async (id) => {
    if (confirm('මෙම නිෂ්පාදනය මකා දැමීමට (Archive) අවශ්‍යද?')) {
        try { 
            const product = await db.products.get(parseInt(id));
            if (product) {
                product.isDeleted = true;
                await db.products.put(product);
                showToast('නිෂ්පාදනය Archive කරන ලදී', 'error'); 
                loadInventory(); loadPOSProducts(); 
            }
        } catch (err) { console.error(err); }
    }
};

window.openDeletedProductsModal = () => {
    const modal = document.getElementById('deleted-products-modal');
    modal.classList.remove('hidden');
    setTimeout(() => { modal.classList.remove('opacity-0'); modal.firstElementChild.classList.remove('scale-95'); }, 10);
    loadDeletedProducts();
};

window.closeDeletedProductsModal = () => {
    const modal = document.getElementById('deleted-products-modal');
    modal.classList.add('opacity-0');
    modal.firstElementChild.classList.add('scale-95');
    setTimeout(() => modal.classList.add('hidden'), 300);
};

async function loadDeletedProducts() {
    try {
        let products = await db.products.toArray();
        products = products.filter(p => p.isDeleted);
        
        const tbody = document.getElementById('deleted-products-table-body');
        tbody.innerHTML = '';
        
        if (products.length === 0) {
            tbody.innerHTML = `<tr><td colspan="3" class="px-6 py-8 text-center text-gray-500 font-bold">මැකී ගිය දේවල් කිසිවක් නැත.</td></tr>`;
            return;
        }

        products.sort((a,b) => b.id - a.id).forEach(p => {
            const tr = document.createElement('tr');
            
            const typeStr = p.company || p.type || '-';
            const barcodeStr = p.barcode ? `<div class="text-[10px] text-gray-400 font-mono mt-0.5"><i data-lucide="scan-barcode" class="w-3 h-3 inline"></i> ${p.barcode}</div>` : '';
            
            const daysToExpiry = Math.ceil((new Date(p.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
            let expiryBadge = `<span class="text-[11px] font-bold text-gray-600 block">${p.expiryDate}</span>`;
            if (daysToExpiry <= 0) expiryBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 capitalize inline-block mb-1">කල්ඉකුත් වී ඇත</span><div class="text-[10px] font-bold text-gray-400">${p.expiryDate}</div>`;
            
            tr.innerHTML = `
                <td class="px-6 py-4 flex items-center gap-3">
                    ${p.image ? `<img src="${p.image}" class="w-10 h-10 rounded-xl object-cover border border-gray-200 grayscale opacity-70">` : `<div class="w-10 h-10 rounded-xl bg-gray-100 text-gray-400 flex items-center justify-center border border-gray-200"><i data-lucide="package" class="w-5 h-5 opacity-50"></i></div>`}
                    <div>
                        <div class="font-bold text-gray-900 line-through decoration-gray-400 opacity-70">${p.name}</div>
                        <div class="text-[11px] text-gray-500 font-semibold">${typeStr}</div>
                        ${barcodeStr}
                    </div>
                </td>
                <td class="px-6 py-4">${expiryBadge}</td>
                <td class="px-6 py-4 text-right">
                    <button onclick="restoreProduct(${p.id})" class="text-white bg-pink-600 hover:bg-pink-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-sm flex items-center gap-1.5 ml-auto">
                        <i data-lucide="arrow-up-circle" class="w-3.5 h-3.5"></i> Restore / Update
                    </button>
                    <button onclick="permanentDeleteProduct(${p.id})" class="text-red-500 hover:text-red-700 mt-2 text-[10px] font-bold underline decoration-red-200 hover:decoration-red-500 transition-colors">සදහටම මකන්න</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        lucide.createIcons({root: tbody});
    } catch (err) {}
}

window.restoreProduct = async (id) => {
    try {
        await db.products.update(id, { isDeleted: false });
        showToast('නිෂ්පාදනය ගබඩාවට Restore කරන ලදී', 'success');
        closeDeletedProductsModal();
        loadInventory();
        loadPOSProducts();
        
        // Open edit modal directly so they can update stock/expiry
        editProduct(id);
    } catch (err) { }
};

window.permanentDeleteProduct = async (id) => {
    if (confirm('මෙම දත්තය සදහටම ඉවත් කිරීමට අවශ්‍යද? මෙය නැවත ලබාගත නොහැක!')) {
        try {
            await db.products.delete(id);
            showToast('සදහටම මකා දමන ලදී!', 'error');
            loadDeletedProducts();
        } catch (err) { }
    }
};

window.recoverOldDeletedProducts = async () => {
    try {
        const sales = await db.sales.toArray();
        const products = await db.products.toArray();
        const existingIds = new Set(products.map(p => p.id));
        
        const recoveredMap = new Map();
        
        sales.forEach(sale => {
            if (sale.items) {
                sale.items.forEach(item => {
                    const p = item.productData || item;
                    if (p && p.id && !existingIds.has(p.id)) {
                        if (!recoveredMap.has(p.id)) {
                            p.isDeleted = true;
                            p.stock = 0; 
                            recoveredMap.set(p.id, p);
                        }
                    }
                });
            }
        });
        
        const recoveredProducts = Array.from(recoveredMap.values());
        if (recoveredProducts.length > 0) {
            for (const p of recoveredProducts) {
                await db.products.put(p);
            }
            showToast(`කලින් සම්පූර්ණයෙන්ම මැකී ගිය අයිටම් ${recoveredProducts.length} ක් සොයාගෙන යථා තත්වයට පත් කරන ලදී!`, 'success');
            loadDeletedProducts();
            loadInventory();
        } else {
            showToast('වාර්තා වල කලින් මැකී ගිය දේවල් කිසිවක් සොයා ගැනීමට නොහැකි විය.', 'warning');
        }
    } catch(err) {
        console.error(err);
    }
}
