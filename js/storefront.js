/* ==========================================================================
   CestaPro Boutique — Lógica da Loja Online do Cliente (Vitrine & Checkout)
   ========================================================================== */

let storeCart = {
    mode: 'kit',
    occasionFilter: 'ALL',
    selectedKitId: null,
    selectedBaseBoxId: 'box-m',
    kitAddons: {},
    customItems: {}
};

window.addEventListener('DOMContentLoaded', () => {
    loadState();
    applyStoreBranding();
    initStorefront();
});

function applyStoreBranding() {
    const s = appState.settings;
    document.title = `${s.brandName} — Presentes & Experiências Comemorativas`;

    const brandEl = document.getElementById('store-brand-name');
    const cityEl = document.getElementById('store-brand-city');
    const footerEl = document.getElementById('footer-brand-name');
    const waHeader = document.getElementById('header-wa-contact');

    if (brandEl) brandEl.textContent = s.brandName;
    if (cityEl) cityEl.textContent = s.city;
    if (footerEl) footerEl.textContent = s.brandName;
    if (waHeader) {
        const cleanPhone = (s.whatsapp || '').replace(/\D/g, '');
        waHeader.href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Olá! Vim pelo site da ${s.brandName} e gostaria de tirar uma dúvida.`)}`;
    }
}

function initStorefront() {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const dateInput = document.getElementById('store-cust-date');
    if (dateInput && !dateInput.value) dateInput.value = tomorrow;

    if (appState.baskets.length > 0 && !appState.baskets.some(b => b.id === storeCart.selectedKitId)) {
        storeCart.selectedKitId = appState.baskets[0].id;
    }
    setStoreExperienceTab(storeCart.mode);
}

// Sincroniza vitrine automaticamente se você editar preços/kits no admin.html em outra aba
function onExternalStateSync() {
    applyStoreBranding();
    if (storeCart.mode === 'kit') {
        renderStorefrontKits();
        renderStoreKitAddons();
    } else {
        renderStorefrontBuilder();
    }
    updateStorefrontCartUI();
}

function setStoreExperienceTab(mode) {
    storeCart.mode = mode;
    const panelKit = document.getElementById('store-panel-kit');
    const panelCustom = document.getElementById('store-panel-custom');
    const btnKit = document.getElementById('store-exp-btn-kit');
    const btnCustom = document.getElementById('store-exp-btn-custom');

    if (!panelKit || !panelCustom) return;

    if (mode === 'kit') {
        panelKit.classList.remove('hidden');
        panelCustom.classList.add('hidden');
        btnKit.className = 'px-4 py-3 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 bg-brand-600 text-white shadow-md cursor-pointer';
        btnCustom.className = 'px-4 py-3 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 text-slate-300 hover:text-white cursor-pointer';
        renderStorefrontKits();
        renderStoreKitAddons();
    } else {
        panelKit.classList.add('hidden');
        panelCustom.classList.remove('hidden');
        btnCustom.className = 'px-4 py-3 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 bg-brand-600 text-white shadow-md cursor-pointer';
        btnKit.className = 'px-4 py-3 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 text-slate-300 hover:text-white cursor-pointer';
        renderStorefrontBuilder();
    }
    updateStorefrontCartUI();
}

function setStoreOccasionFilter(tag) {
    storeCart.occasionFilter = tag;
    document.querySelectorAll('.store-occ-btn').forEach(btn => {
        btn.className = btn.dataset.tag === tag
            ? 'store-occ-btn px-3 py-1.5 rounded-full text-xs font-bold bg-slate-900 text-white cursor-pointer whitespace-nowrap'
            : 'store-occ-btn px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer whitespace-nowrap';
    });
    renderStorefrontKits();
}

