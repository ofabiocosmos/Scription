![Scription](docs/imagens/capa.png)

# Scription

App para acompanhar assinaturas de streaming, música, IA, academia e outros serviços. Mostra quanto sai por mês, o que já foi cobrado e o que ainda vem, sem pedir dados bancários.

**[Abrir o protótipo](https://scription.vercel.app)** · [Arquitetura](docs/ARQUITETURA.md) · [Design](docs/DESIGN.md) · [Versões](CHANGELOG.md)

É um protótipo navegável, feito para celular. No computador, ele aparece dentro de uma moldura de telefone.

## Telas

<table>
  <tr>
    <td width="25%"><img src="docs/imagens/regua.png" alt="Painel com o total de dezembro e a régua do mês no dia 26"></td>
    <td width="25%"><img src="docs/imagens/inscricoes.png" alt="Lista com seis inscrições e o total por mês"></td>
    <td width="25%"><img src="docs/imagens/calendario.png" alt="Calendário de dezembro com os dias de cobrança marcados"></td>
    <td width="25%"><img src="docs/imagens/insights.png" alt="Insights com o gasto mês a mês e a distribuição por serviço"></td>
  </tr>
  <tr>
    <td align="center">Painel</td>
    <td align="center">Inscrições</td>
    <td align="center">Calendário</td>
    <td align="center">Insights</td>
  </tr>
  <tr>
    <td><img src="docs/imagens/detalhe.png" alt="Detalhe de uma inscrição dividida entre três pessoas"></td>
    <td><img src="docs/imagens/catalogo.png" alt="Catálogo de serviços separado por categoria"></td>
    <td><img src="docs/imagens/escuro.png" alt="Painel no tema escuro"></td>
    <td><img src="docs/imagens/entrar.png" alt="Tela de entrada com Apple, Google ou e-mail"></td>
  </tr>
  <tr>
    <td align="center">Detalhe</td>
    <td align="center">Escolher serviço</td>
    <td align="center">Tema escuro</td>
    <td align="center">Entrada</td>
  </tr>
</table>

### Primeiro acesso

<table>
  <tr>
    <td width="33%"><img src="docs/imagens/orcamento.png" alt="Pergunta sobre o orçamento mensal, com 300 reais escolhidos"></td>
    <td width="33%"><img src="docs/imagens/servicos.png" alt="Grade de serviços com três escolhidos"></td>
    <td width="33%"><img src="docs/imagens/lembrete.png" alt="Escolha do lembrete, três dias antes da cobrança"></td>
  </tr>
  <tr>
    <td align="center">Orçamento</td>
    <td align="center">Serviços</td>
    <td align="center">Lembrete</td>
  </tr>
</table>

## O que dá para fazer

- **Ver o mês inteiro no Painel.** Arraste a régua até um dia para saber quanto sai até ele e quanto fica para depois.
- **Definir um orçamento** e acompanhar quanto ainda está livre.
- **Adicionar inscrições** a partir de um catálogo com 41 serviços, ou cadastrar outro à mão, com ciclo mensal ou anual.
- **Acompanhar testes grátis**, que ficam fora do total até acabarem.
- **Dividir o pagamento** em partes iguais ou diferentes e marcar quem já pagou.
- **Consultar o calendário** com as cobranças feitas e as que faltam.
- **Ver nos Insights** a projeção de 12 meses, os últimos 6 meses, a distribuição por serviço ou categoria e planos mais baratos.
- **Usar em português, inglês ou espanhol**, no tema claro ou escuro.

## O que é simulado

O protótipo não tem servidor. Estas partes mostram como o app funcionaria:

| Parte | Como está hoje |
| --- | --- |
| Entrada com Apple, Google ou e-mail | Não fala com nenhum serviço. Apple e Google usam uma conta de exemplo |
| Leitura de prints | A lista de apps encontrados é sempre a mesma |
| Lembretes | Aparecem na tela Avisos, sem notificação no aparelho |
| Novidades e alguns avisos | Notícias inventadas, escritas como exemplo |
| Preços dos planos e histórico | Valores de exemplo, que podem não ser os atuais |

O que a pessoa cadastra fica guardado só no navegador dela.

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 20.9 ou mais novo.

```bash
git clone https://github.com/ofabiocosmos/Lure.git
cd Lure
npm install
npm run dev
```

Depois, abra http://localhost:3000. Não há variáveis de ambiente para configurar.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Abre o app para desenvolver |
| `npm run build` | Gera a versão de produção |
| `npm start` | Roda a versão gerada |
| `npm run lint` | Confere o código com o ESLint |

Para ver o primeiro acesso de novo, apague os dados do site no navegador.

## Feito com

[Next.js 16](https://nextjs.org), [React 19](https://react.dev), TypeScript, [Tailwind CSS 4](https://tailwindcss.com), [Motion](https://motion.dev) e [Lucide](https://lucide.dev). As telas foram desenhadas no Figma, e o site está na Vercel.

O repositório se chama Lure, o primeiro nome do projeto.

## Marcas

Os nomes e logos dos serviços pertencem aos seus donos e aparecem só para identificá-los. O Scription não tem ligação com nenhum deles.

## Autor

Fábio · [@ofabiocosmos](https://github.com/ofabiocosmos)
