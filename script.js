// Kunci penyimpanan localStorage
const KEY_TABLE = 'strawberry_table';
const KEY_CART = 'strawberry_cart';
const KEY_ORDERS = 'strawberry_orders';
const KEY_MENU = 'strawberry_menu';
const KEY_ACTIVE_ORDER_ID = 'strawberry_active_order_id';
const KEY_LOGGED_IN = 'kasir_logged_in';

// Data awal menu bawaan menggunakan kode ikon Lucide
const DEFAULT_MENU = [
    { id: "m1", name: "Strawberry Latte", price: 32000, category: "Drinks", icon: "cup-soda", description: "Paduan harmonis espreso ringan, susu lembut, dan sari stroberi buatan tangan kami." },
    { id: "m2", name: "Berry Matcha Fusion", price: 35000, category: "Drinks", icon: "cup-soda", description: "Matcha Uji autentik berpadu dengan kelembutan susu segar dan lapisan pure stroberi manis." },
    { id: "m3", name: "Strawberry Lemonade", price: 28000, category: "Drinks", icon: "glass-water", description: "Ledakan kesegaran lemon murni dengan taburan stroberi segar berkarbonasi." },
    { id: "m4", name: "Pink Velvet Milk", price: 30000, category: "Drinks", icon: "cup-soda", description: "Susu pink velvet premium yang disajikan dingin dengan buih krim manis di atasnya." },
    { id: "m5", name: "Strawberry Cold Brew", price: 38000, category: "Drinks", icon: "coffee", description: "Kopi seduh dingin selama 18 jam dengan sentuhan aroma buah stroberi yang manis alami." },
    { id: "m6", name: "Strawberry Croissant", price: 25000, category: "Food", icon: "cookie", description: "Croissant mentega berlapis renyah dengan isian krim custard stroberi yang melimpah." },
    { id: "m7", name: "Berry Waffle Stack", price: 42000, category: "Food", icon: "cake", description: "Wafel Belgia panggang yang renyah di luar, lembut di dalam, disajikan dengan buah beri segar." },
    { id: "m8", name: "Strawberry Cheesecake", price: 48000, category: "Dessert", icon: "cake", description: "Keju panggang New York yang kaya rasa di atas remahan biskuit mentega dengan saus stroberi kental." },
    { id: "m9", name: "Pink Pancake Tower", price: 45000, category: "Food", icon: "cake", description: "Pancake lembut berlapis dengan siraman saus cokelat merah muda dan buah stroberi potong." },
    { id: "m10", name: "Strawberry Toast", price: 22000, category: "Food", icon: "cookie", description: "Roti brioche tebal panggang dilapisi krim keju manis dan irisan buah stroberi segar." }
];

// Status filter halaman menu
let currentCategory = 'All';
// Status filter halaman kasir
let currentKasirFilter = 'All';
// Menyimpan nomor meja yang sedang diklik saat di halaman landing
let selectedTable = null;
// Menyimpan status halaman aktif
let currentView = 'landing';

// Fungsi pembantu untuk memformat nilai mata uang Rupiah
function formatRupiah(num) {
    return 'Rp ' + Number(num).toLocaleString('id-ID');
}

// Operasi pembantu untuk memuat/menyimpan data dari localStorage
function getMenu() {
    const menuData = localStorage.getItem(KEY_MENU);
    if (!menuData) {
        localStorage.setItem(KEY_MENU, JSON.stringify(DEFAULT_MENU));
        return DEFAULT_MENU;
    }
    return JSON.parse(menuData);
}

// Menyimpan data menu kafe ke penyimpanan lokal
function saveMenu(menu) {
    localStorage.setItem(KEY_MENU, JSON.stringify(menu));
}

// Mendapatkan data keranjang belanja
function getCart() {
    const cartData = localStorage.getItem(KEY_CART);
    return cartData ? JSON.parse(cartData) : [];
}

// Menyimpan perubahan keranjang belanja
function saveCart(cart) {
    localStorage.setItem(KEY_CART, JSON.stringify(cart));
    updateCartBadge();
}

// Mendapatkan daftar pesanan dari penyimpanan lokal
function getOrders() {
    const ordersData = localStorage.getItem(KEY_ORDERS);
    return ordersData ? JSON.parse(ordersData) : [];
}

// Menyimpan status pesanan ke penyimpanan lokal
function saveOrders(orders) {
    localStorage.setItem(KEY_ORDERS, JSON.stringify(orders));
}

function getTable() {
    return localStorage.getItem(KEY_TABLE);
}

function setTable(table) {
    localStorage.setItem(KEY_TABLE, table);
}

function getActiveOrderId() {
    return localStorage.getItem(KEY_ACTIVE_ORDER_ID);
}

function setActiveOrderId(id) {
    localStorage.setItem(KEY_ACTIVE_ORDER_ID, id);
}

// Fungsi pembuat notifikasi kecil melayang dengan gaya glassmorphism
function showToast(message) {
    let toast = document.getElementById('toast-aplikasi');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-aplikasi';
        toast.className = 'fixed bottom-20 left-1/2 -translate-x-1/2 bg-white/70 backdrop-blur-md border border-white/50 text-coffee text-xs font-bold py-3 px-5 rounded-full shadow-lg z-50 transition-all duration-300 opacity-0 translate-y-2 pointer-events-none flex items-center space-x-2';
        document.body.appendChild(toast);
    }
    
    toast.innerHTML = `<i data-lucide="coffee" class="w-4 h-4 text-strawberry"></i> <span>${message}</span>`;
    toast.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
    toast.classList.add('opacity-100', 'translate-y-0');
    
    // Inisialisasi ikon Lucide di dalam toast
    lucide.createIcons();
    
    setTimeout(() => {
        toast.classList.remove('opacity-100', 'translate-y-0');
        toast.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
    }, 2000);
}

// Mengubah visibilitas badge jumlah barang di keranjang pada mobile & sidebar
function updateCartBadge() {
    const badge = document.getElementById('lencana-keranjang');
    const sideBadge = document.getElementById('lencana-keranjang-samping');
    
    const cart = getCart();
    let total = 0;
    cart.forEach(i => total += i.quantity);
    
    if (total > 0) {
        if (badge) {
            badge.innerText = total;
            badge.classList.remove('hidden');
        }
        if (sideBadge) {
            sideBadge.innerText = total;
            sideBadge.classList.remove('hidden');
        }
    } else {
        if (badge) badge.classList.add('hidden');
        if (sideBadge) sideBadge.classList.add('hidden');
    }
}

