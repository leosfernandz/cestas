/* ==========================================================================
   CestaPro Boutique — Camada de Dados Compartilhada & Sincronização (Loja + ERP)
   ========================================================================== */

const STORAGE_KEY = 'cestapro_boutique_pro_v1';

const DEFAULT_SETTINGS = {
    brandName: 'CestaPro Boutique',
    city: 'Presentes & Kits Comemorativos • Florianópolis',
    whatsapp: '5548999999999',
    adminPin: '1234'
};

const DEFAULT_CLIENTS = [
    {
        id: 'cli-1',
        name: 'Camila & Rafael',
        phone: '(48) 99812-3344',
        instagram: '@camilarafael',
        address: 'Rua Bocaiúva, 2150, Apto 402 - Centro, Florianópolis/SC',
        notes: 'Preferem espumante brut e chocolates meio amargos.'
    },
    {
        id: 'cli-2',
        name: 'Lucas Mendes',
        phone: '(48) 99104-8821',
        instagram: '@lucasmendes.sc',
        address: 'Av. Madre Benvenuta, 1140 - Santa Mônica, Florianópolis/SC',
        notes: 'Costuma pedir cestas de aniversário para a mãe e kits para jogos.'
    }
];

const DEFAULT_BASKETS = [
    {
        id: 'b-ufc-fight',
        name: '🥊 Kit Noite de Luta & Campeonato',
        occasionTag: 'Noite de Luta',
        badge: '🔥 Mais Vendido • Combo Especial',
        featured: true,
        cost: 79.50,
        price: 169.90,
        anchorPrice: 205.00,
        description: 'Box temática reforçada com tag personalizada + 3 cervejas artesanais/long necks selecionadas + mix de amendoins temperados e castanhas + nachos gourmet com molho cheddar/barbecue + brownies artesanais.'
    },
    {
        id: 'b-piquenique',
        name: '🧺 Kit Piquenique Urbano & Pôr do Sol',
        occasionTag: 'Piquenique',
        badge: '✨ Experiência ao Ar Livre',
        featured: true,
        cost: 96.00,
        price: 199.90,
        anchorPrice: 239.00,
        description: 'Cesta estruturada ou bolsa térmica reutilizável com laço + espumante ou suco integral de uva em garrafa de vidro + queijo brie/maturado e geleia artesanal + grissinis finos + frutas secas e chocolates.'
    },
    {
        id: 'b-essencial',
        name: '🎂 Cesta Aniversário Essencial',
        occasionTag: 'Aniversário',
        badge: '🎁 Presente Clássico',
        featured: false,
        cost: 78.00,
        price: 129.90,
        anchorPrice: 149.00,
        description: 'Caixa rígida/kraft com laço de cetim e cartão personalizado + 2 chocolates/bombons especiais + cookies amanteigados + café especial/chá gourmet + caneca de porcelana ou snack selecionado.'
    },
    {
        id: 'b-luxo-curadoria',
        name: '🥂 Box Curadoria Selecionada & Casamento',
        occasionTag: 'Casamento',
        badge: '💎 Linha Nobre',
        featured: false,
        cost: 227.50,
        price: 359.00,
        anchorPrice: 395.00,
        description: 'Caixa/baú premium com acabamento em cetim, tag e cartão especial + vinho/espumante de rótulo selecionado + seleção de trufas finas + café gourmet premiado, biscoitos finos, castanhas e item presenteável durável.'
    }
];

const DEFAULT_BASE_BOXES = [
    { id: 'box-p', name: 'Caixa Kraft Temática P + Laço & Cartão', cost: 14.00, price: 34.90 },
    { id: 'box-m', name: 'Cesta Madeira/Vime M + Seda & Cartão', cost: 24.00, price: 49.90 },
    { id: 'box-g', name: 'Baú Luxo / Bolsa Térmica G + Tag VIP', cost: 38.00, price: 74.90 }
];

