# PRD: Controle de Insumos COGRAN

## Escopo

Centralizar o controle de insumos do PCP, reduzindo divergências entre estoque físico e ERP. A causa é o consumo real variar com o peso médio das aves, enquanto o ERP baixa por fórmula fixa.

## Personas

- **Analista de PCP:** apura divergências, simula lotes e planeja compras.
- **Almoxarife:** faz a contagem física quinzenal.
- **Gerente industrial:** acompanha indicadores e riscos de ruptura.

## Requisitos funcionais

- **RF01:** painel com acuracidade, valor em estoque, itens críticos e giro.
- **RF02:** gráfico de consumo ERP × dinâmico × contagem física.
- **RF03:** simulador e apontamento de lote (aves e peso médio).
- **RF04:** inventário com divergência calculada e motivo obrigatório.
- **RF05:** cobertura, ponto de pedido e data prevista de compra.
- **RF06:** histórico com data, usuário, tipo, quantidade e motivo.
- **RF07:** login com perfis (admin, PCP, almoxarife, gerente); senha provisória deve ser trocada no primeiro acesso.
- **RF08:** cadastro de insumos (parâmetros de consumo, prazo, estoque mínimo, fornecedor) com saldo inicial ERP e físico.
- **RF09:** entrada e saída manual de estoque, com motivo obrigatório.
- **RF10:** gestão de usuários (criar, mudar perfil, desativar, redefinir senha) restrita ao administrador.

## Requisitos não funcionais

- **RNF01:** interface responsiva.
- **RNF02:** movimentações rastreáveis e imutáveis (a API só insere e consulta; cada registro guarda saldos antes e depois).
- **RNF03:** regras de cálculo isoladas da interface.
- **RNF04:** API REST sobre MySQL 8, com usuário de banco restrito ao schema da aplicação.
- **RNF05:** autorização aplicada no servidor; sessões em cookie httpOnly persistidas no banco; tentativas de login limitadas.

## Regras de negócio

- **RN01:** `fator = 1 + elasticidade × (peso_médio / 2,6 − 1)`.
- **RN02:** divergência = contagem física − saldo do sistema; diferente de zero exige motivo.
- **RN03:** crítico se cobertura < prazo de reposição; atenção se < prazo + 5 dias.
- **RN04:** ponto de pedido = consumo diário × (prazo + 2 dias).
- **RN05:** também é crítico o insumo com saldo físico abaixo do estoque mínimo cadastrado.
- **RN06:** o peso de referência (padrão 2,6 kg) é configurável e substitui o valor fixo de RN01.
- **RN07:** o apontamento de lote é tudo ou nada: o ERP baixa pela fórmula fixa, o físico pelo consumo dinâmico; sem saldo suficiente em qualquer insumo, nada é gravado. Um código de lote só pode ser apontado uma vez.
- **RN08:** nenhum saldo fica negativo. Insumos são inativados, nunca excluídos, para preservar o histórico.