// Mengatur perpindahan tampilan halaman secara halus dengan dukungan Sidebar responsif
function changeView(viewId) {
    const isCustomerView = ['menu', 'cart', 'status'].includes(viewId);
    if (isCustomerView && !getTable()) {
        viewId = 'landing';
    }
    
    const isKasirView = ['kasir-dashboard', 'kasir-revenue', 'admin'].includes(viewId);
    if (isKasirView && !localStorage.getItem(KEY_LOGGED_IN)) {
        viewId = 'kasir-login';
    }

    const currentEl = document.getElementById(`tampilan-${currentView}`);
    const targetEl = document.getElementById(`tampilan-${viewId}`);
    
    if (!targetEl) return;
    
    const views = ['landing', 'menu', 'cart', 'status', 'kasir-login', 'kasir-dashboard', 'kasir-revenue', 'admin'];
    
    if (currentEl && currentEl !== targetEl) {
        currentEl.classList.remove('tampilan-terlihat');
        currentEl.classList.add('opacity-0', 'translate-y-2', 'scale-95');
        
        setTimeout(() => {
            views.forEach(v => {
                const el = document.getElementById(`tampilan-${v}`);
                if (el && v !== viewId) {
                    el.classList.add('tampilan-tersembunyi');
                    el.classList.remove('tampilan-terlihat', 'opacity-0', 'translate-y-2', 'scale-95');
                }
            });
            
            targetEl.classList.remove('tampilan-tersembunyi');
            targetEl.classList.add('opacity-0', 'translate-y-2', 'scale-95');
            
            setTimeout(() => {
                targetEl.classList.add('tampilan-terlihat');
                targetEl.classList.remove('opacity-0', 'translate-y-2', 'scale-95');
            }, 30);
        }, 150);
    } else {
        views.forEach(v => {
            const el = document.getElementById(`tampilan-${v}`);
            if (el && v !== viewId) {
                el.classList.add('tampilan-tersembunyi');
                el.classList.remove('tampilan-terlihat', 'opacity-0', 'translate-y-2', 'scale-95');
            }
        });
        targetEl.classList.remove('tampilan-tersembunyi');
        targetEl.classList.add('tampilan-terlihat');
    }
    
    currentView = viewId;
    
    // Perbarui visibilitas Sidebar berdasarkan view aktif
    const sidebarEl = document.getElementById('sidebar-aplikasi');
    const sideNavCustomer = document.getElementById('nav-samping-pelanggan');
    const sideNavKasir = document.getElementById('nav-samping-kasir');
    
    if (sidebarEl) {
        const customerViews = ['menu', 'cart', 'status'];
        const kasirViews = ['kasir-dashboard', 'kasir-revenue', 'admin'];
        
        if (customerViews.includes(viewId)) {
            sidebarEl.classList.remove('hidden');
            sidebarEl.classList.add('sm:flex');
            sideNavCustomer.classList.remove('hidden');
            sideNavKasir.classList.add('hidden');
        } else if (kasirViews.includes(viewId)) {
            sidebarEl.classList.remove('hidden');
            sidebarEl.classList.add('sm:flex');
            sideNavKasir.classList.remove('hidden');
            sideNavCustomer.classList.add('hidden');
        } else {
            sidebarEl.classList.add('hidden');
            sidebarEl.classList.remove('sm:flex');
            sideNavCustomer.classList.add('hidden');
            sideNavKasir.classList.add('hidden');
        }
    }
    
    updateHeader();
    updateNavHighlight(viewId);
    renderViewData(viewId);
    
    // Refresh ikon Lucide secara berkala saat perpindahan view
    lucide.createIcons();
}

// Memperbarui navigasi bawah mobile & menu navigasi sidebar desktop dengan gaya glassmorphism
function updateNavHighlight(viewId) {
    document.getElementById('nav-pelanggan').classList.add('hidden');
    document.getElementById('nav-kasir').classList.add('hidden');
    
    const customerViews = ['menu', 'cart', 'status'];
    const kasirViews = ['kasir-dashboard', 'kasir-revenue', 'admin'];
    
    if (customerViews.includes(viewId)) {
        // Tampilkan navigasi bawah mobile
        const nav = document.getElementById('nav-pelanggan');
        nav.classList.remove('hidden');
        
        // Atur highlight tombol mobile
        customerViews.forEach(v => {
            const btn = document.getElementById(`tombol-nav-${v}`);
            if (btn) btn.className = "flex flex-col items-center justify-center w-16 text-pink-300 focus:outline-none transition-all duration-200";
        });
        
        const activeBtn = document.getElementById(`tombol-nav-${viewId}`);
        if (activeBtn) activeBtn.className = "flex flex-col items-center justify-center w-16 text-strawberry font-bold scale-105 focus:outline-none transition-all duration-200";
        
        // Atur highlight tombol sidebar menggunakan kelas glassmorphism kustom
        customerViews.forEach(v => {
            const sideBtn = document.getElementById(`tombol-samping-${v}`);
            if (sideBtn) {
                sideBtn.className = "tombol-kaca-muda flex items-center space-x-3 w-full px-4 py-3 text-xs font-bold shadow-sm";
            }
        });
        
        const activeSideBtn = document.getElementById(`tombol-samping-${viewId}`);
        if (activeSideBtn) {
            activeSideBtn.className = "tombol-kaca-stroberi flex items-center space-x-3 w-full px-4 py-3 text-xs font-extrabold shadow-sm";
        }
        
    } else if (kasirViews.includes(viewId)) {
        // Tampilkan navigasi bawah mobile
        const nav = document.getElementById('nav-kasir');
        nav.classList.remove('hidden');
        
        // Atur highlight tombol mobile
        kasirViews.forEach(v => {
            const btn = document.getElementById(`tombol-nav-${v}`);
            if (btn) btn.className = "flex flex-col items-center justify-center w-16 text-pink-300 focus:outline-none transition-all duration-200";
        });
        
        const activeBtn = document.getElementById(`tombol-nav-${viewId}`);
        if (activeBtn) activeBtn.className = "flex flex-col items-center justify-center w-16 text-strawberry font-bold scale-105 focus:outline-none transition-all duration-200";
        
        // Atur highlight tombol sidebar menggunakan kelas glassmorphism kustom
        kasirViews.forEach(v => {
            const sideBtn = document.getElementById(`tombol-samping-${v}`);
            if (sideBtn) {
                sideBtn.className = "tombol-kaca-muda flex items-center space-x-3 w-full px-4 py-3 text-xs font-bold shadow-sm";
            }
        });
        
        const activeSideBtn = document.getElementById(`tombol-samping-${viewId}`);
        if (activeSideBtn) {
            activeSideBtn.className = "tombol-kaca-stroberi flex items-center space-x-3 w-full px-4 py-3 text-xs font-extrabold shadow-sm";
        }
    }
}

