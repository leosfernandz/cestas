/* ==========================================================================
   CestaPro Boutique — Lógica do Painel Administrativo / ERP do Lojista
   ========================================================================== */

let currentStep = 0;
const TOTAL_STEPS = 5;
let selectedClientId = null;
let selectedBasketId = null;
let currentOrderExtras = [];
let currentCalcResult = null;
let catalogExtraFilter = 'ALL';
let builderIngredients = [];
let activeProductionOrderId = null;

window.addEventListener('DOMContentLoaded', () => {
    loadState();
    applyAdminBranding();
    checkAdminAuthState();

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#order-client-search') && !e.target.closest('#order-client-dropdown')) {
            const dd = document.getElementById('order-client-dropdown');
            if (dd) dd.classList.add('hidden');
        }
    });
});

function applyAdminBranding() {
    const s = appState.settings;
    document.title = `Painel Lojista (ERP) — ${s.brandName}`;
    const cfgName = document.getElementById('cfg-brand-name');
    const cfgCity = document.getElementById('cfg-brand-city');
    const cfgWa = document.getElementById('cfg-whatsapp');
    const cfgPin = document.getElementById('cfg-admin-pin');

    if (cfgName) cfgName.value = s.brandName;
    if (cfgCity) cfgCity.value = s.city;
    if (cfgWa) cfgWa.value = s.whatsapp;
    if (cfgPin) cfgPin.value = s.adminPin;
}

// --- AUTENTICAÇÃO POR PIN ---
function checkAdminAuthState() {
    const isUnlocked = sessionStorage.getItem('cestapro_admin_unlocked') === 'true';
    const lockScreen = document.getElementById('admin-lock-screen');
    const appMain = document.getElementById('admin-app-container');

    if (isUnlocked) {
        if (lockScreen) lockScreen.classList.add('hidden');
        if (appMain) appMain.classList.remove('hidden');
        bootAdminDashboard();
    } else {
        if (lockScreen) lockScreen.classList.remove('hidden');
        if (appMain) appMain.classList.add('hidden');
        const pinInput = document.getElementById('admin-login-pin');
        if (pinInput) setTimeout(() => pinInput.focus(), 50);
    }
}

function submitAdminLogin() {
    const input = document.getElementById('admin-login-pin');
    const typed = (input?.value || '').trim();
    if (typed === appState.settings.adminPin) {
        sessionStorage.setItem('cestapro_admin_unlocked', 'true');
        checkAdminAuthState();
        showToast('Bem-vindo ao Painel Lojista!', 'success');
    } else {
        showToast('PIN incorreto. Tente novamente.', 'error');
        if (input) {
            input.value = '';
            input.focus();
        }
    }
}

function lockAdminSession() {
    sessionStorage.removeItem('cestapro_admin_unlocked');
    checkAdminAuthState();
}

function bootAdminDashboard() {
    initCalculatorDefaults();
    initCarouselSwipe();
    renderOrdersTable();
    renderClientsList();
    renderCatalog();
}

// Sincronização em tempo real quando um cliente fecha pedido no index.html
function onExternalStateSync() {
    if (sessionStorage.getItem('cestapro_admin_unlocked') === 'true') {
        renderOrdersTable();
        renderClientsList();
        showToast('🔔 Novo pedido recebido da Loja Online!', 'success');
    }
}

function saveStoreSettings() {
    appState.settings.brandName = document.getElementById('cfg-brand-name').value.trim() || DEFAULT_SETTINGS.brandName;
    appState.settings.city = document.getElementById('cfg-brand-city').value.trim() || DEFAULT_SETTINGS.city;
    appState.settings.whatsapp = document.getElementById('cfg-whatsapp').value.trim() || DEFAULT_SETTINGS.whatsapp;
    appState.settings.adminPin = document.getElementById('cfg-admin-pin').value.trim() || '1234';
    saveState();
    applyAdminBranding();
    showToast('Configurações da loja salvas e sincronizadas!', 'success');
}

function updateHeaderBadges() {
    const cb = document.getElementById('clients-badge');
    const ob = document.getElementById('orders-badge');
    if (cb) cb.textContent = appState.clients.length;
    if (ob) ob.textContent = appState.orders.length;
}

function switchTab(tabName) {
    const tabs = ['orders', 'calculator', 'clients', 'catalog'];
    tabs.forEach(t => {
        const view = document.getElementById(`view-${t}`);
        const btn = document.getElementById(`tab-btn-${t}`);
        if (!view || !btn) return;
        if (t === tabName) {
            view.classList.remove('hidden');
            btn.className = 'tab-btn flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition bg-brand-600 text-white whitespace-nowrap cursor-pointer';
        } else {
            view.classList.add('hidden');
            btn.className = 'tab-btn flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white transition whitespace-nowrap cursor-pointer';
        }
    });
    if (tabName === 'clients') renderClientsList();
    if (tabName === 'orders') renderOrdersTable();
    if (tabName === 'catalog') renderCatalog();
}

// --- CARROSSEL DE 5 ETAPAS ---
function goToStep(stepIndex) {
    currentStep = Math.max(0, Math.min(TOTAL_STEPS - 1, stepIndex));
    const track = document.getElementById('order-carousel-track');
    if (track) track.style.transform = `translateX(-${currentStep * 100}%)`;

    document.querySelectorAll('.step-pill').forEach((pill, idx) => {
        const badge = pill.querySelector('span:first-child');
        if (idx === currentStep) {
            pill.className = 'step-pill flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap bg-brand-600 text-white shadow-xs cursor-pointer';
            badge.className = 'w-5 h-5 rounded-full bg-white/25 text-white flex items-center justify-center text-[11px]';
        } else if (idx < currentStep) {
            pill.className = 'step-pill flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-pointer';
            badge.className = 'w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[11px]';
        } else {
            pill.className = 'step-pill flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap text-slate-600 hover:bg-slate-100 cursor-pointer';
            badge.className = 'w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[11px]';
        }
    });

    const dots = document.getElementById('carousel-dots')?.children;
    if (dots) {
        for (let i = 0; i < dots.length; i++) {
            dots[i].className = i === currentStep ? 'w-5 h-2 rounded-full bg-brand-600 transition-all' : 'w-2 h-2 rounded-full bg-slate-300 transition-all';
        }
    }

    const prevBtn = document.getElementById('carousel-prev-btn');
    const nextBtn = document.getElementById('carousel-next-btn');
    if (prevBtn) prevBtn.disabled = currentStep === 0;
    if (nextBtn) {
        if (currentStep === TOTAL_STEPS - 1) nextBtn.classList.add('hidden');
        else nextBtn.classList.remove('hidden');
    }
    if (currentStep === 4) updateStep5Review();
}

function nextStep() { if (currentStep < TOTAL_STEPS - 1) goToStep(currentStep + 1); }
function prevStep() { if (currentStep > 0) goToStep(currentStep - 1); }

function initCarouselSwipe() {
    const viewport = document.getElementById('order-carousel-viewport');
    if (!viewport) return;
    let startX = 0, startY = 0;
    viewport.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
    viewport.addEventListener('touchend', (e) => {
        const diffX = e.changedTouches[0].clientX - startX;
        const diffY = e.changedTouches[0].clientY - startY;
        if (Math.abs(diffX) > 65 && Math.abs(diffX) > Math.abs(diffY) * 1.5) {
            if (diffX < 0) nextStep(); else prevStep();
        }
    }, { passive: true });
}