function renderStorefrontKits() {
    const grid = document.getElementById('storefront-kits-grid');
    if (!grid) return;

    const list = storeCart.occasionFilter === 'ALL'
        ? appState.baskets
        : appState.baskets.filter(b => (b.occasionTag || '').toLowerCase().includes(storeCart.occasionFilter.toLowerCase()));

    if (list.length === 0) {
        grid.innerHTML = `<div class="col-span-full py-8 text-center text-xs text-slate-500">Nenhum kit encontrado nesta categoria.</div>`;
        return;
    }

    grid.innerHTML = list.map(b => {
        const isFeatured = b.featured;
        const isSelected = storeCart.selectedKitId === b.id;
        const anchorPrice = b.anchorPrice && b.anchorPrice > b.price ? b.anchorPrice : (b.price * 1.18);
        const savings = Math.max(0, anchorPrice - b.price);

        return `
            <div onclick="selectKitInStorefront('${b.id}')" class="rounded-2xl p-4 flex flex-col justify-between gap-3 transition cursor-pointer relative ${isSelected ? 'kit-card-selected bg-brand-50/40 border-2 border-brand-600 shadow-md ring-2 ring-brand-500/20' : (isFeatured ? 'bg-white border-2 border-amber-300 hover:border-brand-500 shadow-2xs' : 'bg-white border border-slate-200 hover:border-slate-400')}">
                <div class="space-y-2">
                    <div class="flex items-center justify-between gap-1.5 flex-wrap">
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${isFeatured ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700'}">
                            ${b.badge || (isFeatured ? '⭐ Mais Pedido' : '🎁 Curadoria Especial')}
                        </span>
                        ${savings > 5 ? `<span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">Economize ${formatBRL(savings)}</span>` : ''}
                    </div>
                    <h3 class="text-sm sm:text-base font-extrabold text-slate-900 font-display leading-snug">${b.name}</h3>
                    <p class="text-[11px] text-slate-600 leading-relaxed">${b.description || ''}</p>
                </div>

                <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div>
                        <span class="text-[10px] text-slate-400 line-through block">Avulso: ${formatBRL(anchorPrice)}</span>
                        <span class="text-lg font-extrabold text-slate-900">${formatBRL(b.price)}</span>
                    </div>
                    <span class="px-3 py-2 rounded-xl text-xs font-extrabold transition ${isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-white'}">
                        ${isSelected ? '✓ Escolhido' : 'Selecionar'}
                    </span>
                </div>
            </div>
        `;
    }).join('');
}

function selectKitInStorefront(kitId) {
    storeCart.mode = 'kit';
    storeCart.selectedKitId = kitId;
    renderStorefrontKits();
    updateStorefrontCartUI();
}

function renderStoreKitAddons() {
    const grid = document.getElementById('store-kit-addons-grid');
    if (!grid) return;

    const selectableItems = appState.extras.filter(e => (e.category || inferProductCategory(e.name)) !== 'Cestas & Caixas');

    grid.innerHTML = selectableItems.map(item => {
        const qty = storeCart.kitAddons[item.id] || 0;
        return `
            <div class="p-3 rounded-xl border transition flex items-center justify-between gap-2 ${qty > 0 ? 'border-brand-500 bg-brand-50/30' : 'border-slate-200 bg-white'}">
                <div class="min-w-0">
                    <div class="text-xs font-bold text-slate-900 truncate">${item.name}</div>
                    <div class="text-[11px] font-extrabold text-brand-700">+ ${formatBRL(item.price)}</div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" onclick="changeStoreKitAddonQty('${item.id}', -1)" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center cursor-pointer">-</button>
                    <span class="w-5 text-center text-xs font-extrabold text-slate-900">${qty}</span>
                    <button type="button" onclick="changeStoreKitAddonQty('${item.id}', 1)" class="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center cursor-pointer">+</button>
                </div>
            </div>
        `;
    }).join('');

    const count = Object.values(storeCart.kitAddons).reduce((a, b) => a + b, 0);
    const lbl = document.getElementById('store-kit-extras-count');
    if (lbl) lbl.textContent = `${count} extra(s)`;
}

function changeStoreKitAddonQty(extraId, delta) {
    const nextQty = Math.max(0, (storeCart.kitAddons[extraId] || 0) + delta);
    if (nextQty === 0) delete storeCart.kitAddons[extraId];
    else storeCart.kitAddons[extraId] = nextQty;
    renderStoreKitAddons();
    updateStorefrontCartUI();
}

function renderStorefrontBuilder() {
    const boxesGrid = document.getElementById('store-base-boxes-grid');
    if (boxesGrid) {
        boxesGrid.innerHTML = appState.baseBoxes.map(box => {
            const active = storeCart.selectedBaseBoxId === box.id;
            return `
                <button type="button" onclick="selectCustomBaseBox('${box.id}')" class="text-left p-3.5 rounded-xl border-2 transition flex flex-col justify-between gap-2 cursor-pointer ${active ? 'border-brand-600 bg-brand-50/50' : 'border-slate-200 hover:border-slate-300 bg-white'}">
                    <span class="text-xs font-bold text-slate-900 leading-snug">${box.name}</span>
                    <span class="text-sm font-extrabold text-brand-700">${formatBRL(box.price)}</span>
                </button>
            `;
        }).join('');
    }

    const prodsGrid = document.getElementById('store-products-grid');
    if (prodsGrid) {
        const selectableItems = appState.extras.filter(e => (e.category || inferProductCategory(e.name)) !== 'Cestas & Caixas');
        prodsGrid.innerHTML = selectableItems.map(item => {
            const qty = storeCart.customItems[item.id] || 0;
            return `
                <div class="p-3.5 rounded-xl border transition flex items-center justify-between gap-3 ${qty > 0 ? 'border-brand-500 bg-brand-50/30' : 'border-slate-200 bg-white'}">
                    <div>
                        <div class="text-xs font-bold text-slate-900">${item.name}</div>
                        <div class="text-xs font-extrabold text-brand-700 mt-0.5">${formatBRL(item.price)}</div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <button type="button" onclick="changeStoreCustomItemQty('${item.id}', -1)" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center cursor-pointer">-</button>
                        <span class="w-6 text-center text-xs font-extrabold text-slate-900">${qty}</span>
                        <button type="button" onclick="changeStoreCustomItemQty('${item.id}', 1)" class="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center cursor-pointer">+</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    const totalCustomQty = Object.values(storeCart.customItems).reduce((a, b) => a + b, 0);
    const countLabel = document.getElementById('store-custom-items-count');
    if (countLabel) countLabel.textContent = `${totalCustomQty} item(ns)`;
}

function selectCustomBaseBox(boxId) {
    storeCart.selectedBaseBoxId = boxId;
    renderStorefrontBuilder();
    updateStorefrontCartUI();
}

function changeStoreCustomItemQty(extraId, delta) {
    const nextQty = Math.max(0, (storeCart.customItems[extraId] || 0) + delta);
    if (nextQty === 0) delete storeCart.customItems[extraId];
    else storeCart.customItems[extraId] = nextQty;
    renderStorefrontBuilder();
    updateStorefrontCartUI();
}

function resetStorefrontCart() {
    storeCart.kitAddons = {};
    storeCart.customItems = {};
    renderStoreKitAddons();
    renderStorefrontBuilder();
    updateStorefrontCartUI();
}

function updateStorefrontCartUI() {
    const titleEl = document.getElementById('store-cart-title');
    const listEl = document.getElementById('store-cart-items-list');
    const subEl = document.getElementById('store-cart-subtotal');
    const delEl = document.getElementById('store-cart-delivery');
    const totEl = document.getElementById('store-cart-total');
    if (!listEl) return;

    const deliveryFee = parseFloat(document.getElementById('store-cust-delivery-mode')?.value || '15') || 0;
    let subtotal = 0;
    let rowsHtml = '';

    if (storeCart.mode === 'kit') {
        const kit = appState.baskets.find(b => b.id === storeCart.selectedKitId) || appState.baskets[0];
        if (kit) {
            titleEl.textContent = 'Kit Selecionado';
            subtotal += kit.price;
            rowsHtml += `
                <div class="p-3 rounded-xl bg-brand-50/70 border border-brand-200 flex items-start justify-between gap-2">
                    <div>
                        <div class="font-bold text-slate-900">1x ${kit.name}</div>
                        <div class="text-[11px] text-slate-600 mt-0.5">Embalagem, laço e cartão inclusos</div>
                    </div>
                    <span class="font-extrabold text-brand-700 shrink-0">${formatBRL(kit.price)}</span>
                </div>
            `;
        }

        Object.entries(storeCart.kitAddons).forEach(([id, qty]) => {
            const item = appState.extras.find(e => e.id === id);
            if (item && qty > 0) {
                const lineTotal = item.price * qty;
                subtotal += lineTotal;
                rowsHtml += `
                    <div class="flex justify-between items-center py-1.5 border-b border-slate-100">
                        <span class="text-slate-700">+ ${qty}x ${item.name}</span>
                        <span class="font-bold text-slate-900">${formatBRL(lineTotal)}</span>
                    </div>
                `;
            }
        });
    } else {
        titleEl.textContent = 'Box Personalizada';
        const baseBox = appState.baseBoxes.find(b => b.id === storeCart.selectedBaseBoxId) || appState.baseBoxes[0];
        if (baseBox) {
            subtotal += baseBox.price;
            rowsHtml += `
                <div class="flex justify-between items-center py-1.5 border-b border-slate-100">
                    <span class="font-semibold text-slate-800">1x ${baseBox.name}</span>
                    <span class="font-bold text-slate-900">${formatBRL(baseBox.price)}</span>
                </div>
            `;
        }

        const entries = Object.entries(storeCart.customItems);
        if (entries.length === 0) {
            rowsHtml += `<p class="text-slate-400 italic py-2">Selecione os produtos ao lado para montar sua box.</p>`;
        } else {
            entries.forEach(([id, qty]) => {
                const item = appState.extras.find(e => e.id === id);
                if (item && qty > 0) {
                    const lineTotal = item.price * qty;
                    subtotal += lineTotal;
                    rowsHtml += `
                        <div class="flex justify-between items-center py-1.5 border-b border-slate-100">
                            <span class="text-slate-700">${qty}x ${item.name}</span>
                            <span class="font-bold text-slate-900">${formatBRL(lineTotal)}</span>
                        </div>
                    `;
                }
            });
        }
    }

    listEl.innerHTML = rowsHtml;
    subEl.textContent = formatBRL(subtotal);
    delEl.textContent = deliveryFee > 0 ? formatBRL(deliveryFee) : 'Grátis (Retirada)';
    totEl.textContent = formatBRL(subtotal + deliveryFee);
}

function submitStorefrontOrder() {
    const custName = document.getElementById('store-cust-name').value.trim();
    const custPhone = document.getElementById('store-cust-phone').value.trim();
    if (!custName || !custPhone) {
        showToast('Por favor, informe seu Nome e WhatsApp para continuar.', 'error');
        document.getElementById('store-cust-name').focus();
        return;
    }

    const recipient = document.getElementById('store-cust-recipient').value.trim() || 'Próprio / Não informado';
    const occasion = document.getElementById('store-cust-occasion').value;
    const deliveryDate = document.getElementById('store-cust-date').value;
    const deliveryCharged = parseFloat(document.getElementById('store-cust-delivery-mode').value) || 0;
    const deliveryCost = deliveryCharged > 0 ? 15.00 : 0;
    const address = document.getElementById('store-cust-address').value.trim();
    const cardMsg = document.getElementById('store-cust-msg').value.trim();

    let basketName = '';
    let basketUnitCost = 0;
    let basketUnitPrice = 0;
    let orderExtras = [];

    if (storeCart.mode === 'kit') {
        const kit = appState.baskets.find(b => b.id === storeCart.selectedKitId) || appState.baskets[0];
        basketName = kit.name;
        basketUnitCost = kit.cost;
        basketUnitPrice = kit.price;

        Object.entries(storeCart.kitAddons).forEach(([id, qty]) => {
            const item = appState.extras.find(e => e.id === id);
            if (item && qty > 0) {
                orderExtras.push({ name: item.name, qty, unitCost: item.cost, unitPrice: item.price });
            }
        });
    } else {
        const baseBox = appState.baseBoxes.find(b => b.id === storeCart.selectedBaseBoxId) || appState.baseBoxes[0];
        basketName = `Box Personalizada (${baseBox.name})`;
        basketUnitCost = baseBox.cost;
        basketUnitPrice = baseBox.price;

        Object.entries(storeCart.customItems).forEach(([id, qty]) => {
            const item = appState.extras.find(e => e.id === id);
            if (item && qty > 0) {
                orderExtras.push({ name: item.name, qty, unitCost: item.cost, unitPrice: item.price });
            }
        });
    }

    const extrasCost = orderExtras.reduce((s, e) => s + e.unitCost * e.qty, 0);
    const extrasPrice = orderExtras.reduce((s, e) => s + e.unitPrice * e.qty, 0);

    const totalRevenue = basketUnitPrice + extrasPrice + deliveryCharged;
    const feePct = 3.5;
    const feeAmount = totalRevenue * (feePct / 100);
    const totalCost = basketUnitCost + extrasCost + deliveryCost + feeAmount;
    const netProfit = totalRevenue - totalCost;
    const netMarginPct = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    let clientRecord = appState.clients.find(c => c.name.toLowerCase() === custName.toLowerCase());
    if (!clientRecord) {
        clientRecord = {
            id: 'cli-' + Date.now(),
            name: custName,
            phone: custPhone,
            instagram: '',
            address,
            notes: `Presenteou: ${recipient} (${occasion})`
        };
        appState.clients.unshift(clientRecord);
    } else if (address && !clientRecord.address) {
        clientRecord.address = address;
    }

    const newOrder = {
        id: 'WEB-' + Math.floor(1000 + Math.random() * 9000),
        createdAt: new Date().toISOString(),
        clientId: clientRecord.id,
        client: custName,
        recipient,
        phone: custPhone,
        occasion,
        deliveryDate,
        timeSlot: deliveryCharged > 0 ? 'Entrega Agendada' : 'Retirada no Local',
        address: address || (deliveryCharged === 0 ? 'Retirada no Local' : 'A combinar no WhatsApp'),
        cardMsg,
        basketName,
        basketQty: 1,
        basketUnitCost,
        basketUnitPrice,
        extras: orderExtras,
        deliveryCost,
        deliveryCharged,
        paymentMethod: 'A combinar',
        paymentFeePct: feePct,
        discountAmount: 0,
        totalRevenue,
        totalCost,
        netProfit,
        netMarginPct,
        status: 'Orçamento'
    };

    appState.orders.unshift(newOrder);
    saveState();

    const waMessage = [
        `Olá, *${appState.settings.brandName}*! Gostaria de confirmar minha reserva (${newOrder.id}):`,
        ``,
        `• *Cliente:* ${custName}`,
        `• *Presenteado(a):* ${recipient} (${occasion})`,
        `• *Item:* ${basketName}`,
        orderExtras.length ? `• *Extras:* ${orderExtras.map(e => `${e.qty}x ${e.name}`).join(', ')}` : '',
        `• *Data:* ${formatDateBR(deliveryDate)}`,
        `• *Total:* ${formatBRL(totalRevenue)}`,
        cardMsg ? `• *Cartão:* "${cardMsg}"` : ''
    ].filter(Boolean).join('\n');

    const cleanWa = (appState.settings.whatsapp || '').replace(/\D/g, '');
    document.getElementById('success-modal-order-id').textContent = `#${newOrder.id}`;
    document.getElementById('success-modal-summary').innerHTML = `
        <div><strong>Escolha:</strong> ${basketName}</div>
        <div><strong>Presenteado(a):</strong> ${recipient} • ${occasion}</div>
        <div><strong>Data:</strong> ${formatDateBR(deliveryDate)}</div>
        <div><strong>Total:</strong> <span class="font-extrabold text-brand-700">${formatBRL(totalRevenue)}</span></div>
    `;
    document.getElementById('success-modal-wa-link').href = `https://wa.me/${cleanWa}?text=${encodeURIComponent(waMessage)}`;

    const modal = document.getElementById('store-order-success-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeStoreSuccessModal() {
    const modal = document.getElementById('store-order-success-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}