// Memperbarui judul header mobile, teks status sidebar, serta tombol log keluar
function updateHeader() {
    const subtitleEl = document.getElementById('subjudul-header');
    const actionsEl = document.getElementById('aksi-header');
    const sidebarFooter = document.getElementById('kaki-sidebar');
    const sidebarSubtitle = document.getElementById('subjudul-sidebar');
    
    actionsEl.innerHTML = '';
    if (sidebarFooter) sidebarFooter.innerHTML = '';
    
    const tableNo = getTable() || '--';
    
    if (sidebarSubtitle) {
        if (['menu', 'cart', 'status'].includes(currentView)) {
            sidebarSubtitle.innerText = `Meja ${tableNo}`;
        } else if (['kasir-dashboard', 'kasir-revenue', 'admin'].includes(currentView)) {
            sidebarSubtitle.innerText = 'Panel Staf Kasir';
        } else {
            sidebarSubtitle.innerText = 'Sweet moments in every sip';
        }
    }
    
    if (currentView === 'landing') {
        subtitleEl.innerText = 'Sweet moments in every sip';
        actionsEl.innerHTML = `
            <button onclick="changeView('kasir-login')" class="tombol-kaca-muda text-[10px] uppercase font-bold tracking-wider px-3 py-1.5 shadow-sm flex items-center space-x-1">
                <i data-lucide="user" class="w-3.5 h-3.5"></i>
                <span>Staf</span>
            </button>
        `;
    } else if (['menu', 'cart', 'status'].includes(currentView)) {
        subtitleEl.innerText = `Meja ${tableNo}`;
        
        const logoutBtnHTML = `
            <button onclick="handleLogoutCustomer()" class="tombol-kaca-muda text-[10px] uppercase font-bold tracking-wider px-3 py-1.5 shadow-sm flex items-center space-x-1">
                <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
                <span>Keluar</span>
            </button>
        `;
        actionsEl.innerHTML = logoutBtnHTML;
        
        if (sidebarFooter) {
            sidebarFooter.innerHTML = `
                <button onclick="handleLogoutCustomer()" class="tombol-kaca-merah flex items-center space-x-3 w-full px-4 py-3 text-xs font-bold shadow-sm">
                    <i data-lucide="log-out" class="w-4 h-4"></i>
                    <span>Selesai Sesi Meja</span>
                </button>
            `;
        }
    } else if (['kasir-dashboard', 'kasir-revenue', 'admin'].includes(currentView)) {
        subtitleEl.innerText = 'Panel Staf Kasir';
        
        const logoutKasirHTML = `
            <button onclick="handleLogout()" class="tombol-kaca-merah text-[10px] uppercase font-bold tracking-wider px-3 py-1.5 shadow-sm flex items-center space-x-1">
                <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
                <span>Keluar</span>
            </button>
        `;
        actionsEl.innerHTML = logoutKasirHTML;
        
        if (sidebarFooter) {
            sidebarFooter.innerHTML = `
                <button onclick="handleLogout()" class="tombol-kaca-merah flex items-center space-x-3 w-full px-4 py-3 text-xs font-bold shadow-sm">
                    <i data-lucide="log-out" class="w-4 h-4"></i>
                    <span>Log Out Staf</span>
                </button>
            `;
        }
    } else if (currentView === 'kasir-login') {
        subtitleEl.innerText = 'Otorisasi Staf';
        actionsEl.innerHTML = `
            <button onclick="changeView('landing')" class="tombol-kaca-muda text-[10px] uppercase font-bold tracking-wider px-3 py-1.5 shadow-sm flex items-center space-x-1">
                <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
                <span>Kembali</span>
            </button>
        `;
    }
    
    lucide.createIcons();
}

// Render data sesuai kebutuhan tampilan aktif
function renderViewData(viewId) {
    if (viewId === 'menu') {
        document.getElementById('tampilan-meja-menu').innerText = `Meja ${getTable() || '--'}`;
        renderMenu();
    } else if (viewId === 'cart') {
        renderCart();
    } else if (viewId === 'status') {
        renderStatus();
    } else if (viewId === 'kasir-dashboard') {
        renderKasirDashboard();
    } else if (viewId === 'kasir-revenue') {
        renderRevenue();
    } else if (viewId === 'admin') {
        renderAdminMenu();
    }
}

// --- FITUR PELANGGAN ---

// Memilih nomor meja di halaman awal
function selectTable(num) {
    for (let i = 1; i <= 8; i++) {
        const btn = document.getElementById(`tombol-meja-${i}`);
        if (btn) {
            btn.className = "tombol-kaca-muda h-12 shadow-sm flex items-center justify-center font-bold text-sm text-coffee";
        }
    }
    
    const selectedBtn = document.getElementById(`tombol-meja-${num}`);
    if (selectedBtn) {
        selectedBtn.className = "tombol-kaca-stroberi h-12 shadow-pink-glow flex items-center justify-center font-bold text-sm border-none";
    }
    
    selectedTable = num;
}

// Konfirmasi memulai pesanan pelanggan
function startOrder() {
    if (!selectedTable) {
        alert('Silakan pilih nomor meja Anda terlebih dahulu!');
        return;
    }
    setTable(selectedTable);
    
    const orders = getOrders();
    const activeOrder = orders.find(o => o.table == selectedTable && o.status !== 'Done');
    if (activeOrder) {
        setActiveOrderId(activeOrder.id);
    } else {
        localStorage.removeItem(KEY_ACTIVE_ORDER_ID);
    }
    
    changeView('menu');
}

