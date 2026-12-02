# KiLivro

**O que eu leio agora?** O app responde à pergunta "que livros existem sobre o assunto que eu quero?" buscando na API pública da [Open Library](https://openlibrary.org/developers/api). Os favoritos ficam guardados no aparelho com o `@capacitor/preferences`.

**Dupla:** Thomas Moisés Fernandes e Andrey Marques Alves Menezes. Prova final de Programação para Dispositivos Móveis, Fatec Mogi das Cruzes.

O esqueleto parte do KiOferta (Desafio 1): a pasta `dadosMockados/` saiu e entrou `servicos/`.

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run build    # gera dist/, que o Capacitor empacota
```

No Android:

```bash
npm run build
npx cap sync android
npx cap open android
```

## Estrutura

```
src/
  index.html                 uma página só, com #navbar e #app
  css/
    style.css                único CSS ligado ao HTML; importa os outros
    reset.css  tokens.css  base.css  layout.css  navbar.css
  js/
    main.js                  roteador: hashchange, find na lista de rotas
    rotas/rotas.js           a lista única de telas
    navbar/navbar.js         o menu gerado a partir da lista
    servicos/api.js          o único arquivo com fetch
    componentes/estados.js   carregando, erro, vazio e sem internet
    cabecalho/  chip/  cartao-livro/
    paginas/                 uma pasta por tela
      inicio/  resultados/  detalhe/  favoritos/  sobre/
```

## Regras que o código segue

- Todo `fetch` mora em `src/js/servicos/api.js`. As telas recebem os livros já convertidos para o formato do app e não conhecem os nomes de campo da API.
- Toda tela que busca dados mostra os quatro estados de `componentes/estados.js`.
- Layout só em Flexbox, cores só de `css/tokens.css`, funcionando a 360 px sem rolagem lateral. Sem framework de CSS ou de JavaScript.