// --- CLIENTES & CRM DE PRESENTEADOS ---
function filterSavedClientsDropdown() {
    const query = document.getElementById('order-client-search').value.trim().toLowerCase();
    const dropdown = document.getElementById('order-client-dropdown');
    const matches = appState.clients.filter(c =>
        c.name.toLowerCase().includes(query) ||
        (c.phone && c.phone.toLowerCase().includes(query))
    );
    if (matches.length === 0) {
        dropdown.innerHTML = `<div class="p-3 text-xs text-slate-500 text-center">Nenhum cliente encontrado.</div>`;
    } else {
        dropdown.innerHTML = matches.map(c => `
            <button type="button" onclick="selectSavedClientForOrder('${c.id}')" class="w-full text-left px-3.5 py-2.5 hover:bg-brand-50 transition flex items-center justify-between gap-2 cursor-pointer">
                <div>
                    <div class="text-xs font-bold text-slate-900">${c.name}</div>
                    <div class="text-[11px] text-slate-500">${c.phone || ''} ${c.address ? '• ' + c.address : ''}</div>
                </div>
                <span class="text-[11px] font-semibold text-brand-600 shrink-0">Selecionar</span>
            </button>
        `).join('');
    }
    dropdown.classList.remove('hidden');
}

function selectSavedClientForOrder(clientId) {
    const client = appState.clients.find(c => c.id === clientId);
    if (!client) return;
    selectedClientId = client.id;
    document.getElementById('order-client').value = client.name;
    document.getElementById('order-phone').value = client.phone || '';
    document.getElementById('order-address').value = client.address || '';
    document.getElementById('order-client-search').value = '';
    document.getElementById('order-client-dropdown').classList.add('hidden');
    const banner = document.getElementById('linked-client-banner');
    banner.classList.remove('hidden');
    banner.classList.add('flex');
    document.getElementById('linked-client-name-label').textContent = client.name;
    recalculateOrder();
}

function unlinkSavedClient() {
    selectedClientId = null;
    const banner = document.getElementById('linked-client-banner');
    banner.classList.add('hidden');
    banner.classList.remove('flex');
    document.getElementById('order-client').value = '';
    document.getElementById('order-phone').value = '';
    document.getElementById('order-recipient').value = '';
    document.getElementById('order-address').value = '';
}

function startOrderWithClient(clientId) {
    switchTab('calculator');
    goToStep(0);
    selectSavedClientForOrder(clientId);
}

function saveClientFromTab() {
    const editId = document.getElementById('client-edit-id').value;
    const name = document.getElementById('client-name').value.trim();
    const phone = document.getElementById('client-phone').value.trim();
    const instagram = document.getElementById('client-instagram').value.trim();
    const address = document.getElementById('client-address').value.trim();
    const notes = document.getElementById('client-notes').value.trim();

    if (!name) {
        showToast('Informe o nome completo do cliente.', 'error');
        return;
    }

    if (editId) {
        const idx = appState.clients.findIndex(c => c.id === editId);
        if (idx !== -1) appState.clients[idx] = { id: editId, name, phone, instagram, address, notes };
        showToast('Cliente atualizado!', 'success');
    } else {
        appState.clients.unshift({ id: 'cli-' + Date.now(), name, phone, instagram, address, notes });
        showToast('Cliente cadastrado!', 'success');
    }

    saveState();
    resetClientForm();
    renderClientsList();
}

function editClientInTab(clientId) {
    const c = appState.clients.find(x => x.id === clientId);
    if (!c) return;
    document.getElementById('client-form-title').textContent = 'Editar Cliente';
    document.getElementById('client-cancel-edit-btn').classList.remove('hidden');
    document.getElementById('client-edit-id').value = c.id;
    document.getElementById('client-name').value = c.name;
    document.getElementById('client-phone').value = c.phone || '';
    document.getElementById('client-instagram').value = c.instagram || '';
    document.getElementById('client-address').value = c.address || '';
    document.getElementById('client-notes').value = c.notes || '';
}

function resetClientForm() {
    document.getElementById('client-form-title').textContent = 'Cadastrar Cliente';
    document.getElementById('client-cancel-edit-btn').classList.add('hidden');
    document.getElementById('client-edit-id').value = '';
    document.getElementById('client-name').value = '';
    document.getElementById('client-phone').value = '';
    document.getElementById('client-instagram').value = '';
    document.getElementById('client-address').value = '';
    document.getElementById('client-notes').value = '';
}

function confirmDeleteClient(clientId) {
    showConfirmModal('Excluir Cliente', 'Remover este cliente da base? Os pedidos registrados permanecem no histórico.', () => {
        appState.clients = appState.clients.filter(c => c.id !== clientId);
        saveState();
        renderClientsList();
        showToast('Cliente removido.', 'info');
    });
}

function sendAnnualMarketingWhatsApp(clientId, orderId) {
    const client = appState.clients.find(c => c.id === clientId);
    const order = appState.orders.find(o => o.id === orderId);
    if (!client || !order) return;

    const cleanPhone = (client.phone || '').replace(/\D/g, '');
    const recipientInfo = order.recipient && order.recipient !== 'Próprio / Não informado'
        ? `para *${order.recipient}*`
        : '';
    const msg = [
        `Olá, *${client.name}*! Tudo bem? ✨`,
        `Aqui é da *${appState.settings.brandName}*!`,
        `Lembramos que há cerca de 1 ano você surpreendeu ${recipientInfo} na ocasião de *${order.occasion}* com o nosso *${order.basketName}*. 🎁`,
        `Como essa data especial está chegando novamente, preparamos condições exclusivas de reserva antecipada para você este ano. Quer ver as novidades?`
    ].join('\n');

    if (cleanPhone.length >= 10) {
        const fullPhone = cleanPhone.startsWith('55') ? cleanPhone : '55' + cleanPhone;
        window.open(`https://wa.me/${fullPhone}?text=${encodeURIComponent(msg)}`, '_blank');
    } else {
        const ta = document.createElement('textarea');
        ta.value = msg;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        showToast('Mensagem de remarketing copiada (cliente sem DDD/número completo).', 'info');
    }
}