// Menyelesaikan sesi pelanggan aktif
function handleLogoutCustomer() {
    if (confirm('Apakah Anda ingin mengakhiri sesi meja ini? Keranjang belanja Anda akan dikosongkan.')) {
        localStorage.removeItem(KEY_TABLE);
        localStorage.removeItem(KEY_CART);
        localStorage.removeItem(KEY_ACTIVE_ORDER_ID);
        selectedTable = null;
        changeView('landing');
    }
}

// Mengatur kategori terpilih pada menu
function filterCategory(cat) {
    currentCategory = cat;
    
    const categories = ['All', 'Drinks', 'Food', 'Dessert'];
    categories.forEach(c => {
        const btn = document.getElementById(`tombol-kat-${c}`);
        if (btn) {
            if (c === cat) {
                btn.className = "tombol-kaca-stroberi px-4 py-2 font-bold text-xs shadow-sm";
            } else {
                btn.className = "tombol-kaca-muda px-4 py-2 font-bold text-xs shadow-sm";
            }
        }
    });
    
    renderMenu();
}

// Merender isi produk menu kafe dengan gaya glassmorphism
function renderMenu() {
    const grid = document.getElementById('grid-item-menu');
    if (!grid) return;
    grid.innerHTML = '';
    
    const menu = getMenu();
    const filtered = currentCategory === 'All' ? menu : menu.filter(item => item.category === currentCategory);
    
    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="col-span-2 sm:col-span-3 lg:col-span-4 py-16 text-center text-xs text-pink-400 font-bold flex flex-col items-center justify-center space-y-2 bg-white rounded-3xl border border-pink-50/50">
                <i data-lucide="alert-circle" class="w-8 h-8 text-pink-300"></i>
                <span>Belum ada item menu untuk kategori ini.</span>
            </div>
        `;
        lucide.createIcons();
        return;
    }
    
    filtered.forEach(item => {
        const card = document.createElement('div');
        card.className = "kartu-kaca p-4 flex flex-col justify-between";
        
        card.innerHTML = `
            <div class="space-y-3">
                <div class="w-full aspect-[4/3] rounded-2xl bg-gradient-to-br from-rose-200 via-pink-100 to-rose-300 flex items-center justify-center relative overflow-hidden group shadow-inner">
                    <div class="absolute -inset-10 bg-white/20 blur-2xl rotate-45 translate-y-[-50%] group-hover:translate-y-[100%] transition-transform duration-1000"></div>
                    <i data-lucide="${item.icon}" class="w-10 h-10 text-strawberry/75 transform transition-transform duration-300 group-hover:scale-125"></i>
                </div>
                <div>
                    <h4 class="font-extrabold text-xs text-coffee leading-tight">${item.name}</h4>
                    <p class="text-[9px] text-pink-400 font-medium mt-0.5 line-clamp-2">${item.description}</p>
                </div>
            </div>
            <div class="flex items-center justify-between mt-3.5 pt-3 border-t border-pink-50/30">
                <span class="font-extrabold text-xs text-strawberry">${formatRupiah(item.price)}</span>
                <button onclick="addToCart('${item.id}')" class="tombol-kaca-stroberi w-8 h-8 flex items-center justify-center shadow-sm">
                    <i data-lucide="plus" class="w-4 h-4"></i>
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
    
    lucide.createIcons();
}

// Menambahkan menu ke keranjang
function addToCart(itemId) {
    const menu = getMenu();
    const item = menu.find(i => i.id === itemId);
    if (!item) return;
    
    const cart = getCart();
    const existing = cart.find(c => c.id === itemId);
    
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            category: item.category,
            icon: item.icon,
            quantity: 1
        });
    }
    
    saveCart(cart);
    showToast(`${item.name} ditambahkan ke keranjang!`);
}

// Merender data pesanan di keranjang belanja dengan gaya glassmorphism
function renderCart() {
    const list = document.getElementById('daftar-item-keranjang');
    const summary = document.getElementById('bagian-ringkasan-keranjang');
    if (!list) return;
    
    const cart = getCart();
    list.innerHTML = '';
    
    if (cart.length === 0) {
        summary.classList.add('hidden');
        list.innerHTML = `
            <div class="flex flex-col items-center justify-center py-20 text-center space-y-4 kartu-kaca shadow-sm">
                <i data-lucide="shopping-cart" class="w-16 h-16 text-pink-300"></i>
                <div>
                    <h4 class="font-extrabold text-sm text-coffee">Keranjang Belanja Kosong</h4>
                    <p class="text-xs text-pink-400 mt-1">Silakan pilih makanan dan minuman terlebih dahulu.</p>
                </div>
                <button onclick="changeView('menu')" class="tombol-kaca-stroberi px-5 py-2.5 font-bold text-xs shadow-sm">
                    Jelajah Menu
                </button>
            </div>
        `;
        lucide.createIcons();
        return;
    }
    
    summary.classList.remove('hidden');
    
    cart.forEach(item => {
        const row = document.createElement('div');
        row.className = "kartu-kaca p-4 flex items-center justify-between";
        
        row.innerHTML = `
            <div class="flex items-center space-x-3.5">
                <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-100 to-pink-200 flex items-center justify-center shrink-0 shadow-inner">
                    <i data-lucide="${item.icon}" class="w-6 h-6 text-strawberry/70"></i>
                </div>
                <div>
                    <h4 class="font-extrabold text-xs text-coffee leading-tight">${item.name}</h4>
                    <p class="text-[10px] text-strawberry font-bold mt-0.5">${formatRupiah(item.price)}</p>
                </div>
            </div>
            
            <div class="flex items-center space-x-2.5">
                <button onclick="updateCartQuantity('${item.id}', -1)" class="tombol-kaca-muda w-7 h-7 flex items-center justify-center font-bold text-xs">
                    <i data-lucide="minus" class="w-3.5 h-3.5"></i>
                </button>
                <span class="font-bold text-xs text-coffee w-4 text-center">${item.quantity}</span>
                <button onclick="updateCartQuantity('${item.id}', 1)" class="tombol-kaca-muda w-7 h-7 flex items-center justify-center font-bold text-xs">
                    <i data-lucide="plus" class="w-3.5 h-3.5"></i>
                </button>
            </div>
        `;
        list.appendChild(row);
    });
    
    let subtotal = 0;
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });
    
    const tax = Math.round(subtotal * 0.1);
    const total = subtotal + tax;
    
    document.getElementById('subtotal-keranjang').innerText = formatRupiah(subtotal);
    document.getElementById('pajak-keranjang').innerText = formatRupiah(tax);
    document.getElementById('total-keranjang').innerText = formatRupiah(total);
    
    lucide.createIcons();
}