const DEFAULT_EXTRAS = [
    { id: 'e-caixa-kraft', category: 'Cestas & Caixas', name: 'Caixa Kraft Temática + Laço & Tag', cost: 15.00, price: 34.90 },
    { id: 'e-cesta-vime', category: 'Cestas & Caixas', name: 'Cesta Vime/Madeira M + Seda & Cartão', cost: 24.00, price: 49.90 },
    { id: 'e-bau-luxo', category: 'Cestas & Caixas', name: 'Baú Luxo / Bolsa Térmica G + Tag VIP', cost: 38.00, price: 74.90 },
    { id: 'e-cerveja', category: 'Bebidas', name: 'Kit 3 Cervejas Artesanais / Long Neck', cost: 24.00, price: 45.00 },
    { id: 'e-vinho', category: 'Bebidas', name: 'Vinho / Espumante Selecionado', cost: 38.00, price: 69.90 },
    { id: 'e-cafe', category: 'Bebidas', name: 'Café Gourmet em Grãos/Sachês ou Chá Especial', cost: 16.00, price: 32.00 },
    { id: 'e-petiscos', category: 'Alimentos', name: 'Combo Petiscos Gourmet (Castanhas + Nachos)', cost: 14.50, price: 34.90 },
    { id: 'e-queijos', category: 'Alimentos', name: 'Duo Queijo Brie + Geleia Artesanal', cost: 22.00, price: 42.90 },
    { id: 'e-choc', category: 'Alimentos', name: 'Caixa Bombons Finos / Brownies Artesanais', cost: 16.00, price: 34.90 },
    { id: 'e-cookies', category: 'Alimentos', name: 'Pacote Cookies Amanteigados / Grissinis', cost: 12.00, price: 26.00 },
    { id: 'e-balao', category: 'Decoração & Outros', name: 'Balão Metalizado Personalizado', cost: 8.50, price: 24.90 },
    { id: 'e-caneca', category: 'Decoração & Outros', name: 'Caneca Porcelana / Copo Térmico', cost: 16.00, price: 38.00 },
    { id: 'e-flores', category: 'Decoração & Outros', name: 'Mini Buquê Flores Secas / Naturais', cost: 22.00, price: 46.00 }
];

const DEFAULT_ORDERS = [
    {
        id: 'ORD-1001',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        clientId: 'cli-1',
        client: 'Camila & Rafael',
        recipient: 'Padrinhos Mariana & João',
        phone: '(48) 99812-3344',
        occasion: 'Casamento / Bodas',
        deliveryDate: new Date().toISOString().split('T')[0],
        timeSlot: 'Tarde (13h às 18h)',
        address: 'Rua Bocaiúva, 2150, Apto 402 - Centro, Florianópolis/SC',
        cardMsg: 'Parabéns pelo casamento! Que essa nova fase seja repleta de alegrias.',
        basketName: '🥂 Box Curadoria Selecionada & Casamento',
        basketQty: 1,
        basketUnitCost: 227.50,
        basketUnitPrice: 359.00,
        extras: [{ name: 'Balão Metalizado Personalizado', qty: 1, unitCost: 8.50, unitPrice: 24.90 }],
        deliveryCost: 18.00,
        deliveryCharged: 18.00,
        paymentMethod: 'Pix / Dinheiro',
        paymentFeePct: 0,
        discountAmount: 0,
        totalRevenue: 401.90,
        totalCost: 254.00,
        netProfit: 147.90,
        netMarginPct: 36.80,
        status: 'Entregue'
    },
    {
        id: 'ORD-1002',
        createdAt: new Date(Date.now() - 86400000 * 355).toISOString(),
        clientId: 'cli-2',
        client: 'Lucas Mendes',
        recipient: 'Mãe (Dona Helena)',
        phone: '(48) 99104-8821',
        occasion: 'Aniversário',
        deliveryDate: new Date(Date.now() - 86400000 * 354).toISOString().split('T')[0],
        timeSlot: 'Manhã (08h às 12h)',
        address: 'Av. Madre Benvenuta, 1140 - Santa Mônica, Florianópolis/SC',
        cardMsg: 'Feliz aniversário, mãe! Tudo de melhor sempre.',
        basketName: '🎂 Cesta Aniversário Essencial',
        basketQty: 1,
        basketUnitCost: 78.00,
        basketUnitPrice: 129.90,
        extras: [],
        deliveryCost: 15.00,
        deliveryCharged: 15.00,
        paymentMethod: 'Pix / Dinheiro',
        paymentFeePct: 0,
        discountAmount: 0,
        totalRevenue: 144.90,
        totalCost: 93.00,
        netProfit: 51.90,
        netMarginPct: 35.82,
        status: 'Entregue'
    }
];

