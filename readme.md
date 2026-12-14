🎁 CestaPro Boutique — Loja Online & ERP Lojista

Sistema completo de vitrine comercial e gestão financeira (ERP/CRM) desenvolvido para lojas de cestas personalizadas, kits comemorativos e presentes criativos.

A arquitetura é 100% front-end modular (HTML5, Tailwind CSS e JavaScript puro), sem necessidade de servidor ou banco de dados externo para rodar, com sincronização em tempo real entre a vitrine do cliente e o painel administrativo via localStorage.

📁 Estrutura de Arquivos

cestapro-boutique/
├── index.html          # Loja Online Comercial (100% focada no cliente final)
├── admin.html          # Painel Administrativo / ERP do Lojista (protegido por PIN)
├── css/
│   └── styles.css      # Estilos customizados compartilhados (carrossel e utilitários)
├── js/
│   ├── store-data.js   # Camada de dados, catálogo padrão e sincronização entre abas
│   ├── storefront.js   # Lógica da vitrine, carrinho, filtros e envio para WhatsApp
│   └── admin-erp.js    # Lógica do ERP, precificação, CRM e histórico de presenteados
└── README.md           # Documentação do projeto


🚀 Principais Funcionalidades

1. Loja Online (index.html)

Vitrine de Kits Prontos: Exibição com selos de destaque, ancoragem de preço ("Economize R$...") e filtros por ocasião (Noite de Luta, Piquenique, Aniversário, Casamento).

Monte Sua Box: Experiência interativa onde o cliente escolhe a embalagem (caixa/cesta/baú) e adiciona itens avulsos.

Checkout Inteligente: Coleta nome, WhatsApp, quem será presenteado, ocasião, data de entrega/retirada e dedicatória gratuita para o cartão.

Integração Direta com WhatsApp: Ao reservar o pedido, o sistema grava os dados no ERP e gera uma mensagem formatada pronta para o cliente enviar no WhatsApp da loja.

2. Painel Administrativo / ERP (admin.html)

Segurança por PIN: Tela de bloqueio na abertura (PIN padrão inicial: 1234, alterável na aba Catálogo & Loja).

Pedidos & Caixa (KPIs): Acompanhamento de faturamento bruto, custos totais, lucro líquido real, ticket médio e margem média, com filtros por status e ocasião.

Montador Manual de Pedidos (5 Etapas): Carrossel guiado para lançar pedidos recebidos pelo Instagram/WhatsApp com cálculo automático de margem, desconto e taxa de maquininha/Pix.

CRM & Remarketing Anual: Histórico completo de quem cada cliente já presenteou e botão de 1 clique para enviar lembrete no WhatsApp quando a data comemorativa estiver próxima no ano seguinte.

Catálogo & Ficha Técnica: Criação de novas cestas somando insumos cadastrados e simulador de preço sugerido com base na margem de lucro desejada.

Backup & Restauração: Exportação e importação completa dos dados em arquivo .json.

⚙️ Como Configurar e Usar

Abrir o Sistema:

Abra o arquivo index.html no navegador para visualizar a loja como cliente.

Abra o arquivo admin.html para gerenciar o negócio.

Personalizar Sua Marca:

Acesse admin.html usando o PIN padrão 1234.

Vá até a aba Catálogo & Loja > Configurações da Loja Online & Segurança.

Altere o Nome da Marca, Cidade, WhatsApp de recebimento (ex: 5548999999999) e defina seu novo PIN administrativo.

Clique em Salvar Configurações.

Nota sobre Armazenamento: Os dados ficam salvos localmente no navegador (localStorage). Recomenda-se clicar em Exportar JSON regularmente na aba Pedidos & Caixa para manter uma cópia de segurança.