// Mengubah jumlah kuantitas produk dalam keranjang belanja
function updateCartQuantity(itemId, amount) {
    const cart = getCart();
    const item = cart.find(c => c.id === itemId);
    if (!item) return;
    
    item.quantity += amount;
    if (item.quantity <= 0) {
        const index = cart.indexOf(item);
        cart.splice(index, 1);
    }
    
    saveCart(cart);
    renderCart();
}

// Mengirimkan pesanan pelanggan ke antrean dapur
function submitOrder() {
    const cart = getCart();
    if (cart.length === 0) return;
    
    const table = getTable();
    if (!table) {
        alert('Sesi meja tidak terdeteksi. Harap kembali ke halaman pemilihan meja.');
        changeView('landing');
        return;
    }
    
    if (confirm('Kirim pesanan Anda ke dapur sekarang?')) {
        const orders = getOrders();
        const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
        const notes = document.getElementById('catatan-keranjang').value.trim();
        
        let subtotal = 0;
        cart.forEach(i => subtotal += i.price * i.quantity);
        const tax = Math.round(subtotal * 0.1);
        const total = subtotal + tax;
        
        const newOrder = {
            id: orderId,
            table: table,
            items: cart,
            notes: notes,
            total: total,
            timestamp: Date.now(),
            status: 'Pending'
        };
        
        orders.push(newOrder);
        saveOrders(orders);
        
        setActiveOrderId(orderId);
        saveCart([]);
        document.getElementById('catatan-keranjang').value = '';
        
        showToast('Pesanan dikirim ke dapur!');
        changeView('status');
    }
}

// Merender pelacakan status pesanan pelanggan dengan gaya glassmorphism
function renderStatus() {
    const container = document.getElementById('konten-status');
    if (!container) return;
    
    const activeOrderId = getActiveOrderId();
    const orders = getOrders();
    const activeOrder = orders.find(o => o.id === activeOrderId);
    
    if (!activeOrderId || !activeOrder) {
        container.innerHTML = `
            <div class="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <i data-lucide="clock" class="w-16 h-16 text-pink-300"></i>
                <div>
                    <h4 class="font-extrabold text-sm text-coffee">Tidak Ada Pesanan Aktif</h4>
                    <p class="text-xs text-pink-400 mt-1">Anda tidak memiliki antrean pesanan aktif saat ini.</p>
                </div>
                <button onclick="changeView('menu')" class="tombol-kaca-stroberi px-5 py-2.5 font-bold text-xs shadow-sm">
                    Pesan Sekarang
                </button>
            </div>
        `;
        lucide.createIcons();
        return;
    }
    
    const status = activeOrder.status;
    const statuses = ['Pending', 'Preparing', 'Ready', 'Done'];
    const activeIndex = statuses.indexOf(status);
    
    const statusDetails = {
        'Pending': { title: 'Pesanan Diterima', desc: 'Menunggu konfirmasi antrean dari kasir.', icon: 'inbox' },
        'Preparing': { title: 'Sedang Disiapkan', desc: 'Minuman & makanan sedang diracik di dapur.', icon: 'utensils' },
        'Ready': { title: 'Siap Disajikan', desc: 'Pramusaji akan segera membawanya ke meja Anda.', icon: 'bell' },
        'Done': { title: 'Selesai', desc: 'Terima kasih telah berkunjung ke kafe kami.', icon: 'check-circle' }
    };
    
    let stepperHTML = `<div class="space-y-6 my-6 relative pl-8 border-l-2 border-pink-100 ml-4">`;
    
    statuses.forEach((s, idx) => {
        const detail = statusDetails[s];
        const isCompleted = idx < activeIndex;
        const isActive = idx === activeIndex;
        
        let markerClass = "";
        let textClass = "";
        
        if (isCompleted) {
            markerClass = "bg-strawberry text-white scale-100 border border-white/30";
            textClass = "text-coffee font-bold opacity-60";
        } else if (isActive) {
            markerClass = "bg-white/90 backdrop-blur-md text-strawberry border border-strawberry scale-110 shadow-pink-glow ring-4 ring-pink-100 animate-pulse";
            textClass = "text-strawberry font-extrabold";
        } else {
            markerClass = "bg-white/40 backdrop-blur-md text-pink-200 border border-pink-100/50 scale-90";
            textClass = "text-pink-300 font-medium";
        }
        
        stepperHTML += `
            <div class="relative">
                <div class="absolute -left-[45px] top-0.5 w-8 h-8 rounded-full flex items-center justify-center select-none transition-all duration-300 ${markerClass}">
                    ${isCompleted ? '<i data-lucide="check" class="w-4 h-4"></i>' : `<i data-lucide="${detail.icon}" class="w-4 h-4"></i>`}
                </div>
                <div>
                    <h5 class="text-xs ${textClass}">${detail.title}</h5>
                    <p class="text-[10px] text-pink-400 mt-0.5 leading-relaxed">${detail.desc}</p>
                </div>
            </div>
        `;
    });
    
    stepperHTML += `</div>`;
    
    let itemsHTML = `
        <div class="kartu-kaca-pink mt-6 p-4.5 space-y-3">
            <div class="flex justify-between items-center border-b border-pink-100/30 pb-2.5">
                <span class="text-xs font-bold text-coffee">${activeOrder.id}</span>
                <span class="text-[9px] font-extrabold bg-white/60 text-strawberry px-2.5 py-1 rounded-full border border-pink-100/20">Meja ${activeOrder.table}</span>
            </div>
            <div class="divide-y divide-pink-50/20 max-h-[140px] overflow-y-auto pr-1">
    `;
    
    activeOrder.items.forEach(item => {
        itemsHTML += `
            <div class="py-2 flex items-center justify-between text-xs font-semibold">
                <span class="text-coffee flex items-center space-x-2">
                    <i data-lucide="${item.icon}" class="w-4 h-4 text-strawberry/70"></i>
                    <span>${item.name} <span class="text-pink-400 font-bold">x${item.quantity}</span></span>
                </span>
                <span class="text-coffee">${formatRupiah(item.price * item.quantity)}</span>
            </div>
        `;
    });
    
    itemsHTML += `</div>`;
    
    if (activeOrder.notes) {
        itemsHTML += `
            <div class="bg-white/40 p-2.5 rounded-2xl text-[10px] font-semibold text-coffee border border-pink-100/30">
                <span class="text-strawberry font-bold">Catatan:</span> ${activeOrder.notes}
            </div>
        `;
    }
    
    itemsHTML += `
            <div class="flex justify-between items-center border-t border-pink-100/30 pt-2.5 text-xs font-bold text-coffee">
                <span>Total Tagihan</span>
                <span class="text-strawberry font-extrabold">${formatRupiah(activeOrder.total)}</span>
            </div>
        </div>
    `;
    
    container.innerHTML = `
        <div class="mb-3 text-center">
            <p class="text-[11px] font-bold text-pink-400">Harap pantau halaman ini</p>
            <p class="text-[10px] text-pink-300">Pembaruan dilakukan secara real-time otomatis.</p>
        </div>
        ${stepperHTML}
        ${itemsHTML}
    `;
    
    lucide.createIcons();
}