let appState = {
    settings: { ...DEFAULT_SETTINGS },
    clients: [],
    baskets: [],
    baseBoxes: [],
    extras: [],
    orders: []
};

function inferProductCategory(name = '') {
    const n = name.toLowerCase();
    if (n.includes('caixa') || n.includes('cesta') || n.includes('baú') || n.includes('bolsa')) return 'Cestas & Caixas';
    if (n.includes('vinho') || n.includes('espumante') || n.includes('cerveja') || n.includes('café') || n.includes('chá') || n.includes('suco')) return 'Bebidas';
    if (n.includes('balão') || n.includes('caneca') || n.includes('buquê') || n.includes('flores') || n.includes('laço')) return 'Decoração & Outros';
    return 'Alimentos';
}

function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            appState.settings = { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) };
            appState.clients = Array.isArray(parsed.clients) ? parsed.clients : JSON.parse(JSON.stringify(DEFAULT_CLIENTS));
            appState.baskets = Array.isArray(parsed.baskets) && parsed.baskets.length ? parsed.baskets : JSON.parse(JSON.stringify(DEFAULT_BASKETS));
            appState.baseBoxes = Array.isArray(parsed.baseBoxes) && parsed.baseBoxes.length ? parsed.baseBoxes : JSON.parse(JSON.stringify(DEFAULT_BASE_BOXES));
            appState.extras = Array.isArray(parsed.extras)
                ? parsed.extras.map(e => ({ category: inferProductCategory(e.name), ...e }))
                : JSON.parse(JSON.stringify(DEFAULT_EXTRAS));
            appState.orders = Array.isArray(parsed.orders) ? parsed.orders : JSON.parse(JSON.stringify(DEFAULT_ORDERS));
        } else {
            resetToDefaultsInMemory();
            saveState();
        }
    } catch (e) {
        resetToDefaultsInMemory();
    }
}

function resetToDefaultsInMemory() {
    appState = {
        settings: { ...DEFAULT_SETTINGS },
        clients: JSON.parse(JSON.stringify(DEFAULT_CLIENTS)),
        baskets: JSON.parse(JSON.stringify(DEFAULT_BASKETS)),
        baseBoxes: JSON.parse(JSON.stringify(DEFAULT_BASE_BOXES)),
        extras: JSON.parse(JSON.stringify(DEFAULT_EXTRAS)),
        orders: JSON.parse(JSON.stringify(DEFAULT_ORDERS))
    };
}

function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
        if (typeof updateHeaderBadges === 'function') updateHeaderBadges();
    } catch (e) {
        showToast('Erro ao salvar dados localmente.', 'error');
    }
}

function formatBRL(val) {
    const num = Number(val) || 0;
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDateBR(isoDate) {
    if (!isoDate) return 'A definir';
    const parts = isoDate.split('T')[0].split('-');
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    const styles = {
        success: 'bg-emerald-900 text-white border-emerald-700',
        error: 'bg-rose-900 text-white border-rose-700',
        info: 'bg-slate-900 text-white border-slate-700'
    };
    toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold transition-all duration-300 transform translate-y-2 opacity-0 ${styles[type] || styles.info}`;
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.remove('translate-y-2', 'opacity-0'));
    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

// Escuta alterações feitas em outra aba (ex: pedido feito no index.html atualiza o admin.html na hora)
window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
        loadState();
        if (typeof onExternalStateSync === 'function') {
            onExternalStateSync();
        }
    }
});