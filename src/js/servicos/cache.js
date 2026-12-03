// localStorage e não Preferences: o Preferences fica só com os favoritos, que é o uso que conta como recurso nativo
const PREFIXO = "kilivro:busca:";
const CHAVE_ULTIMA_ATUALIZACAO = "kilivro:ultima-atualizacao";

function chaveDaBusca(termo) {
    return PREFIXO + termo.trim().toLowerCase();
}

export function guardarBusca(termo, livros) {
    const momento = Date.now();

    localStorage.setItem(chaveDaBusca(termo), JSON.stringify({ momento, livros }));
    localStorage.setItem(CHAVE_ULTIMA_ATUALIZACAO, String(momento));
}

export function lerBusca(termo) {
    const guardado = localStorage.getItem(chaveDaBusca(termo));

    return guardado ? JSON.parse(guardado) : null;
}

export function ultimaAtualizacao() {
    const momento = localStorage.getItem(CHAVE_ULTIMA_ATUALIZACAO);

    return momento ? Number(momento) : null;
}
