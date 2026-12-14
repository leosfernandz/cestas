/* ==========================================================================
   CestaPro Boutique — Camada de Dados Compartilhada & Sincronização (Loja + ERP)
   ========================================================================== */
const STORAGE_KEY = 'cestapro_boutique_pro_v2';

const DEFAULT_SETTINGS = {
    brandName: 'Ateliê & Cesta',
    city: 'Curadoria Artesanal de Presentes • Florianópolis',
    whatsapp: '5548999999999',
    adminPin: '1234',
    flashDiscountPct: 10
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
        name: '🥊 Kit Octógono VIP (Noite de Luta)',
        occasionTag: 'Arena & Esportes',
        badge: '🔥 Mais Pedido',
        featured: true,
        cost: 104.00,
        price: 219.90,
        anchorPrice: 259.00,
        description: 'Box temática preta fosca com laço vermelho e tag Main Event + 3 cervejas artesanais + nachos gourmet com molho cheddar/BBQ + mix de castanhas + 2 brownies artesanais + copo térmico.'
    },
    {
        id: 'b-futebol',
        name: '⚽ Kit Resenha & Matchday (Futebol)',
        occasionTag: 'Arena & Esportes',
        badge: '🏆 Dia de Jogo',
        featured: true,
        cost: 104.00,
        price: 219.90,
        anchorPrice: 259.00,
        description: 'Box temática verde & preta com tag Dia de Jogo + 3 cervejas artesanais selecionadas + nachos gourmet com molho cheddar/BBQ + mix de castanhas + 2 brownies artesanais + copo térmico.'
    },
    {
        id: 'b-esports',
        name: '🎮 Kit Player & Stream Night (E-Sports)',
        occasionTag: 'Arena & Esportes',
        badge: '⚡ Gamer Edition',
        featured: false,
        cost: 102.50,
        price: 214.90,
        anchorPrice: 249.00,
        description: 'Box temática preta & neon com tag GGWP + 2 energéticos premium + soda italiana/long neck + nachos gourmet com cheddar/BBQ + mix de castanhas + 2 brownies + copo térmico com tampa.'
    },
    {
        id: 'b-noite-italiana',
        name: '🇮🇹 Kit Noite Italiana (Jantar a Dois)',
        occasionTag: 'Noites Gastronômicas',
        badge: '🍷 Experiência Chef',
        featured: true,
        cost: 131.00,
        price: 259.90,
        anchorPrice: 299.00,
        description: 'Caixa em madeira pinus com cartão de receita + massa italiana grano duro 500g + passata rústica em vidro + azeite extra virgem/pesto + vinho tinto seco + grissinis e parmesão maturado.'
    },
    {
        id: 'b-noite-alema',
        name: '🇩🇪 Kit Noite Alemã & Oktober Box',
        occasionTag: 'Noites Gastronômicas',
        badge: '🥨 Tradição SC',
        featured: false,
        cost: 121.00,
        price: 239.90,
        anchorPrice: 279.00,
        description: 'Caixote de madeira estilo engradado rústico + 2 cervejas alemãs/artesanais 500ml + caneca de chopp em vidro + mostarda escura gourmet + pretzels e amendoins defumados + linguiça Blumenau.'
    },
    {
        id: 'b-piquenique',
        name: '🧺 Kit Piquenique Pôr do Sol',
        occasionTag: 'Piquenique & Afeto',
        badge: '☀️ Ao Ar Livre',
        featured: true,
        cost: 123.00,
        price: 249.90,
        anchorPrice: 289.00,
        description: 'Bolsa térmica estruturada reutilizável com laço + espumante Brut nacional 750ml + queijo Brie lacrado + geleia artesanal + grissinis finos + frutas secas e bombons finos.'
    },
    {
        id: 'b-cafe-afeto',
        name: '☕ Box Café & Afeto Matinal',
        occasionTag: 'Piquenique & Afeto',
        badge: '🌿 Artesanal',
        featured: false,
        cost: 83.50,
        price: 169.90,
        anchorPrice: 199.00,
        description: 'Caixa rígida cartonada com laço em cetim e cartão caligrafado + café especial em grãos/drip + cookies amanteigados + geleia artesanal de frutas vermelhas + bombons finos + suco integral de uva.'
    },
    {
        id: 'b-dolce-momento',
        name: '🌸 Box Dolce Momento (Chocolates & Flores)',
        occasionTag: 'Piquenique & Afeto',
        badge: '💝 Romântico',
        featured: false,
        cost: 85.00,
        price: 174.90,
        anchorPrice: 205.00,
        description: 'Caixa artesanal off-white com seda e tag dourada + mini buquê de flores secas desidratadas + seleção de trufas finas + 2 brownies artesanais + chá gourmet em lata.'
    },
    {
        id: 'b-bau-celebracao',
        name: '🥂 Baú Celebração & Casamento',
        occasionTag: 'Linha VIP',
        badge: '💎 Grand Cru',
        featured: false,
        cost: 224.00,
        price: 419.00,
        anchorPrice: 469.00,
        description: 'Baú de madeira nobre com fecho metálico + espumante Brut Champenoise ou vinho reserva + 2 taças de cristal + chocolates finos 200g + mix de castanhas nobres em vidro + queijo maturado.'
    },
    {
        id: 'b-executive-box',
        name: '💼 Executive Gift Box (Corporativo)',
        occasionTag: 'Linha VIP',
        badge: '🏛️ Corporativo',
        featured: false,
        cost: 176.00,
        price: 349.00,
        anchorPrice: 395.00,
        description: 'Caixa rígida grafite com fita de gorgurão + vinho tinto reserva ou café especial premiado + copo térmico inox parede dupla + drágeas de chocolate 70% cacau em vidro + nuts premium.'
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
        basketName: '🥂 Baú Celebração & Casamento',
        basketQty: 1,
        basketUnitCost: 224.00,
        basketUnitPrice: 419.00,
        extras: [{ name: 'Balão Metalizado Personalizado', qty: 1, unitCost: 8.50, unitPrice: 24.90 }],
        deliveryCost: 18.00,
        deliveryCharged: 18.00,
        paymentMethod: 'Pix / Dinheiro',
        paymentFeePct: 0,
        discountAmount: 0,
        totalRevenue: 461.90,
        totalCost: 250.50,
        netProfit: 211.40,
        netMarginPct: 45.77,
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
        basketName: '☕ Box Café & Afeto Matinal',
        basketQty: 1,
        basketUnitCost: 83.50,
        basketUnitPrice: 169.90,
        extras: [],
        deliveryCost: 15.00,
        deliveryCharged: 15.00,
        paymentMethod: 'Pix / Dinheiro',
        paymentFeePct: 0,
        discountAmount: 0,
        totalRevenue: 184.90,
        totalCost: 98.50,
        netProfit: 86.40,
        netMarginPct: 46.73,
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