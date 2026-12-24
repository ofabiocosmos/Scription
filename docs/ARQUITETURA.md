# Arquitetura

O Scription é uma página só, que roda no navegador. Não há servidor, banco de dados nem chamadas a APIs.

## Pastas

```text
src/
  app/                      página, fontes e tokens de cor e texto (globals.css)
  components/
    presentation/           iPhone 16 Pro em volta do app no computador
    ui/                     componentes: botões, campos, régua, folhas, avisos
  lib/
    data.ts                 catálogo, tipos, datas e contas
    store.tsx               estado do app e rotas
    i18n.ts, i18n-dict.ts   idiomas
    logos.ts                logos dos serviços em SVG
  screens/                  uma tela por arquivo
docs/                       esta documentação e as imagens
```

[`ScriptionApp.tsx`](../src/screens/ScriptionApp.tsx) é o ponto de partida: escolhe a tela pela rota, lê e grava os dados salvos e cuida das transições.

## Rotas

As rotas ficam depois do `#`.

| Rota | Tela |
| --- | --- |
| `#/` | Primeiro acesso |
| `#/painel` | Painel |
| `#/inscricoes` | Inscrições |
| `#/inscricao/:id` e `#/inscricao/:id/editar` | Detalhe e edição |
| `#/adicionar` | Escolher serviço |
| `#/adicionar/:servico` e `#/adicionar/outro` | Formulário |
| `#/adicionar/prints` | Enviar prints |
| `#/adicionar/fila/:posicao/:servicos` | Formulários em sequência, depois dos prints |
| `#/calendario` | Calendário |
| `#/insights` | Insights |
| `#/novidades` e `#/novidades/:id` | Novidades |
| `#/avisos` | Avisos |
| `#/ajustes` e `#/perfil` | Ajustes e Perfil |

## Estado e dados salvos

O estado vive num `useReducer` em [`store.tsx`](../src/lib/store.tsx). Uma parte é gravada no `localStorage`:

| Chave | Conteúdo |
| --- | --- |
| `scription:subs` | Inscrições |
| `scription:prefs` | Orçamento, serviços a completar e lembrete padrão |
| `scription:profile` | Nome e e-mail informados na entrada |
| `scription:lang` | Idioma |
| `scription:onboarded` | Se o primeiro acesso já foi feito |

O tema e os tipos de aviso escolhidos não são gravados: voltam ao padrão ao recarregar.

## Regras das contas

- **Total do mês:** soma a parte da pessoa em cada inscrição. Uma inscrição anual entra com 1/12 do valor.
- **Régua e calendário:** mostram a cobrança cheia no dia em que ela acontece. Por isso, no mês de uma cobrança anual, a soma da régua pode ser maior que o total.
- **Teste grátis:** fica fora do total até o último dia.
- **Pagamento dividido:** a divisão igual é feita em centavos, e a diferença fica com as últimas pessoas.
- **Cobrança que passou:** avança sozinha para a próxima data. Quem paga dia 31 paga no último dia dos meses mais curtos e volta ao 31 depois.
- **Orçamento:** muda para atenção a partir de 75% e para acima do limite quando passa de 100%.
- **Hoje:** vem do relógio do aparelho. Se o dia mudar com o app aberto, a página recarrega quando a pessoa volta.

## Idiomas

O texto em português é a própria chave:

```tsx
t("Próxima cobrança"); // "Next charge" em inglês
```

As traduções ficam em [`i18n-dict.ts`](../src/lib/i18n-dict.ts). Se faltar uma, aparece o português.

## Adicionar um serviço

1. Coloque o logo em SVG em [`logos.ts`](../src/lib/logos.ts). Sem logo, use `null`, e o app mostra as iniciais.
2. Adicione o serviço, a categoria e os planos em `SERVICES`, em [`data.ts`](../src/lib/data.ts).
3. Se a marca tiver uma cor, inclua em `BRAND_COLOR`, no mesmo arquivo.

## Limitações conhecidas

- As datas das Novidades e de alguns avisos são fixas.
- Os Insights sempre tratam o Claude como inscrição nova do mês.
- Não há testes automatizados. O código é conferido com TypeScript e ESLint.
