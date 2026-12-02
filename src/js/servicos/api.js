const TEMPO_LIMITE_MS = 10000;
const URL_BUSCA = "https://openlibrary.org/search.json";
const URL_CAPA = "https://covers.openlibrary.org/b/id";

// tipo: "sem-internet", "timeout" ou "http"; a tela escolhe o estado pelo tipo
export class ErroRequisicao extends Error {
    constructor(tipo, mensagem) {
        super(mensagem);
        this.name = "ErroRequisicao";
        this.tipo = tipo;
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
            throw new ErroRequisicao("http", `A API respondeu com o código ${resposta.status}.`);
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

function converterLivro(doc) {
    return {
        id: doc.key.replace("/works/", ""),
        titulo: doc.title.trim(),
        autores: doc.author_name ? doc.author_name.join(", ") : "Autor desconhecido",
        ano: doc.first_publish_year ?? null,
        capa: doc.cover_i ? `${URL_CAPA}/${doc.cover_i}-M.jpg` : null
    };
}

export function converterLista(dados) {
    return dados.docs.map(converterLivro);
}

export async function buscarLivros(termo) {
    const parametros = new URLSearchParams({
        q: termo,
        fields: "key,title,author_name,first_publish_year,cover_i",
        limit: 20
    });

    const dados = await requisitar(`${URL_BUSCA}?${parametros}`);
    return converterLista(dados);
}


export function converterDetalhe(doc) {
    return {
        ...converterLivro(doc),
        paginas: doc.number_of_pages_median ?? null,
        assuntos: doc.subject ?? []
    };
}

export async function buscarLivro(id) {
    const parametros = new URLSearchParams({
        q: `key:/works/${id}`,
        fields: "key,title,author_name,first_publish_year,cover_i,subject,number_of_pages_median"
    });
    const dados = await requisitar(`${URL_BUSCA}?${parametros}`);
    return dados.numFound === 0 || !dados.docs?.length ? null : converterDetalhe(dados.docs[0]);
}