function renderClientsList() {
    updateHeaderBadges();
    const query = (document.getElementById('clients-search-input')?.value || '').trim().toLowerCase();
    const container = document.getElementById('clients-cards-grid');
    if (!container) return;

    const filtered = appState.clients.filter(c => {
        const clientOrders = appState.orders.filter(o => o.clientId === c.id || o.client.toLowerCase() === c.name.toLowerCase());
        const matchesOrderMeta = clientOrders.some(o =>
            (o.recipient && o.recipient.toLowerCase().includes(query)) ||
            (o.occasion && o.occasion.toLowerCase().includes(query))
        );
        return c.name.toLowerCase().includes(query) ||
            (c.phone && c.phone.toLowerCase().includes(query)) ||
            (c.address && c.address.toLowerCase().includes(query)) ||
            matchesOrderMeta;
    });

    if (filtered.length === 0) {
        container.innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">Nenhum cliente encontrado.</div>`;
        return;
    }

    container.innerHTML = filtered.map(c => {
        const clientOrders = appState.orders.filter(o => o.clientId === c.id || o.client.toLowerCase() === c.name.toLowerCase());
        const totalSpent = clientOrders.reduce((sum, o) => sum + (o.totalRevenue || 0), 0);

        const historyHtml = clientOrders.length > 0
            ? `<div class="bg-slate-50 rounded-xl p-3 border border-slate-200/80 space-y-2">
                <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">🎁 Histórico de Presentes & Datas Recorrentes</span>
                <div class="space-y-2">
                    ${clientOrders.map(o => `
                        <div class="bg-white rounded-lg p-2.5 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                            <div>
                                <div class="font-bold text-slate-800">${formatDateBR(o.deliveryDate || o.createdAt)} • <span class="text-brand-700">${o.occasion}</span></div>
                                <div class="text-[11px] text-slate-600 mt-0.5">
                                    Presenteado(a): <strong>${o.recipient || 'Não informado'}</strong> • Item: <span>${o.basketName}</span> (${formatBRL(o.totalRevenue)})
                                </div>
                            </div>
                            <button type="button" onclick="sendAnnualMarketingWhatsApp('${c.id}', '${o.id}')" class="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold shrink-0 transition cursor-pointer">
                                📲 Lembrar p/ Próximo Ano
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>`
            : `<p class="text-[11px] text-slate-400 italic">Nenhum pedido registrado para este cliente ainda.</p>`;

        return `
            <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3">
                <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                        <div class="flex items-center gap-2 flex-wrap">
                            <h4 class="font-extrabold text-slate-900 text-base">${c.name}</h4>
                            <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">${clientOrders.length} pedido(s) • ${formatBRL(totalSpent)}</span>
                        </div>
                        <div class="text-xs text-slate-500 flex flex-wrap items-center gap-2 mt-1">
                            <span>📱 ${c.phone || 'Sem telefone'}</span>
                            ${c.instagram ? `<span class="text-brand-600 font-medium">${c.instagram}</span>` : ''}
                            ${c.address ? `<span>• 📍 ${c.address}</span>` : ''}
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" onclick="startOrderWithClient('${c.id}')" class="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-bold cursor-pointer">+ Novo Pedido</button>
                        <button type="button" onclick="editClientInTab('${c.id}')" class="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer">Editar</button>
                        <button type="button" onclick="confirmDeleteClient('${c.id}')" class="px-2 py-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 text-[11px] font-bold cursor-pointer">✕</button>
                    </div>
                </div>

                ${c.notes ? `<p class="text-xs text-amber-900 bg-amber-50/70 rounded-xl px-3 py-2 border border-amber-100">📝 ${c.notes}</p>` : ''}
                ${historyHtml}
            </div>
        `;
    }).join('');
}

// --- MOTOR DE CÁLCULO MANUAL & PEDIDOS ---
function populateBasketSelect() { renderBasketCardsSelector(); }

function initCalculatorDefaults() {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const dateEl = document.getElementById('order-date');
    if (dateEl) dateEl.value = tomorrow;
    if (!selectedBasketId && appState.baskets.length > 0) selectedBasketId = appState.baskets[0].id;
    populateBasketSelect();
    populateExtrasSelect();
    onBasketSelectChange();
    renderOrderExtrasList();
    goToStep(0);
}

function renderBasketCardsSelector() {
    const container = document.getElementById('basket-cards-selector');
    if (!container) return;
    container.innerHTML = appState.baskets.map(b => {
        const isSelected = b.id === selectedBasketId;
        const marginPct = b.price > 0 ? ((b.price - b.cost) / b.price) * 100 : 0;
        return `
            <button type="button" onclick="selectBasketCard('${b.id}')" class="w-full text-left p-3.5 rounded-xl border-2 transition flex items-center justify-between gap-3 cursor-pointer ${isSelected ? 'border-brand-600 bg-brand-50/40' : 'border-slate-200 hover:border-slate-300 bg-white'}">
                <div class="flex items-center gap-3">
                    <div class="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected ? 'border-brand-600' : 'border-slate-300'}">
                        ${isSelected ? '<div class="w-2.5 h-2.5 rounded-full bg-brand-600"></div>' : ''}
                    </div>
                    <div>
                        <span class="text-sm font-bold text-slate-900 block">${b.name}</span>
                        <span class="text-[11px] text-slate-500">Custo: ${formatBRL(b.cost)} • Margem: ${marginPct.toFixed(0)}%</span>
                    </div>
                </div>
                <span class="text-sm font-extrabold text-brand-700 shrink-0">${formatBRL(b.price)}</span>
            </button>
        `;
    }).join('');
}

function selectBasketCard(basketId) {
    selectedBasketId = basketId;
    renderBasketCardsSelector();
    onBasketSelectChange();
}

function populateExtrasSelect() {
    const select = document.getElementById('extra-preset-select');
    if (!select) return;
    select.innerHTML = appState.extras.map(e =>
        `<option value="${e.id}">${e.name} (+${formatBRL(e.price)} | Custo ${formatBRL(e.cost)})</option>`
    ).join('');
}

function onBasketSelectChange() {
    const basket = appState.baskets.find(b => b.id === selectedBasketId) || appState.baskets[0];
    if (!basket) return;
    selectedBasketId = basket.id;
    document.getElementById('order-basket-cost').value = basket.cost.toFixed(2);
    document.getElementById('order-basket-price').value = basket.price.toFixed(2);
    document.getElementById('selected-basket-info').innerHTML = `<strong>Ficha Técnica:</strong> ${basket.description || 'Sem descrição.'}`;
    recalculateOrder();
}

function addPresetExtraToOrder() {
    const extraId = document.getElementById('extra-preset-select').value;
    const item = appState.extras.find(e => e.id === extraId);
    if (!item) return;
    const existing = currentOrderExtras.find(x => x.presetId === item.id);
    if (existing) existing.qty += 1;
    else currentOrderExtras.push({ uid: 'ext-' + Date.now() + Math.random().toString(36).slice(2, 6), presetId: item.id, name: item.name, qty: 1, unitCost: item.cost, unitPrice: item.price });
    renderOrderExtrasList();
    recalculateOrder();
}

function addCustomExtraRow() {
    currentOrderExtras.push({ uid: 'ext-' + Date.now() + Math.random().toString(36).slice(2, 6), presetId: null, name: 'Item Avulso', qty: 1, unitCost: 10.00, unitPrice: 20.00 });
    renderOrderExtrasList();
    recalculateOrder();
}

function updateOrderExtra(uid, field, value) {
    const item = currentOrderExtras.find(x => x.uid === uid);
    if (!item) return;
    if (field === 'name') item.name = value;
    if (field === 'qty') item.qty = Math.max(1, parseInt(value) || 1);
    if (field === 'unitCost') item.unitCost = Math.max(0, parseFloat(value) || 0);
    if (field === 'unitPrice') item.unitPrice = Math.max(0, parseFloat(value) || 0);
    recalculateOrder();
}

function removeOrderExtra(uid) {
    currentOrderExtras = currentOrderExtras.filter(x => x.uid !== uid);
    renderOrderExtrasList();
    recalculateOrder();
}

function renderOrderExtrasList() {
    const container = document.getElementById('order-extras-list');
    if (!container) return;
    if (currentOrderExtras.length === 0) {
        container.innerHTML = `<div class="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-xs text-slate-400">Nenhum item adicional incluído.</div>`;
        return;
    }
    container.innerHTML = currentOrderExtras.map(item => `
        <div class="grid grid-cols-12 gap-2 items-center bg-slate-50 border border-slate-200/90 p-2.5 rounded-xl">
            <div class="col-span-12 sm:col-span-5"><input type="text" value="${item.name}" oninput="updateOrderExtra('${item.uid}', 'name', this.value)" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium bg-white"></div>
            <div class="col-span-3 sm:col-span-2"><input type="number" min="1" value="${item.qty}" oninput="updateOrderExtra('${item.uid}', 'qty', this.value)" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-center font-semibold bg-white"></div>
            <div class="col-span-4 sm:col-span-2"><input type="number" step="0.01" min="0" value="${item.unitCost}" oninput="updateOrderExtra('${item.uid}', 'unitCost', this.value)" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs bg-white"></div>
            <div class="col-span-4 sm:col-span-2"><input type="number" step="0.01" min="0" value="${item.unitPrice}" oninput="updateOrderExtra('${item.uid}', 'unitPrice', this.value)" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold text-brand-700 bg-white"></div>
            <div class="col-span-1 flex justify-end"><button type="button" onclick="removeOrderExtra('${item.uid}')" class="p-1.5 text-slate-400 hover:text-rose-600 font-bold text-xs cursor-pointer">✕</button></div>
        </div>
    `).join('');
}

function setDeliveryPreset(mode) {
    const realCost = parseFloat(document.getElementById('order-delivery-cost').value) || 0;
    document.getElementById('order-delivery-charged').value = mode === 'pass' ? realCost.toFixed(2) : '0.00';
    recalculateOrder();
}

function onPaymentMethodChange() {
    const select = document.getElementById('order-payment-method');
    if (select.value !== 'custom') document.getElementById('order-payment-fee').value = select.value;
    recalculateOrder();
}

function recalculateOrder() {
    const basketQty = Math.max(1, parseInt(document.getElementById('order-basket-qty').value) || 1);
    const basketUnitCost = Math.max(0, parseFloat(document.getElementById('order-basket-cost').value) || 0);
    const basketUnitPrice = Math.max(0, parseFloat(document.getElementById('order-basket-price').value) || 0);

    const extrasTotalCost = currentOrderExtras.reduce((acc, item) => acc + (item.unitCost * item.qty), 0);
    const extrasTotalPrice = currentOrderExtras.reduce((acc, item) => acc + (item.unitPrice * item.qty), 0);

    const productsCost = (basketUnitCost * basketQty) + extrasTotalCost;
    const productsPrice = (basketUnitPrice * basketQty) + extrasTotalPrice;

    const deliveryCost = Math.max(0, parseFloat(document.getElementById('order-delivery-cost').value) || 0);
    const deliveryCharged = Math.max(0, parseFloat(document.getElementById('order-delivery-charged').value) || 0);
    const grossBeforeDiscount = productsPrice + deliveryCharged;

    const discountVal = Math.max(0, parseFloat(document.getElementById('order-discount-val').value) || 0);
    const discountType = document.getElementById('order-discount-type').value;
    const discountAmount = discountType === 'percent' ? grossBeforeDiscount * (Math.min(discountVal, 100) / 100) : Math.min(discountVal, grossBeforeDiscount);

    const totalRevenue = Math.max(0, grossBeforeDiscount - discountAmount);
    const feePct = Math.max(0, parseFloat(document.getElementById('order-payment-fee').value) || 0);
    const feeAmount = totalRevenue * (feePct / 100);

    const totalCost = productsCost + deliveryCost + feeAmount;
    const netProfit = totalRevenue - totalCost;
    const netMarginPct = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    currentCalcResult = { basketQty, basketUnitCost, basketUnitPrice, productsCost, productsPrice, deliveryCost, deliveryCharged, discountAmount, totalRevenue, feePct, feeAmount, totalCost, netProfit, netMarginPct };

    document.getElementById('res-total-price').textContent = formatBRL(totalRevenue);
    document.getElementById('res-net-profit').textContent = formatBRL(netProfit);
    document.getElementById('res-net-margin').textContent = `${netMarginPct.toFixed(1).replace('.', ',')}%`;
    document.getElementById('res-products-price').textContent = formatBRL(productsPrice);
    document.getElementById('res-delivery-charged').textContent = formatBRL(deliveryCharged);

    const discountRow = document.getElementById('res-discount-row');
    const discountNote = document.getElementById('res-discount-note');
    if (discountAmount > 0) {
        discountRow.classList.remove('hidden'); discountRow.classList.add('flex');
        document.getElementById('res-discount-amount').textContent = `- ${formatBRL(discountAmount)}`;
        discountNote.classList.remove('hidden'); discountNote.textContent = `Com desconto de ${formatBRL(discountAmount)}`;
    } else {
        discountRow.classList.add('hidden'); discountRow.classList.remove('flex'); discountNote.classList.add('hidden');
    }

    document.getElementById('res-products-cost').textContent = formatBRL(productsCost);
    document.getElementById('res-delivery-cost').textContent = formatBRL(deliveryCost);
    document.getElementById('res-fee-pct').textContent = feePct.toFixed(1).replace('.', ',');
    document.getElementById('res-fee-amount').textContent = formatBRL(feeAmount);
    document.getElementById('res-total-cost').textContent = formatBRL(totalCost);

    const badge = document.getElementById('margin-status-badge');
    const profitBox = document.getElementById('profit-card-box');
    const profitText = document.getElementById('res-net-profit');
    if (netMarginPct >= 30) {
        badge.className = 'px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
        badge.textContent = 'Margem Saudável';
        profitBox.className = 'bg-emerald-950/60 rounded-xl p-4 border border-emerald-700/50 transition-colors';
        profitText.className = 'text-2xl sm:text-3xl font-extrabold text-emerald-400 tracking-tight';
    } else if (netMarginPct >= 20) {
        badge.className = 'px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30';
        badge.textContent = 'Margem de Atenção';
        profitBox.className = 'bg-amber-950/50 rounded-xl p-4 border border-amber-700/50 transition-colors';
        profitText.className = 'text-2xl sm:text-3xl font-extrabold text-amber-400 tracking-tight';
    } else {
        badge.className = 'px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30';
        badge.textContent = 'Margem Baixa';
        profitBox.className = 'bg-rose-950/60 rounded-xl p-4 border border-rose-700/50 transition-colors';
        profitText.className = 'text-2xl sm:text-3xl font-extrabold text-rose-400 tracking-tight';
    }
    if (currentStep === 4) updateStep5Review();
}

function updateStep5Review() {
    const client = document.getElementById('order-client').value.trim() || 'Não informado';
    const recipient = document.getElementById('order-recipient').value.trim() || 'Próprio';
    const occasion = document.getElementById('order-occasion').value;
    const dateStr = formatDateBR(document.getElementById('order-date').value);
    const basket = appState.baskets.find(b => b.id === selectedBasketId);
    const r = currentCalcResult;

    document.getElementById('step5-review-box').innerHTML = `
        <div class="font-bold text-slate-800 mb-1">Resumo do Pedido:</div>
        <div><strong>Comprador:</strong> ${client} • <strong>Presenteado(a):</strong> ${recipient} (${occasion})</div>
        <div><strong>Cesta:</strong> ${r.basketQty}x ${basket ? basket.name : 'Personalizada'}</div>
        <div><strong>Entrega:</strong> ${dateStr}</div>
    `;
}

function resetOrderForm() {
    unlinkSavedClient();
    document.getElementById('order-card-msg').value = '';
    document.getElementById('order-basket-qty').value = 1;
    document.getElementById('order-discount-val').value = 0;
    currentOrderExtras = [];
    renderOrderExtrasList();
    onBasketSelectChange();
    goToStep(0);
}

function copyWhatsAppQuote() {
    const client = document.getElementById('order-client').value.trim() || 'Cliente';
    const recipient = document.getElementById('order-recipient').value.trim();
    const occasion = document.getElementById('order-occasion').value;
    const dateStr = formatDateBR(document.getElementById('order-date').value);
    const basket = appState.baskets.find(b => b.id === selectedBasketId);
    const r = currentCalcResult;

    const msg = [
        `Olá, *${client}*! ✨`,
        `Segue o orçamento da sua cesta (*${occasion}*${recipient ? ` para ${recipient}` : ''}):`,
        `• *Item:* ${r.basketQty}x ${basket ? basket.name : 'Cesta Personalizada'}`,
        `• *Entrega:* ${dateStr} (${r.deliveryCharged > 0 ? formatBRL(r.deliveryCharged) : 'Cortesia/Retirada'})`,
        `• *Total:* *${formatBRL(r.totalRevenue)}*`
    ].join('\n');

    const ta = document.createElement('textarea');
    ta.value = msg;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('Orçamento copiado!', 'success'); } catch (e) {}
    document.body.removeChild(ta);
}

function saveCurrentOrder() {
    const clientName = document.getElementById('order-client').value.trim();
    if (!clientName) {
        goToStep(0);
        showToast('Informe o nome do cliente.', 'error');
        return;
    }

    const phone = document.getElementById('order-phone').value.trim();
    const recipient = document.getElementById('order-recipient').value.trim() || 'Próprio / Não informado';
    const address = document.getElementById('order-address').value.trim();
    const occasion = document.getElementById('order-occasion').value;
    const autoSaveClient = document.getElementById('order-save-client-check').checked;

    let finalClientId = selectedClientId;
    if (autoSaveClient) {
        if (!finalClientId) {
            const existing = appState.clients.find(c => c.name.toLowerCase() === clientName.toLowerCase());
            if (existing) {
                finalClientId = existing.id;
                if (phone) existing.phone = phone;
                if (address) existing.address = address;
            } else {
                finalClientId = 'cli-' + Date.now();
                appState.clients.unshift({ id: finalClientId, name: clientName, phone, instagram: '', address, notes: `Presenteou: ${recipient} (${occasion})` });
            }
        }
    }

    const basket = appState.baskets.find(b => b.id === selectedBasketId);
    const paySelect = document.getElementById('order-payment-method');
    const payName = paySelect.options[paySelect.selectedIndex].getAttribute('data-name');
    const r = currentCalcResult;

    const newOrder = {
        id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
        createdAt: new Date().toISOString(),
        clientId: finalClientId,
        client: clientName,
        recipient,
        phone,
        occasion,
        deliveryDate: document.getElementById('order-date').value,
        timeSlot: document.getElementById('order-time-slot').value,
        address,
        cardMsg: document.getElementById('order-card-msg').value.trim(),
        basketName: basket ? basket.name : 'Cesta Personalizada',
        basketQty: r.basketQty,
        basketUnitCost: r.basketUnitCost,
        basketUnitPrice: r.basketUnitPrice,
        extras: JSON.parse(JSON.stringify(currentOrderExtras)),
        deliveryCost: r.deliveryCost,
        deliveryCharged: r.deliveryCharged,
        paymentMethod: payName,
        paymentFeePct: r.feePct,
        discountAmount: r.discountAmount,
        totalRevenue: r.totalRevenue,
        totalCost: r.totalCost,
        netProfit: r.netProfit,
        netMarginPct: r.netMarginPct,
        status: document.getElementById('order-initial-status').value
    };

    appState.orders.unshift(newOrder);
    saveState();
    renderClientsList();
    renderOrdersTable();
    showToast(`Pedido ${newOrder.id} registrado!`, 'success');
    switchTab('orders');
}

function renderOrdersTable() {
    updateHeaderBadges();
    const statusFilter = document.getElementById('filter-status').value;
    const occasionFilter = document.getElementById('filter-occasion').value;
    const onlyConfirmedKpi = document.getElementById('kpi-exclude-quotes').checked;

    const ordersForKpi = onlyConfirmedKpi ? appState.orders.filter(o => o.status !== 'Orçamento') : appState.orders;
    const totalRev = ordersForKpi.reduce((s, o) => s + o.totalRevenue, 0);
    const totalCost = ordersForKpi.reduce((s, o) => s + o.totalCost, 0);
    const totalProfit = ordersForKpi.reduce((s, o) => s + o.netProfit, 0);
    const avgTicket = ordersForKpi.length > 0 ? totalRev / ordersForKpi.length : 0;
    const avgMargin = totalRev > 0 ? (totalProfit / totalRev) * 100 : 0;

    document.getElementById('kpi-revenue').textContent = formatBRL(totalRev);
    document.getElementById('kpi-cost').textContent = formatBRL(totalCost);
    document.getElementById('kpi-profit').textContent = formatBRL(totalProfit);
    document.getElementById('kpi-ticket').textContent = formatBRL(avgTicket);
    document.getElementById('kpi-count-label').textContent = `${ordersForKpi.length} pedido(s)`;
    document.getElementById('kpi-margin').textContent = `${avgMargin.toFixed(1).replace('.', ',')}%`;

    const filtered = appState.orders.filter(o =>
        (statusFilter === 'ALL' || o.status === statusFilter) &&
        (occasionFilter === 'ALL' || o.occasion === occasionFilter)
    );

    const tbody = document.getElementById('orders-table-body');
    const emptyState = document.getElementById('orders-empty-state');
    if (filtered.length === 0) {
        tbody.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }
    emptyState.classList.add('hidden');

    const statusStyles = {
        'Orçamento': 'bg-amber-100 text-amber-800 border-amber-200',
        'Confirmado': 'bg-blue-100 text-blue-800 border-blue-200',
        'Em Montagem': 'bg-purple-100 text-purple-800 border-purple-200',
        'Entregue': 'bg-emerald-100 text-emerald-800 border-emerald-200'
    };

    tbody.innerHTML = filtered.map(o => {
        const extrasSummary = o.extras && o.extras.length > 0
            ? `<span class="text-[11px] text-slate-500 block">+ ${o.extras.map(e => `${e.qty}x ${e.name}`).join(', ')}</span>`
            : '';
        const marginColor = o.netMarginPct >= 30 ? 'text-emerald-700 bg-emerald-50' : (o.netMarginPct >= 20 ? 'text-amber-700 bg-amber-50' : 'text-rose-700 bg-rose-50');

        return `
            <tr class="hover:bg-slate-50/80 transition">
                <td class="py-3.5 px-4">
                    <div class="font-bold text-slate-900">${o.client}</div>
                    <div class="text-[11px] text-slate-600">🎁 Para: <strong>${o.recipient || 'Próprio'}</strong></div>
                    <div class="text-[11px] text-slate-400 mt-0.5"><span class="font-mono bg-slate-100 px-1 rounded">${o.id}</span> • ${o.occasion}</div>
                </td>
                <td class="py-3.5 px-4">
                    <div class="font-medium text-slate-800 text-xs sm:text-sm">${o.basketQty}x ${o.basketName}</div>
                    ${extrasSummary}
                </td>
                <td class="py-3.5 px-4 text-xs text-slate-600">
                    <div class="font-semibold text-slate-800">${formatDateBR(o.deliveryDate)}</div>
                    <div class="text-[11px] text-slate-400">${o.timeSlot || ''}</div>
                </td>
                <td class="py-3.5 px-4 text-right font-bold text-slate-900">${formatBRL(o.totalRevenue)}</td>
                <td class="py-3.5 px-4 text-right text-xs text-rose-600 font-medium">${formatBRL(o.totalCost)}</td>
                <td class="py-3.5 px-4 text-right">
                    <div class="font-extrabold text-emerald-700">${formatBRL(o.netProfit)}</div>
                    <span class="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded ${marginColor}">${o.netMarginPct.toFixed(1).replace('.', ',')}%</span>
                </td>
                <td class="py-3.5 px-4">
                    <select onchange="updateOrderStatus('${o.id}', this.value)" class="text-xs font-bold rounded-lg border px-2.5 py-1.5 cursor-pointer ${statusStyles[o.status] || 'bg-slate-100'}">
                        <option value="Orçamento" ${o.status === 'Orçamento' ? 'selected' : ''}>🟡 Orçamento</option>
                        <option value="Confirmado" ${o.status === 'Confirmado' ? 'selected' : ''}>🔵 Confirmado</option>
                        <option value="Em Montagem" ${o.status === 'Em Montagem' ? 'selected' : ''}>🟣 Em Montagem</option>
                        <option value="Entregue" ${o.status === 'Entregue' ? 'selected' : ''}>🟢 Entregue</option>
                    </select>
                </td>
                <td class="py-3.5 px-4 text-center">
                    <div class="inline-flex items-center gap-1">
                        <button type="button" onclick="openProductionModal('${o.id}')" title="Ficha de Montagem e Cartão" class="px-2.5 py-1.5 bg-slate-900 hover:bg-brand-600 text-white rounded-lg font-bold text-[11px] transition cursor-pointer">📋 Montar</button>
                        <button type="button" onclick="confirmDeleteOrder('${o.id}')" title="Excluir Pedido" class="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg font-bold text-xs cursor-pointer">✕</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function openProductionModal(orderId) {
    const order = appState.orders.find(o => o.id === orderId);
    if (!order) return;
    activeProductionOrderId = order.id;

    document.getElementById('prod-modal-id').textContent = `#${order.id} • ${order.status}`;
    document.getElementById('prod-modal-client').textContent = order.client;
    document.getElementById('prod-modal-phone').textContent = order.phone || 'Sem telefone';
    document.getElementById('prod-modal-recipient').textContent = order.recipient || 'Próprio';
    document.getElementById('prod-modal-occasion').textContent = order.occasion;
    document.getElementById('prod-modal-delivery').textContent = `${formatDateBR(order.deliveryDate)} (${order.timeSlot || 'A combinar'})`;
    document.getElementById('prod-modal-address').textContent = order.address || 'Endereço não informado';

    const cardMsg = order.cardMsg && order.cardMsg.trim()
        ? `"${order.cardMsg.trim()}"`
        : 'Com carinho, um presente especial preparado para você.';
    document.getElementById('prod-modal-card-preview').textContent = cardMsg;

    // Monta lista de itens para checklist
    const basketCatalog = appState.baskets.find(b => b.name === order.basketName);
    const itemsToCheck = [];
    itemsToCheck.push(`${order.basketQty}x ${order.basketName}${basketCatalog?.description ? ` (${basketCatalog.description})` : ''}`);

    if (Array.isArray(order.extras)) {
        order.extras.forEach(ext => {
            itemsToCheck.push(`+ ${ext.qty}x ${ext.name}`);
        });
    }
    itemsToCheck.push('Laço artesanal, palha/seda de acabamento e cartão impresso');

    if (!Array.isArray(order.checkedSteps)) order.checkedSteps = [];

    const checklistEl = document.getElementById('prod-modal-checklist');
    checklistEl.innerHTML = itemsToCheck.map((label, idx) => {
        const isChecked = order.checkedSteps.includes(idx);
        return `
            <label onclick="toggleProductionCheck(${idx})" class="flex items-start gap-3 p-3 rounded-xl border transition cursor-pointer select-none ${isChecked ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900 line-through opacity-80' : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'}">
                <input type="checkbox" ${isChecked ? 'checked' : ''} class="mt-0.5 rounded border-slate-300 text-emerald-600 pointer-events-none">
                <span class="font-medium leading-snug">${label}</span>
            </label>
        `;
    }).join('');

    const progEl = document.getElementById('prod-checklist-progress');
    if (progEl) progEl.textContent = `${order.checkedSteps.length}/${itemsToCheck.length} concluídos`;

    const modal = document.getElementById('production-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function toggleProductionCheck(stepIdx) {
    const order = appState.orders.find(o => o.id === activeProductionOrderId);
    if (!order) return;
    if (!Array.isArray(order.checkedSteps)) order.checkedSteps = [];

    if (order.checkedSteps.includes(stepIdx)) {
        order.checkedSteps = order.checkedSteps.filter(i => i !== stepIdx);
    } else {
        order.checkedSteps.push(stepIdx);
        if (order.status === 'Orçamento' || order.status === 'Confirmado') {
            order.status = 'Em Montagem';
        }
    }
    saveState();
    renderOrdersTable();
    openProductionModal(order.id);
}

function advanceOrderFromProduction() {
    const order = appState.orders.find(o => o.id === activeProductionOrderId);
    if (!order) return;
    order.status = 'Entregue';
    saveState();
    renderOrdersTable();
    closeProductionModal();
    showToast(`Pedido ${order.id} marcado como Entregue!`, 'success');
}

function closeProductionModal() {
    const modal = document.getElementById('production-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    activeProductionOrderId = null;
}

function printOrderCardAndLabel() {
    const order = appState.orders.find(o => o.id === activeProductionOrderId);
    if (!order) return;

    const cardMsg = order.cardMsg && order.cardMsg.trim()
        ? order.cardMsg.trim()
        : 'Com carinho, um presente especial preparado para você.';

    const win = window.open('', '_blank', 'width=680,height=780');
    if (!win) {
        showToast('Permita pop-ups no navegador para imprimir o cartão.', 'error');
        return;
    }

    win.document.write(`
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <title>Cartão & Etiqueta — ${order.id}</title>
            <style>
                body { font-family: Georgia, serif; padding: 28px; color: #1c1917; }
                .card-box { border: 2px solid #7C2D36; border-radius: 16px; padding: 36px 28px; text-align: center; margin-bottom: 32px; background: #FAF7F2; }
                .brand { font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: #7C2D36; margin-bottom: 18px; font-family: sans-serif; font-weight: bold; }
                .msg { font-size: 20px; line-height: 1.6; font-style: italic; margin: 18px 0; }
                .to { font-size: 13px; color: #57534e; font-family: sans-serif; margin-top: 16px; }
                .label-box { border: 1px dashed #78716c; border-radius: 12px; padding: 20px; font-family: sans-serif; font-size: 13px; line-height: 1.5; }
                .label-title { font-weight: 800; font-size: 14px; margin-bottom: 8px; text-transform: uppercase; }
                @media print { button { display: none; } }
            </style>
        </head>
        <body>
            <div class="card-box">
                <div class="brand">${appState.settings.brandName}</div>
                <div class="msg">“${cardMsg}”</div>
                <div class="to">Para: <strong>${order.recipient || 'Você'}</strong> • De: <strong>${order.client}</strong></div>
            </div>

            <div class="label-box">
                <div class="label-title">📦 Etiqueta de Entrega — #${order.id}</div>
                <div><strong>Destinatário:</strong> ${order.recipient || order.client}</div>
                <div><strong>Comprador / Contato:</strong> ${order.client} (${order.phone || '—'})</div>
                <div><strong>Data & Período:</strong> ${formatDateBR(order.deliveryDate)} • ${order.timeSlot || ''}</div>
                <div><strong>Endereço:</strong> ${order.address || 'Retirada no Local'}</div>
                <div><strong>Item:</strong> ${order.basketQty}x ${order.basketName}</div>
            </div>
            <script>window.onload = function() { window.print(); };<\/script>
        </body>
        </html>
    `);
    win.document.close();
}

function updateOrderStatus(orderId, newStatus) {
    const order = appState.orders.find(o => o.id === orderId);
    if (!order) return;
    order.status = newStatus;
    saveState();
    renderOrdersTable();
    showToast(`Status alterado para "${newStatus}".`, 'info');
}

function confirmDeleteOrder(orderId) {
    showConfirmModal('Excluir Pedido', `Remover o pedido ${orderId}?`, () => {
        appState.orders = appState.orders.filter(o => o.id !== orderId);
        saveState();
        renderOrdersTable();
        renderClientsList();
        showToast('Pedido excluído.', 'info');
    });
}

// --- CATÁLOGO & MONTADOR POR FICHA TÉCNICA ---
function renderCatalog() {
    const basketsContainer = document.getElementById('catalog-baskets-list');
    if (!basketsContainer) return;
    basketsContainer.innerHTML = appState.baskets.map(b => {
        const marginPct = b.price > 0 ? ((b.price - b.cost) / b.price) * 100 : 0;
        const grossProfit = b.price - b.cost;
        return `
            <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs">
                <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2 flex-wrap">
                            <h3 class="font-bold text-slate-900 text-base">${b.name}</h3>
                            ${b.featured ? '<span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-brand-600 text-white">Destaque na Loja</span>' : ''}
                        </div>
                        <p class="text-xs text-slate-600 leading-relaxed">${b.description || 'Sem descrição.'}</p>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" onclick="openBasketEditor('${b.id}')" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer">Editar</button>
                        ${appState.baskets.length > 1 ? `<button type="button" onclick="confirmDeleteBasket('${b.id}')" class="px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-rose-600 text-xs font-bold cursor-pointer">✕</button>` : ''}
                    </div>
                </div>
                <div class="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-xs">
                    <div><span class="text-slate-400 block text-[11px]">Custo Base</span><span class="font-bold text-rose-600">${formatBRL(b.cost)}</span></div>
                    <div><span class="text-slate-400 block text-[11px]">Preço Loja</span><span class="font-bold text-brand-700">${formatBRL(b.price)}</span></div>
                    <div><span class="text-slate-400 block text-[11px]">Margem Bruta</span><span class="font-bold text-emerald-700">${formatBRL(grossProfit)} (${marginPct.toFixed(0)}%)</span></div>
                </div>
            </div>
        `;
    }).join('');

    const extrasContainer = document.getElementById('catalog-extras-list');
    if (!extrasContainer) return;
    const filteredExtras = catalogExtraFilter === 'ALL'
        ? appState.extras
        : appState.extras.filter(e => (e.category || inferProductCategory(e.name)) === catalogExtraFilter);

    const catBadgeColors = {
        'Cestas & Caixas': 'bg-amber-100 text-amber-800 border-amber-200',
        'Alimentos': 'bg-orange-100 text-orange-800 border-orange-200',
        'Bebidas': 'bg-purple-100 text-purple-800 border-purple-200',
        'Decoração & Outros': 'bg-sky-100 text-sky-800 border-sky-200'
    };

    extrasContainer.innerHTML = filteredExtras.length === 0
        ? `<p class="p-5 text-xs text-slate-400 text-center">Nenhum item nesta categoria.</p>`
        : filteredExtras.map(e => {
            const cat = e.category || inferProductCategory(e.name);
            const badgeStyle = catBadgeColors[cat] || 'bg-slate-100 text-slate-700 border-slate-200';
            const itemMargin = e.price > 0 ? ((e.price - e.cost) / e.price) * 100 : 0;
            return `
                <div class="p-3.5 flex items-center justify-between gap-2 hover:bg-slate-50">
                    <div class="space-y-1">
                        <div class="flex items-center gap-1.5 flex-wrap">
                            <span class="text-[10px] font-bold px-2 py-0.5 rounded-md border ${badgeStyle}">${cat}</span>
                            <span class="text-xs font-bold text-slate-800">${e.name}</span>
                        </div>
                        <div class="text-[11px] text-slate-500">
                            Custo: <span class="text-rose-600 font-bold">${formatBRL(e.cost)}</span> • Avulso: <span class="text-emerald-700 font-bold">${formatBRL(e.price)}</span> (${itemMargin.toFixed(0)}%)
                        </div>
                    </div>
                    <button type="button" onclick="deleteCatalogExtra('${e.id}')" class="p-1.5 text-slate-400 hover:text-rose-600 font-bold text-xs cursor-pointer">✕</button>
                </div>
            `;
        }).join('');
}

function setCatalogExtraFilter(cat) {
    catalogExtraFilter = cat;
    document.querySelectorAll('.cat-filter-btn').forEach(btn => {
        btn.className = btn.dataset.cat === cat
            ? 'cat-filter-btn px-3 py-1.5 rounded-lg text-[11px] font-bold bg-slate-900 text-white cursor-pointer whitespace-nowrap'
            : 'cat-filter-btn px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-white border border-slate-200 text-slate-600 cursor-pointer whitespace-nowrap';
    });
    renderCatalog();
}

function populateBasketBuilderSelect() {
    const filter = document.getElementById('builder-cat-filter')?.value || 'ALL';
    const select = document.getElementById('builder-item-select');
    if (!select) return;
    const items = filter === 'ALL' ? appState.extras : appState.extras.filter(e => (e.category || inferProductCategory(e.name)) === filter);
    select.innerHTML = items.length === 0
        ? `<option value="">Nenhum item nesta categoria</option>`
        : items.map(e => `<option value="${e.id}">[${e.category || inferProductCategory(e.name)}] ${e.name} — Custo: ${formatBRL(e.cost)}</option>`).join('');
}

function addIngredientToBasketBuilder() {
    const itemId = document.getElementById('builder-item-select')?.value;
    const prod = appState.extras.find(e => e.id === itemId);
    if (!prod) return;
    const existing = builderIngredients.find(i => i.extraId === prod.id);
    if (existing) existing.qty += 1;
    else builderIngredients.push({ extraId: prod.id, category: prod.category || inferProductCategory(prod.name), name: prod.name, qty: 1, unitCost: prod.cost });
    renderBasketBuilderIngredients(true);
}

function updateBuilderIngredientQty(extraId, delta) {
    const item = builderIngredients.find(i => i.extraId === extraId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) builderIngredients = builderIngredients.filter(i => i.extraId !== extraId);
    renderBasketBuilderIngredients(true);
}

function removeBuilderIngredient(extraId) {
    builderIngredients = builderIngredients.filter(i => i.extraId !== extraId);
    renderBasketBuilderIngredients(true);
}

function renderBasketBuilderIngredients(recalcCostFromItems = false) {
    const listEl = document.getElementById('basket-builder-ingredients-list');
    const badgeEl = document.getElementById('builder-items-total-cost-badge');
    if (!listEl) return;

    const totalItemsCost = builderIngredients.reduce((sum, item) => sum + (item.unitCost * item.qty), 0);
    if (badgeEl) badgeEl.textContent = `Soma itens: ${formatBRL(totalItemsCost)}`;

    if (recalcCostFromItems) {
        document.getElementById('edit-basket-cost').value = totalItemsCost.toFixed(2);
        updateMarginSimulator();
        syncDescriptionFromIngredients();
    }

    if (builderIngredients.length === 0) {
        listEl.innerHTML = `<p class="text-[11px] text-slate-400 italic py-2 text-center">Nenhum insumo selecionado ainda.</p>`;
        return;
    }

    listEl.innerHTML = builderIngredients.map(item => `
        <div class="bg-white border border-slate-200 rounded-lg px-2.5 py-2 flex items-center justify-between gap-2 text-xs">
            <div class="min-w-0">
                <span class="font-bold text-slate-800 block truncate">${item.name}</span>
                <span class="text-[10px] text-slate-500">${item.category} • Unit.: <strong class="text-rose-600">${formatBRL(item.unitCost)}</strong></span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" onclick="updateBuilderIngredientQty('${item.extraId}', -1)" class="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 cursor-pointer">-</button>
                <span class="w-5 text-center font-extrabold text-slate-900">${item.qty}</span>
                <button type="button" onclick="updateBuilderIngredientQty('${item.extraId}', 1)" class="w-6 h-6 rounded-md bg-slate-900 hover:bg-slate-800 font-bold text-white cursor-pointer">+</button>
                <button type="button" onclick="removeBuilderIngredient('${item.extraId}')" class="ml-1 text-slate-400 hover:text-rose-600 font-bold cursor-pointer">✕</button>
            </div>
        </div>
    `).join('');
}

function syncDescriptionFromIngredients() {
    if (builderIngredients.length === 0) return;
    document.getElementById('edit-basket-desc').value = builderIngredients.map(i => `${i.qty}x ${i.name}`).join(' + ');
}

function openBasketEditor(basketId = null) {
    const card = document.getElementById('basket-editor-card');
    card.classList.remove('hidden');
    populateBasketBuilderSelect();

    if (basketId) {
        const b = appState.baskets.find(x => x.id === basketId);
        if (!b) return;
        document.getElementById('basket-editor-title').textContent = 'Editar Cesta';
        document.getElementById('edit-basket-id').value = b.id;
        document.getElementById('edit-basket-name').value = b.name;
        document.getElementById('edit-basket-occasion-tag').value = b.occasionTag || 'Aniversário';
        document.getElementById('edit-basket-badge').value = b.badge || '';
        document.getElementById('edit-basket-featured').checked = !!b.featured;
        document.getElementById('edit-basket-cost').value = b.cost;
        document.getElementById('edit-basket-price').value = b.price;
        document.getElementById('edit-basket-desc').value = b.description || '';
        builderIngredients = Array.isArray(b.ingredients) ? JSON.parse(JSON.stringify(b.ingredients)) : [];
        renderBasketBuilderIngredients(false);
    } else {
        document.getElementById('basket-editor-title').textContent = 'Nova Cesta a partir do Catálogo';
        document.getElementById('edit-basket-id').value = '';
        document.getElementById('edit-basket-name').value = '';
        document.getElementById('edit-basket-occasion-tag').value = 'Aniversário';
        document.getElementById('edit-basket-badge').value = '✨ Edição Especial';
        document.getElementById('edit-basket-featured').checked = false;
        document.getElementById('edit-basket-cost').value = '0.00';
        document.getElementById('edit-basket-price').value = '';
        document.getElementById('edit-basket-desc').value = '';
        builderIngredients = [];
        renderBasketBuilderIngredients(false);
    }
    updateMarginSimulator();
}

function closeBasketEditor() { document.getElementById('basket-editor-card').classList.add('hidden'); }

function updateMarginSimulator() {
    const cost = parseFloat(document.getElementById('edit-basket-cost').value) || 0;
    const currentPrice = parseFloat(document.getElementById('edit-basket-price').value) || 0;
    const targetMargin = Math.min(90, Math.max(1, parseFloat(document.getElementById('sim-target-margin').value) || 48));
    const suggested = cost > 0 ? cost / (1 - (targetMargin / 100)) : 0;

    document.getElementById('sim-suggested-price').textContent = formatBRL(suggested);
    document.getElementById('sim-suggested-price').dataset.val = suggested.toFixed(2);
    document.getElementById('sim-profit-preview').textContent = formatBRL(suggested - cost);
    const currentMarginPct = currentPrice > 0 ? ((currentPrice - cost) / currentPrice) * 100 : 0;
    document.getElementById('sim-current-margin-preview').textContent = `${currentMarginPct.toFixed(1).replace('.', ',')}%`;
}

function applySimulatedPrice() {
    const val = document.getElementById('sim-suggested-price').dataset.val;
    if (val && parseFloat(val) > 0) {
        document.getElementById('edit-basket-price').value = val;
        updateMarginSimulator();
    }
}

function saveBasketCatalogItem() {
    const id = document.getElementById('edit-basket-id').value;
    const name = document.getElementById('edit-basket-name').value.trim();
    const occasionTag = document.getElementById('edit-basket-occasion-tag').value;
    const badge = document.getElementById('edit-basket-badge').value.trim();
    const featured = document.getElementById('edit-basket-featured').checked;
    const cost = parseFloat(document.getElementById('edit-basket-cost').value);
    const price = parseFloat(document.getElementById('edit-basket-price').value);
    const description = document.getElementById('edit-basket-desc').value.trim();
    const ingredientsCopy = JSON.parse(JSON.stringify(builderIngredients));

    if (!name || isNaN(cost) || isNaN(price) || price <= 0) {
        showToast('Preencha nome, custo e preço.', 'error');
        return;
    }

    if (id) {
        const idx = appState.baskets.findIndex(b => b.id === id);
        if (idx !== -1) appState.baskets[idx] = { ...appState.baskets[idx], id, name, occasionTag, badge, featured, cost, price, description, ingredients: ingredientsCopy };
        showToast('Cesta atualizada na Loja!', 'success');
    } else {
        const newId = 'b-' + Date.now();
        appState.baskets.push({ id: newId, name, occasionTag, badge, featured, cost, price, anchorPrice: price * 1.18, description, ingredients: ingredientsCopy });
        selectedBasketId = newId;
        showToast('Nova cesta adicionada à Loja!', 'success');
    }

    saveState();
    closeBasketEditor();
    renderCatalog();
    renderBasketCardsSelector();
    onBasketSelectChange();
}

function confirmDeleteBasket(basketId) {
    showConfirmModal('Remover Cesta', 'Excluir este modelo do catálogo?', () => {
        appState.baskets = appState.baskets.filter(b => b.id !== basketId);
        if (selectedBasketId === basketId) selectedBasketId = appState.baskets[0]?.id || null;
        saveState();
        renderCatalog();
        renderBasketCardsSelector();
        onBasketSelectChange();
        showToast('Modelo removido.', 'info');
    });
}

function addCatalogExtra() {
    const category = document.getElementById('new-extra-category').value;
    const name = document.getElementById('new-extra-name').value.trim();
    const cost = parseFloat(document.getElementById('new-extra-cost').value);
    const price = parseFloat(document.getElementById('new-extra-price').value);

    if (!name || isNaN(cost) || isNaN(price)) {
        showToast('Preencha categoria, nome, custo e venda.', 'error');
        return;
    }

    appState.extras.push({ id: 'e-' + Date.now(), category, name, cost, price });
    document.getElementById('new-extra-name').value = '';
    document.getElementById('new-extra-cost').value = '';
    document.getElementById('new-extra-price').value = '';

    saveState();
    renderCatalog();
    populateExtrasSelect();
    populateBasketBuilderSelect();
    showToast('Produto cadastrado!', 'success');
}

function deleteCatalogExtra(extraId) {
    appState.extras = appState.extras.filter(e => e.id !== extraId);
    saveState();
    renderCatalog();
    populateExtrasSelect();
    populateBasketBuilderSelect();
    showToast('Produto removido.', 'info');
}

// --- BACKUP & RESTAURAÇÃO ---
function exportBackupJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appState, null, 2));
    const a = document.createElement('a');
    a.setAttribute("href", dataStr);
    a.setAttribute("download", `cestapro_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Backup baixado!', 'success');
}

function importBackupJSON(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const imported = JSON.parse(e.target.result);
            if (imported.baskets && imported.orders) {
                appState = {
                    settings: { ...DEFAULT_SETTINGS, ...(imported.settings || {}) },
                    clients: imported.clients || [],
                    baskets: imported.baskets,
                    baseBoxes: imported.baseBoxes || JSON.parse(JSON.stringify(DEFAULT_BASE_BOXES)),
                    extras: imported.extras || [],
                    orders: imported.orders
                };
                saveState();
                applyAdminBranding();
                bootAdminDashboard();
                showToast('Dados importados!', 'success');
            }
        } catch (err) {
            showToast('Erro ao ler arquivo JSON.', 'error');
        }
    };
    reader.readAsText(file);
    event.target.value = '';
}

function confirmResetDemoData() {
    showConfirmModal('Restaurar Exemplo', 'Restaurar dados iniciais de exemplo?', () => {
        localStorage.removeItem(STORAGE_KEY);
        loadState();
        applyAdminBranding();
        bootAdminDashboard();
        showToast('Dados restaurados.', 'info');
    });
}

function showConfirmModal(title, message, onConfirm) {
    const modal = document.getElementById('confirm-modal');
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    const cancelBtn = document.getElementById('confirm-cancel-btn');
    const okBtn = document.getElementById('confirm-ok-btn');
    const close = () => { modal.classList.add('hidden'); modal.classList.remove('flex'); };
    cancelBtn.onclick = close;
    okBtn.onclick = () => { close(); onConfirm(); };
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}