// --- FITUR STAF KASIR ---

// Memproses aksi login staf kasir
function handleLogin() {
    const userEl = document.getElementById('username-masuk');
    const passEl = document.getElementById('password-masuk');
    const errEl = document.getElementById('eror-login');
    
    if (!userEl || !passEl || !errEl) return;
    
    const username = userEl.value.trim();
    const password = passEl.value.trim();
    
    if (username === 'kasir' && password === 'strawberry123') {
        localStorage.setItem(KEY_LOGGED_IN, 'true');
        userEl.value = '';
        passEl.value = '';
        errEl.classList.add('hidden');
        showToast('Login berhasil!');
        changeView('kasir-dashboard');
    } else {
        errEl.classList.remove('hidden');
    }
}

// Melakukan log out sesi staf kasir
function handleLogout() {
    if (confirm('Keluar dari sistem staf kasir?')) {
        localStorage.removeItem(KEY_LOGGED_IN);
        showToast('Sesi staf berakhir.');
        changeView('landing');
    }
}

// Mengatur filter tab pada dashboard kasir
function filterKasirOrders(filter) {
    currentKasirFilter = filter;
    
    const tabs = ['All', 'Pending', 'Preparing', 'Ready', 'Done'];
    tabs.forEach(t => {
        const btn = document.getElementById(`tab-k-${t}`);
        if (btn) {
            if (t === filter) {
                btn.className = "tombol-kaca-stroberi px-3.5 py-1.5 font-bold text-xs shadow-sm";
            } else {
                btn.className = "tombol-kaca-muda px-3.5 py-1.5 font-bold text-xs shadow-sm";
            }
        }
    });
    
    renderKasirDashboard();
}

// Memperbarui status pesanan di localStorage dan me-refresh dashboard kasir (Bug Fix)
function updateOrderStatus(orderId, newStatus) {
    const orders = getOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    order.status = newStatus;
    saveOrders(orders);
    
    renderKasirDashboard();
    showToast(`Status ${orderId} diubah menjadi ${newStatus}`);
}

