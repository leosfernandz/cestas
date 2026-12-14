/* ==========================================================================
   CestaPro Boutique — Lógica da Loja Online do Cliente (Vitrine & Checkout)
   ========================================================================== */

let storeCart = {
    mode: 'kit',
    occasionFilter: 'ALL',
    selectedKitId: null, // Inicia sem nenhum kit pré-selecionado
    selectedBaseBoxId: 'box-m',
    kitAddons: {},
    customItems: {},
    promoSecondsLeft: 15 * 60, // 15 minutos de oferta relâmpago na sessão
    promoActive: true
};

let promoTimerInterval = null;

window.addEventListener('DOMContentLoaded', () => {
    loadState();
    applyStoreBranding();
    initStorefront();
    startPromoCountdown();
});

function applyStoreBranding() {
    if (typeof appState === 'undefined' || !appState.settings) return;
    const s = appState.settings;
    document.title = `${s.brandName} — Curadoria Artesanal de Presentes`;
    const brandEl = document.getElementById('store-brand-name');
    const cityEl = document.getElementById('store-brand-city');
    const footerEl = document.getElementById('footer-brand-name');
    const waHeader = document.getElementById('header-wa-contact');

    if (brandEl) brandEl.textContent = s.brandName;
    if (cityEl) cityEl.textContent = s.city;
    if (footerEl) footerEl.textContent = s.brandName;
    if (waHeader) {
        const cleanPhone = (s.whatsapp || '').replace(/\D/g, '');
        waHeader.href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Olá! Vim pelo site do ${s.brandName} e gostaria de tirar uma dúvida.`)}`;
    }
}

function startPromoCountdown() {
    if (promoTimerInterval) clearInterval(promoTimerInterval);
    promoTimerInterval = setInterval(() => {
        if (storeCart.promoSecondsLeft > 0) {
            storeCart.promoSecondsLeft -= 1;
            updatePromoTimerUI();
        } else {
            storeCart.promoActive = false;
            clearInterval(promoTimerInterval);
            updatePromoTimerUI();
            updateStorefrontCartUI();
        }
    }, 1000);
    updatePromoTimerUI();
}

function updatePromoTimerUI() {
    const mins = Math.floor(storeCart.promoSecondsLeft / 60);
    const secs = storeCart.promoSecondsLeft % 60;
    const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const timerBadge = document.getElementById('promo-countdown-clock');
    const bannerBox = document.getElementById('promo-urgency-banner');
    if (timerBadge) timerBadge.textContent = formatted;

    if (bannerBox && !storeCart.promoActive) {
        bannerBox.classList.add('opacity-60');
        bannerBox.innerHTML = `<span class="text-xs font-semibold text-stone-600">Tempo promocional encerrado. Valores normais de tabela aplicados.</span>`;
    }
}

function initStorefront() {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const dateInput = document.getElementById('store-cust-date');
    if (dateInput && !dateInput.value) dateInput.value = tomorrow;

    // Mantém selectedKitId nulo se o cliente ainda não clicou em nenhum kit
    if (storeCart.selectedKitId && !appState.baskets.some(b => b.id === storeCart.selectedKitId)) {
        storeCart.selectedKitId = null;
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
        btnKit.className = 'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 bg-[#7C2D36] text-[#FAF7F2] shadow-sm cursor-pointer';
        btnCustom.className = 'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 text-stone-700 hover:bg-stone-200/70 cursor-pointer';
        renderStorefrontKits();
        renderStoreKitAddons();
    } else {
        panelKit.classList.add('hidden');
        panelCustom.classList.remove('hidden');
        btnCustom.className = 'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 bg-[#7C2D36] text-[#FAF7F2] shadow-sm cursor-pointer';
        btnKit.className = 'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 text-stone-700 hover:bg-stone-200/70 cursor-pointer';
        renderStorefrontBuilder();
    }
    updateStorefrontCartUI();
}

