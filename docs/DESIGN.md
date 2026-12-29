# Design

## Marca

O símbolo é a "Barra do total": uma barra dividida em três pedaços que diminuem. Cada pedaço é um serviço dentro do gasto do mês. Ele é desenhado em [`Mark.tsx`](../src/components/ui/Mark.tsx), numa grade de 24.

## Cores

A paleta é a Grafite: tons de cinza, com cor só nos logos, nos gráficos e nos estados do orçamento.

| Uso | Token | Claro | Escuro |
| --- | --- | --- | --- |
| Fundo | `--app` | `#efefef` | `#111111` |
| Cartão | `--card` | `#fafafa` | `#1c1c1c` |
| Texto | `--text` | `#161616` | `#f5f5f5` |
| Texto secundário | `--text-2` | `#666666` | `#a3a3a3` |
| Botão principal | `--accent` | `#2b2b2b` | `#d4d4d4` |
| Topo do Painel | `--top` | `#161616` | `#1c1c1c` |
| Dentro do orçamento | `--status-ok` | `#34c759` | `#30d158` |
| Perto do limite | `--status-warn` | `#ffcc00` | `#ffd60a` |
| Acima do limite | `--status-over` | `#ff3b30` | `#ff453a` |

O primeiro acesso tem cores próprias, iguais nos dois temas: são os tokens que começam com `--start-`.

Todos os tokens estão em [`globals.css`](../src/app/globals.css).

## Letras

- **Geom**, de 20 px para cima: títulos e números grandes.
- **Inter**, abaixo de 20 px: listas, legendas, campos e botões.

O texto dentro dos campos usa `t-field` (16 px), para o iPhone não dar zoom ao tocar. Valores em campos usam `t-field-number`.

## Cantos

Botões e campos de 48 px usam `rounded-control` (14 px). Cartões usam `rounded-xl` (28 px).

## A régua do mês

É a peça central do Painel. Cada traço é um dia, e os logos ficam em cima dos dias de cobrança.

- Um marcador só. Ele começa em hoje, e o nome do dia anda junto.
- Ao mover, os dois valores embaixo passam a ser "Até este dia" e "Depois".
- O marcador encaixa de leve nos dias de cobrança e em hoje.
- Funciona com arraste, com toque num dia e com o teclado: setas, Page Up, Page Down, Home e End.

## Acessibilidade

O que o projeto segue:

- Contraste de pelo menos 4,5:1 nos textos.
- Áreas de toque de pelo menos 44 px.
- Foco visível ao usar o teclado.
- Com "reduzir movimento" ligado no aparelho, os deslocamentos são desligados.
- Botões só com ícone têm nome para leitores de tela.
- A cor nunca é a única informação: vem com nome ou valor.

## Textos

Frases curtas, com as palavras que o app já usa. "Inscrição" é o que a pessoa cadastra no Scription. Ao excluir pelo detalhe, o app avisa que isso não cancela a assinatura no serviço.