// Merender seluruh antrean pesanan kasir dengan gaya glassmorphism
function renderKasirDashboard() {
    const list = document.getElementById('daftar-pesanan-kasir');
    if (!list) return;
    list.innerHTML = '';
    
    const orders = getOrders().reverse();
    const filtered = currentKasirFilter === 'All' ? orders : orders.filter(o => o.status === currentKasirFilter);
    
    if (filtered.length === 0) {
        list.innerHTML = `
            <div class="col-span-1 md:col-span-2 lg:col-span-3 flex flex-col items-center justify-center py-20 text-center space-y-4 kartu-kaca shadow-sm">
                <i data-lucide="clipboard-list" class="w-16 h-16 text-pink-300"></i>
                <div>
                    <h4 class="font-extrabold text-sm text-coffee">Tidak Ada Antrean</h4>
                    <p class="text-xs text-pink-400 mt-1">Belum ada pesanan masuk dengan kriteria ini.</p>
                </div>
            </div>
        `;
        lucide.createIcons();
        return;
    }
    
    filtered.forEach(order => {
        const card = document.createElement('div');
        card.className = "kartu-kaca p-4 flex flex-col justify-between space-y-3.5";
        
        let itemsText = "";
        order.items.forEach(item => {
            itemsText += `
                <div class="flex justify-between items-center text-xs font-semibold py-1">
                    <span class="text-coffee flex items-center space-x-1.5">
                        <i data-lucide="${item.icon}" class="w-3.5 h-3.5 text-strawberry/70"></i>
                        <span>${item.name} <span class="text-pink-400">x${item.quantity}</span></span>
                    </span>
                    <span class="text-coffee">${formatRupiah(item.price * item.quantity)}</span>
                </div>
            `;
        });
        
        let statusBadge = "";
        if (order.status === 'Pending') {
            statusBadge = `<span class="text-[9px] font-extrabold bg-yellow-50/50 text-yellow-600 px-2.5 py-0.5 rounded-full border border-yellow-100/30">Pending</span>`;
        } else if (order.status === 'Preparing') {
            statusBadge = `<span class="text-[9px] font-extrabold bg-blue-50/50 text-blue-600 px-2.5 py-0.5 rounded-full border border-blue-100/30">Diproses</span>`;
        } else if (order.status === 'Ready') {
            statusBadge = `<span class="text-[9px] font-extrabold bg-green-50/50 text-green-600 px-2.5 py-0.5 rounded-full border border-green-100/30">Siap</span>`;
        } else {
            statusBadge = `<span class="text-[9px] font-extrabold bg-pink-50/55 text-strawberry px-2.5 py-0.5 rounded-full border border-pink-100/30">Selesai</span>`;
        }
        
        let actionBtn = "";
        if (order.status === 'Pending') {
            actionBtn = `
                <button onclick="updateOrderStatus('${order.id}', 'Preparing')" class="tombol-kaca-biru w-full py-2 flex items-center justify-center space-x-1 font-bold text-xs shadow-sm">
                    <i data-lucide="play" class="w-3.5 h-3.5"></i>
                    <span>Mulai Racik</span>
                </button>
            `;
        } else if (order.status === 'Preparing') {
            actionBtn = `
                <button onclick="updateOrderStatus('${order.id}', 'Ready')" class="tombol-kaca-stroberi w-full py-2 flex items-center justify-center space-x-1 font-bold text-xs shadow-sm">
                    <i data-lucide="bell" class="w-3.5 h-3.5"></i>
                    <span>Siap Sajikan</span>
                </button>
            `;
        } else if (order.status === 'Ready') {
            actionBtn = `
                <button onclick="updateOrderStatus('${order.id}', 'Done')" class="tombol-kaca-stroberi w-full py-2 flex items-center justify-center space-x-1 font-bold text-xs shadow-sm">
                    <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
                    <span>Selesaikan Transaksi</span>
                </button>
            `;
        }
        
        const orderTime = new Date(order.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        
        card.innerHTML = `
            <div>
                <div class="flex justify-between items-center border-b border-pink-50/50 pb-2">
                    <div>
                        <h5 class="text-xs font-extrabold text-coffee">${order.id}</h5>
                        <p class="text-[9px] text-pink-300 font-bold">${orderTime}</p>
                    </div>
                    <div class="flex items-center space-x-1.5">
                        <span class="text-[9px] font-extrabold bg-strawberry-light text-strawberry px-2.5 py-1 rounded-full border border-pink-100/20">Meja ${order.table}</span>
                        ${statusBadge}
                    </div>
                </div>
                
                <div class="divide-y divide-pink-50/20 py-1.5">
                    ${itemsText}
                </div>
                
                ${order.notes ? `
                    <div class="kartu-kaca-pink p-2.5 text-[10px] font-semibold text-coffee mb-2">
                        <span class="text-strawberry font-bold">Catatan:</span> ${order.notes}
                    </div>
                ` : ''}
            </div>
            
            <div class="space-y-2">
                <div class="flex justify-between items-center text-xs font-bold text-coffee pt-2.5 border-t border-pink-50/30">
                    <span>Subtotal Tagihan</span>
                    <span class="text-strawberry font-extrabold">${formatRupiah(order.total)}</span>
                </div>
                
                <div class="flex items-center space-x-2">
                    <select onchange="updateOrderStatus('${order.id}', this.value)" class="flex-1 py-1.5 px-3 bg-white/50 backdrop-blur-sm border border-pink-100 rounded-xl text-[10px] font-bold text-coffee focus:outline-none">
                        <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Status: Pending</option>
                        <option value="Preparing" ${order.status === 'Preparing' ? 'selected' : ''}>Status: Preparing</option>
                        <option value="Ready" ${order.status === 'Ready' ? 'selected' : ''}>Status: Ready</option>
                        <option value="Done" ${order.status === 'Done' ? 'selected' : ''}>Status: Selesai</option>
                    </select>
                </div>
                
                ${actionBtn ? `<div class="mt-1">${actionBtn}</div>` : ''}
            </div>
        `;
        list.appendChild(card);
    });
    
    lucide.createIcons();
}

// Merender rekap pemasukan transaksi selesai hari ini dengan gaya glassmorphism
function renderRevenue() {
    const totalDisplay = document.getElementById('tampilan-total-pendapatan');
    const countDisplay = document.getElementById('tampilan-jumlah-pendapatan');
    const list = document.getElementById('daftar-pesanan-pendapatan');
    
    if (!totalDisplay || !countDisplay || !list) return;
    list.innerHTML = '';
    
    const orders = getOrders();
    const todayStr = new Date().toDateString();
    
    const doneOrdersToday = orders.filter(order => {
        const orderDate = new Date(order.timestamp).toDateString();
        return order.status === 'Done' && orderDate === todayStr;
    });
    
    let totalRevenue = 0;
    doneOrdersToday.forEach(o => {
        totalRevenue += o.total;
    });
    
    totalDisplay.innerText = formatRupiah(totalRevenue);
    countDisplay.innerText = `${doneOrdersToday.length} pesanan diselesaikan hari ini`;
    
    if (doneOrdersToday.length === 0) {
        list.innerHTML = `
            <div class="col-span-1 md:col-span-2 p-6 text-center text-xs text-pink-400 font-bold flex flex-col items-center justify-center space-y-2 kartu-kaca shadow-sm">
                <i data-lucide="alert-circle" class="w-8 h-8 text-pink-300"></i>
                <span>Belum ada transaksi selesai hari ini.</span>
            </div>
        `;
        lucide.createIcons();
        return;
    }
    
    doneOrdersToday.reverse().forEach(order => {
        const orderTime = new Date(order.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        const item = document.createElement('div');
        item.className = "kartu-kaca p-4.5 flex items-center justify-between text-xs font-semibold";
        
        item.innerHTML = `
            <div>
                <p class="text-coffee font-extrabold">${order.id}</p>
                <p class="text-[9px] text-pink-400 font-bold flex items-center space-x-1 mt-0.5">
                    <i data-lucide="table" class="w-3 h-3 text-strawberry/60"></i>
                    <span>Meja ${order.table} • ${orderTime}</span>
                </p>
            </div>
            <div class="text-right">
                <p class="text-strawberry font-extrabold">${formatRupiah(order.total)}</p>
                <p class="text-[9px] text-pink-300 font-bold">${order.items.length} Item Menu</p>
            </div>
        `;
        list.appendChild(item);
    });
    
    lucide.createIcons();
}

// --- FITUR ADMIN CRUD ---

// Merender panel manajemen item menu dengan gaya glassmorphism
function renderAdminMenu() {
    const list = document.getElementById('daftar-menu-admin');
    if (!list) return;
    list.innerHTML = '';
    
    const menu = getMenu();
    
    menu.forEach(item => {
        const row = document.createElement('div');
        row.className = "kartu-kaca p-3.5 flex items-center justify-between";
        
        row.innerHTML = `
            <div class="flex items-center space-x-3.5">
                <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-100 to-pink-200 flex items-center justify-center shrink-0 shadow-inner">
                    <i data-lucide="${item.icon}" class="w-5 h-5 text-strawberry/70"></i>
                </div>
                <div>
                    <h4 class="font-extrabold text-xs text-coffee leading-tight">${item.name}</h4>
                    <p class="text-[9px] text-pink-400 font-bold mt-0.5">${item.category} • ${formatRupiah(item.price)}</p>
                </div>
            </div>
            
            <div class="flex items-center space-x-2">
                <button onclick="openEditMenuModal('${item.id}')" class="tombol-kaca-biru px-3 py-1.5 text-[10px] font-bold shadow-sm">Ubah</button>
                <button onclick="deleteMenuItem('${item.id}')" class="tombol-kaca-merah px-3 py-1.5 text-[10px] font-bold shadow-sm">Hapus</button>
            </div>
        `;
        list.appendChild(row);
    });
    
    lucide.createIcons();
}

// Membuka modal tambah menu baru
function openAddMenuModal() {
    document.getElementById('judul-modal').innerText = "Tambah Item Menu";
    document.getElementById('modal-item-id').value = "";
    document.getElementById('modal-item-nama').value = "";
    document.getElementById('modal-item-harga').value = "";
    document.getElementById('modal-item-kategori').value = "Drinks";
    document.getElementById('modal-item-ikon').value = "coffee";
    document.getElementById('modal-item-deskripsi').value = "";
    document.getElementById('eror-modal').classList.add('hidden');
    
    const modal = document.getElementById('modal-admin');
    const content = document.getElementById('konten-modal-admin');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        content.classList.remove('scale-95', 'opacity-0');
        content.classList.add('scale-100', 'opacity-100');
    }, 50);
}