function setStoreOccasionFilter(tag) {
    storeCart.occasionFilter = tag;
    document.querySelectorAll('.store-occ-btn').forEach(btn => {
        btn.className = btn.dataset.tag === tag
            ? 'store-occ-btn px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#7C2D36] text-[#FAF7F2] shadow-2xs cursor-pointer whitespace-nowrap'
            : 'store-occ-btn px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F3EDE2] hover:bg-[#E7DEC8] text-stone-700 border border-stone-200/80 cursor-pointer whitespace-nowrap';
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
        grid.innerHTML = `<div class="col-span-full py-8 text-center text-xs text-stone-500">Nenhum kit encontrado nesta categoria.</div>`;
        return;
    }

    grid.innerHTML = list.map(b => {
        const isFeatured = b.featured;
        const isSelected = storeCart.selectedKitId === b.id;
        const anchorPrice = b.anchorPrice && b.anchorPrice > b.price ? b.anchorPrice : (b.price * 1.18);
        const promoPrice = storeCart.promoActive ? b.price * 0.90 : b.price;

        return `
            <div onclick="selectKitInStorefront('${b.id}')" class="rounded-2xl p-4 flex flex-col justify-between gap-3 transition cursor-pointer relative ${isSelected ? 'kit-card-selected bg-[#FDF8F2] border-2 border-[#7C2D36] shadow-md' : 'bg-[#FFFDF9] border border-[#E5DEC9] hover:border-[#7C2D36]/60 shadow-2xs'}">
                <div class="space-y-2">
                    <div class="flex items-center justify-between gap-1.5 flex-wrap">
                        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${isFeatured ? 'bg-[#7C2D36]/10 text-[#7C2D36] border border-[#7C2D36]/20' : 'bg-[#F3EDE2] text-stone-700'}">
                            ${b.badge || '🎁 Curadoria Artesanal'}
                        </span>
                        <span class="text-[10px] font-semibold text-stone-500">${b.occasionTag || 'Especial'}</span>
                    </div>
                    <h3 class="text-base font-bold text-stone-900 font-serif leading-snug">${b.name}</h3>
                    <p class="text-[11px] text-stone-600 leading-relaxed">${b.description || ''}</p>
                </div>

                <div class="pt-3 border-t border-[#EFE8D8] flex items-center justify-between gap-2">
                    <div>
                        <span class="text-[10px] text-stone-400 line-through block">De ${formatBRL(anchorPrice)}</span>
                        <div class="flex items-baseline gap-1.5">
                            <span class="text-lg font-extrabold text-stone-900">${formatBRL(promoPrice)}</span>
                            ${storeCart.promoActive ? `<span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">-10% hoje</span>` : ''}
                        </div>
                    </div>
                    <span class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${isSelected ? 'bg-emerald-700 text-white' : 'bg-stone-900 text-[#FAF7F2] hover:bg-[#7C2D36]'}">
                        ${isSelected ? '✓ Escolhido' : 'Escolher'}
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
    storeCart.selectedKitId = null;
    storeCart.kitAddons = {};
    storeCart.customItems = {};
    renderStorefrontKits();
    renderStoreKitAddons();
    renderStorefrontBuilder();
    updateStorefrontCartUI();
}

function updateStorefrontCartUI() {
    const titleEl = document.getElementById('store-cart-title');
    const listEl = document.getElementById('store-cart-items-list');
    const subEl = document.getElementById('store-cart-subtotal');
    const discRowEl = document.getElementById('store-cart-discount-row');
    const discValEl = document.getElementById('store-cart-discount');
    const delEl = document.getElementById('store-cart-delivery');
    const totEl = document.getElementById('store-cart-total');
    if (!listEl) return;

    const deliveryFee = parseFloat(document.getElementById('store-cust-delivery-mode')?.value || '15') || 0;
    let subtotal = 0;
    let rowsHtml = '';

    if (storeCart.mode === 'kit') {
        const kit = storeCart.selectedKitId ? appState.baskets.find(b => b.id === storeCart.selectedKitId) : null;
        if (kit) {
            titleEl.textContent = 'Sua Seleção';
            subtotal += kit.price;
            rowsHtml += `
                <div class="p-3 rounded-xl bg-[#F7F1E5] border border-[#E2D6BE] flex items-start justify-between gap-2">
                    <div>
                        <div class="font-bold text-stone-900">1x ${kit.name}</div>
                        <div class="text-[11px] text-stone-600 mt-0.5">Embalagem artesanal, laço e cartão caligrafado</div>
                    </div>
                    <span class="font-extrabold text-[#7C2D36] shrink-0">${formatBRL(kit.price)}</span>
                </div>
            `;
        } else {
            titleEl.textContent = 'Sua Sacola (Vazia)';
            rowsHtml += `
                <div class="p-4 rounded-xl border border-dashed border-[#D6CBB5] bg-[#FAF7F2] text-center space-y-1">
                    <span class="text-lg block">🧺</span>
                    <p class="font-bold text-stone-800">Nenhum kit escolhido ainda</p>
                    <p class="text-[11px] text-stone-500">Clique em <strong>"Escolher"</strong> em qualquer kit ao lado para ver o resumo aqui.</p>
                </div>
            `;
        }

        Object.entries(storeCart.kitAddons).forEach(([id, qty]) => {
            const item = appState.extras.find(e => e.id === id);
            if (item && qty > 0) {
                const lineTotal = item.price * qty;
                subtotal += lineTotal;
                rowsHtml += `
                    <div class="flex justify-between items-center py-1.5 border-b border-stone-100">
                        <span class="text-stone-700">+ ${qty}x ${item.name}</span>
                        <span class="font-bold text-stone-900">${formatBRL(lineTotal)}</span>
                    </div>
                `;
            }
        });
    } else {
        titleEl.textContent = 'Box Sob Medida';
        const baseBox = appState.baseBoxes.find(b => b.id === storeCart.selectedBaseBoxId) || appState.baseBoxes[0];
        if (baseBox) {
            subtotal += baseBox.price;
            rowsHtml += `
                <div class="flex justify-between items-center py-1.5 border-b border-stone-100">
                    <span class="font-semibold text-stone-800">1x ${baseBox.name}</span>
                    <span class="font-bold text-stone-900">${formatBRL(baseBox.price)}</span>
                </div>
            `;
        }

        const entries = Object.entries(storeCart.customItems);
        if (entries.length === 0) {
            rowsHtml += `<p class="text-stone-400 italic py-2">Adicione os itens artesanais ao lado para montar sua box.</p>`;
        } else {
            entries.forEach(([id, qty]) => {
                const item = appState.extras.find(e => e.id === id);
                if (item && qty > 0) {
                    const lineTotal = item.price * qty;
                    subtotal += lineTotal;
                    rowsHtml += `
                        <div class="flex justify-between items-center py-1.5 border-b border-stone-100">
                            <span class="text-stone-700">${qty}x ${item.name}</span>
                            <span class="font-bold text-stone-900">${formatBRL(lineTotal)}</span>
                        </div>
                    `;
                }
            });
        }
    }

    const discountAmount = (storeCart.promoActive && subtotal > 0) ? (subtotal * 0.10) : 0;
    const finalTotal = subtotal > 0 ? Math.max(0, subtotal - discountAmount + deliveryFee) : 0;

    listEl.innerHTML = rowsHtml;
    subEl.textContent = formatBRL(subtotal);

    if (discRowEl && discValEl) {
        if (discountAmount > 0) {
            discRowEl.classList.remove('hidden');
            discRowEl.classList.add('flex');
            discValEl.textContent = `- ${formatBRL(discountAmount)}`;
        } else {
            discRowEl.classList.add('hidden');
            discRowEl.classList.remove('flex');
        }
    }

    delEl.textContent = subtotal === 0 ? '—' : (deliveryFee > 0 ? formatBRL(deliveryFee) : 'Grátis (Retirada)');
    totEl.textContent = formatBRL(finalTotal);
}

function submitStorefrontOrder() {
    if (storeCart.mode === 'kit' && !storeCart.selectedKitId) {
        showToast('Escolha primeiro um kit na vitrine ao lado antes de reservar.', 'error');
        return;
    }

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
        const kit = appState.baskets.find(b => b.id === storeCart.selectedKitId);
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
        basketName = `Box Sob Medida (${baseBox.name})`;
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

    const grossProducts = basketUnitPrice + extrasPrice;
    const discountAmount = storeCart.promoActive ? (grossProducts * 0.10) : 0;
    const totalRevenue = Math.max(0, grossProducts - discountAmount + deliveryCharged);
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
        discountAmount,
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
        discountAmount > 0 ? `• *Benefício Reserva Rápida (-10%):* -${formatBRL(discountAmount)}` : '',
        `• *Data:* ${formatDateBR(deliveryDate)}`,
        `• *Total com desconto:* *${formatBRL(totalRevenue)}*`,
        cardMsg ? `• *Cartão:* "${cardMsg}"` : ''
    ].filter(Boolean).join('\n');

    const cleanWa = (appState.settings.whatsapp || '').replace(/\D/g, '');
    document.getElementById('success-modal-order-id').textContent = `#${newOrder.id}`;
    document.getElementById('success-modal-summary').innerHTML = `
        <div><strong>Escolha:</strong> ${basketName}</div>
        <div><strong>Presenteado(a):</strong> ${recipient} • ${occasion}</div>
        <div><strong>Data:</strong> ${formatDateBR(deliveryDate)}</div>
        ${discountAmount > 0 ? `<div class="text-emerald-700"><strong>Desconto Relâmpago (10%):</strong> -${formatBRL(discountAmount)}</div>` : ''}
        <div><strong>Total Final:</strong> <span class="font-extrabold text-[#7C2D36]">${formatBRL(totalRevenue)}</span></div>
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