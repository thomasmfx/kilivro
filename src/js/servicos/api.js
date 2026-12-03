const TEMPO_LIMITE_MS = 10000;
const URL_BUSCA = "https://openlibrary.org/search.json";
const URL_EM_ALTA = "https://openlibrary.org/trending/daily.json";
const URL_OBRA = "https://openlibrary.org/works";
const URL_AUTOR = "https://openlibrary.org/authors";
const URL_CAPA = "https://covers.openlibrary.org/b/id";
const URL_FOTO_AUTOR = "https://covers.openlibrary.org/a/id";

const CAMPOS_DA_LISTA = "key,title,author_name,first_publish_year,cover_i,ratings_average";
const LIVROS_POR_PAGINA = 20;

// assunto só funciona em inglês na Open Library; "want_to_read" põe os livros mais procurados primeiro
const MODOS_DE_BUSCA = {
    tudo: termo => ({ q: termo }),
    titulo: termo => ({ title: termo }),
    autor: termo => ({ author: termo }),
    assunto: termo => ({ q: `subject:"${termo}"`, sort: "want_to_read" })
};

// tipo: "sem-internet", "timeout" ou "http"; a tela escolhe o estado pelo tipo
export class ErroRequisicao extends Error {
    constructor(tipo, mensagem, status = null) {
        super(mensagem);
        this.name = "ErroRequisicao";
        this.tipo = tipo;
        this.status = status;
    }
}

export async function requisitar(url) {
    if (!navigator.onLine) {
        throw new ErroRequisicao("sem-internet", "O aparelho está sem internet.");
    }

    const controle = new AbortController();
    const relogio = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS);

    try {
        const resposta = await fetch(url, { signal: controle.signal });

        if (!resposta.ok) {
            throw new ErroRequisicao("http", `A API respondeu com o código ${resposta.status}.`, resposta.status);
        }

        return await resposta.json();
    } catch (erro) {
        if (erro instanceof ErroRequisicao) {
            throw erro;
        }
        if (erro.name === "AbortError") {
            throw new ErroRequisicao("timeout", "A API não respondeu em 10 segundos.");
        }
        // o fetch rejeita com TypeError quando não alcança o servidor (rede caiu no meio do caminho)
        if (erro instanceof TypeError) {
            throw new ErroRequisicao("sem-internet", "Não foi possível falar com a API.");
        }
        throw new ErroRequisicao("http", "A API devolveu uma resposta que não é JSON.");
    } finally {
        clearTimeout(relogio);
    }
}

// sinopse e biografia vêm com markdown e, depois de uma linha "----", a lista de fontes
function limparTexto(texto) {
    return texto
        .split(/\r?\n-{3,}/)[0]
        .replace(/\[([^\]]+)\]\[\d+\]/g, "$1")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/\*\*|__/g, "")
        .trim();
}

// description e bio às vezes são texto e às vezes { type, value }
function lerTextoLongo(campo) {
    const texto = typeof campo === "string" ? campo : campo?.value;
    return texto ? limparTexto(texto) : null;
}

function converterLivro(doc) {
    return {
        id: doc.key.replace("/works/", ""),
        titulo: doc.title.trim(),
        autores: doc.author_name ? doc.author_name.join(", ") : "Autor desconhecido",
        ano: doc.first_publish_year ?? null,
        capa: doc.cover_i ? `${URL_CAPA}/${doc.cover_i}-M.jpg` : null,
        nota: doc.ratings_average ? Math.round(doc.ratings_average * 10) / 10 : null
    };
}

export function converterLista(dados) {
    return {
        total: dados.numFound,
        livros: dados.docs.map(converterLivro)
    };
}

export async function buscarLivros(termo, { campo = "tudo", pagina = 1 } = {}) {
    const parametros = new URLSearchParams({
        ...MODOS_DE_BUSCA[campo](termo),
        fields: CAMPOS_DA_LISTA,
        limit: LIVROS_POR_PAGINA,
        page: pagina
    });

    const dados = await requisitar(`${URL_BUSCA}?${parametros}`);
    return converterLista(dados);
}

export async function buscarEmAlta(quantidade = 6) {
    const dados = await requisitar(`${URL_EM_ALTA}?limit=${quantidade}`);
    return dados.works.map(converterLivro);
}

export async function buscarDoAutor(autorId, quantidade = 9) {
    const parametros = new URLSearchParams({
        q: `author_key:${autorId}`,
        sort: "want_to_read",
        fields: CAMPOS_DA_LISTA,
        limit: quantidade
    });

    const dados = await requisitar(`${URL_BUSCA}?${parametros}`);
    return converterLista(dados).livros;
}

export function converterDetalhe(doc) {
    const nomes = doc.author_name ?? [];

    return {
        ...converterLivro(doc),
        paginas: doc.number_of_pages_median ?? null,
        assuntos: doc.subject ?? [],
        edicoes: doc.edition_count ?? null,
        avaliacoes: doc.ratings_count ?? 0,
        autoresComId: nomes.map((nome, posicao) => ({ nome, id: doc.author_key?.[posicao] ?? null }))
    };
}

export async function buscarLivro(id) {
    const parametros = new URLSearchParams({
        q: `key:/works/${id}`,
        fields: "key,title,author_name,author_key,first_publish_year,cover_i,subject,number_of_pages_median,edition_count,ratings_average,ratings_count"
    });
    const dados = await requisitar(`${URL_BUSCA}?${parametros}`);
    return dados.numFound === 0 || !dados.docs?.length ? null : converterDetalhe(dados.docs[0]);
}

export async function buscarSinopse(id) {
    const dados = await requisitar(`${URL_OBRA}/${id}.json`);
    return lerTextoLongo(dados.description);
}

export function converterAutor(dados) {
    const foto = (dados.photos ?? []).find(numero => numero > 0);

    return {
        id: dados.key.replace("/authors/", ""),
        nome: dados.name,
        nascimento: dados.birth_date ?? null,
        morte: dados.death_date ?? null,
        bio: lerTextoLongo(dados.bio),
        foto: foto ? `${URL_FOTO_AUTOR}/${foto}-M.jpg` : null
    };
}

export async function buscarAutor(id) {
    const dados = await requisitar(`${URL_AUTOR}/${id}.json`);
    return converterAutor(dados);
}
