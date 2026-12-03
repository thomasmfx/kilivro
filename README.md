# KiLivro

**O que eu leio agora?** O app responde à pergunta "que livros existem sobre o assunto que eu quero?" buscando na API pública da [Open Library](https://openlibrary.org/developers/api). A estante do usuário (os favoritos, com "Quero ler", "Lendo" e "Lido") fica guardada no aparelho com o `@capacitor/preferences`.

**Dupla:** Thomas Moisés Fernandes e Andrey Marques Alves Menezes. Prova final de Programação para Dispositivos Móveis, Fatec Mogi das Cruzes.

O esqueleto parte do KiOferta (Desafio 1): a pasta `dadosMockados/` saiu e entrou `servicos/`.

## O que o app faz

- **Início:** busca, "Me surpreenda" (sorteia um livro de um assunto), atalhos por assunto, "Continue lendo", últimas buscas e as estantes "Em alta hoje" e "Literatura brasileira".
- **Buscar:** busca por tudo, título ou autor; ordenação (relevância, recentes, A–Z), filtro "só com capa", lista ou grade e "Carregar mais".
- **Detalhe:** capa, autores, ano, páginas, edições, nota, sinopse, assuntos, "Mais deste autor" e a escolha "Quero ler / Lendo / Lido".
- **Autor:** foto, anos de vida, biografia e os livros mais procurados.
- **Favoritos (Minha estante):** os livros salvos no aparelho, separados por estado de leitura.
- **Sobre:** origem dos dados, hora da última atualização, números do aparelho e o botão para apagar as buscas guardadas.
- **Sem internet:** cada busca e cada estante mostram a última resposta guardada com o aviso "dados de 14h32"; o Detalhe usa o livro que já estava numa lista guardada ou na estante.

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
    reset.css  tokens.css  base.css  layout.css  ui.css  navbar.css
  js/
    main.js                  roteador: hashchange, find na lista de rotas, id no caminho
    rotas/rotas.js           a lista única de telas
    navbar/navbar.js         o menu gerado a partir da lista
    servicos/api.js          o único arquivo com fetch, e as funções que convertem as respostas
    servicos/cache.js        guarda e devolve a última resposta de cada busca
    servicos/favoritos.js    a estante no Preferences
    componentes/             estados (carregando, erro, vazio, sem internet) e texto longo
    estante/                 a prateleira de capas, com os quatro estados e o cache
    cabecalho/  chip/  cartao-livro/  assuntos/  utilitarios/
    paginas/                 uma pasta por tela
      inicio/  resultados/  detalhe/  autor/  favoritos/  sobre/  nao-encontrada/
```

## Regras que o código segue

- Todo `fetch` mora em `src/js/servicos/api.js`. As telas recebem os livros já convertidos para o formato do app e não conhecem os nomes de campo da API.
- Toda tela e toda estante que busca dados mostra os quatro estados de `componentes/estados.js`.
- Layout só em Flexbox, cores só de `css/tokens.css`, funcionando a 360 px sem rolagem lateral. Sem framework de CSS ou de JavaScript.