// Membuka modal ubah menu lama
function openEditMenuModal(itemId) {
    const menu = getMenu();
    const item = menu.find(i => i.id === itemId);
    if (!item) return;
    
    document.getElementById('judul-modal').innerText = "Ubah Item Menu";
    document.getElementById('modal-item-id').value = item.id;
    document.getElementById('modal-item-nama').value = item.name;
    document.getElementById('modal-item-harga').value = item.price;
    document.getElementById('modal-item-kategori').value = item.category;
    document.getElementById('modal-item-ikon').value = item.icon;
    document.getElementById('modal-item-deskripsi').value = item.description;
    document.getElementById('eror-modal').classList.add('hidden');
    
    const modal = document.getElementById('modal-admin');
    const content = document.getElementById('konten-modal-admin');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        content.classList.remove('scale-95', 'opacity-0');
        content.classList.add('scale-100', 'opacity-100');
    }, 50);
}

// Menutup modal manajemen menu
function closeMenuModal() {
    const modal = document.getElementById('modal-admin');
    const content = document.getElementById('konten-modal-admin');
    
    content.classList.remove('scale-100', 'opacity-100');
    content.classList.add('scale-95', 'opacity-0');
    
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 180);
}

// Menyimpan masukan penambahan atau perubahan menu
function saveMenuItem() {
    const id = document.getElementById('modal-item-id').value;
    const name = document.getElementById('modal-item-nama').value.trim();
    const price = parseInt(document.getElementById('modal-item-harga').value);
    const category = document.getElementById('modal-item-kategori').value;
    const icon = document.getElementById('modal-item-ikon').value;
    const description = document.getElementById('modal-item-deskripsi').value.trim();
    const errorEl = document.getElementById('eror-modal');
    
    if (!name || isNaN(price) || price <= 0 || !icon || !description) {
        errorEl.classList.remove('hidden');
        return;
    }
    
    errorEl.classList.add('hidden');
    
    const menu = getMenu();
    
    if (id) {
        const item = menu.find(i => i.id === id);
        if (item) {
            item.name = name;
            item.price = price;
            item.category = category;
            item.icon = icon;
            item.description = description;
        }
    } else {
        const newId = 'm-' + Math.floor(1000 + Math.random() * 9000);
        menu.push({
            id: newId,
            name,
            price,
            category,
            icon,
            description
        });
    }
    
    saveMenu(menu);
    closeMenuModal();
    renderAdminMenu();
    showToast("Item menu berhasil disimpan!");
}

// Menghapus item menu
function deleteMenuItem(itemId) {
    if (confirm("Hapus produk menu ini secara permanen?")) {
        const menu = getMenu();
        const filtered = menu.filter(item => item.id !== itemId);
        saveMenu(filtered);
        renderAdminMenu();
        showToast("Menu berhasil dihapus.");
    }
}

// Mengembalikan data menu ke setelan standar bawaan awal
function resetMenuToDefault() {
    if (confirm("Setel ulang daftar menu ke bawaan asli kafe? Seluruh perubahan modifikasi Anda akan terhapus.")) {
        localStorage.removeItem(KEY_MENU);
        renderAdminMenu();
        showToast("Menu dikembalikan ke bawaan.");
    }
}

// Alur pembuka aplikasi pertama kali (startup)
window.onload = function() {
    getMenu();
    
    if (localStorage.getItem(KEY_LOGGED_IN)) {
        changeView('kasir-dashboard');
    } else if (getTable()) {
        changeView('menu');
    } else {
        changeView('landing');
    }
    
    // Polling berkala setiap 2 detik untuk status, dashboard antrean, dan rekap omset
    setInterval(() => {
        if (currentView === 'status') {
            renderStatus();
        } else if (currentView === 'kasir-dashboard') {
            renderKasirDashboard();
        } else if (currentView === 'kasir-revenue') {
            renderRevenue();
        }
    }, 2000);
    
    updateCartBadge();
    
    // Inisialisasi awal seluruh ikon Lucide di dokumen
    lucide.createIcons();
};

// Ekspos semua fungsi yang dipanggil lewat inline onclick agar dapat diakses secara global di window
window.selectTable = selectTable;
window.startOrder = startOrder;
window.changeView = changeView;
window.handleLogoutCustomer = handleLogoutCustomer;
window.filterCategory = filterCategory;
window.addToCart = addToCart;
window.updateCartQuantity = updateCartQuantity;
window.submitOrder = submitOrder;
window.handleLogin = handleLogin;
window.handleLogout = handleLogout;
window.filterKasirOrders = filterKasirOrders;
window.updateOrderStatus = updateOrderStatus;
window.resetMenuToDefault = resetMenuToDefault;
window.openAddMenuModal = openAddMenuModal;
window.openEditMenuModal = openEditMenuModal;
window.closeMenuModal = closeMenuModal;
window.saveMenuItem = saveMenuItem;
window.deleteMenuItem = deleteMenuItem;
