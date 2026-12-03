// localStorage e não Preferences: o Preferences fica só com os favoritos, que é o uso que conta como recurso nativo
const PREFIXO_DO_APP = "kilivro:";
const PREFIXO = `${PREFIXO_DO_APP}busca:`;
const CHAVE_ULTIMA_ATUALIZACAO = `${PREFIXO_DO_APP}ultima-atualizacao`;

function chaveCompleta(chave) {
    return PREFIXO + chave.trim().toLowerCase();
}

function chavesDasBuscas() {
    return Object.keys(localStorage).filter(chave => chave.startsWith(PREFIXO));
}

// extras: o termo e o campo das buscas digitadas, para a lista de buscas recentes
export function guardarBusca(chave, livros, extras = {}) {
    const momento = Date.now();

    localStorage.setItem(chaveCompleta(chave), JSON.stringify({ ...extras, momento, livros }));
    localStorage.setItem(CHAVE_ULTIMA_ATUALIZACAO, String(momento));
}

export function lerBusca(chave) {
    const guardado = localStorage.getItem(chaveCompleta(chave));

    return guardado ? JSON.parse(guardado) : null;
}

export function ultimaAtualizacao() {
    const momento = localStorage.getItem(CHAVE_ULTIMA_ATUALIZACAO);

    return momento ? Number(momento) : null;
}

function lerTodas() {
    return chavesDasBuscas().map(chave => JSON.parse(localStorage.getItem(chave)));
}

// as estantes da Início também ficam guardadas, mas não têm termo e não entram nesta lista;
// o mesmo termo buscado em modos diferentes (tudo, autor) aparece uma vez só
export function listarBuscasRecentes(quantidade = 6) {
    const vistos = new Set();

    return lerTodas()
        .filter(busca => busca.termo)
        .sort((a, b) => b.momento - a.momento)
        .filter(busca => {
            const termo = busca.termo.toLowerCase();
            if (vistos.has(termo)) return false;
            vistos.add(termo);
            return true;
        })
        .slice(0, quantidade);
}

// sem internet, o Detalhe aproveita o livro que já veio em alguma lista guardada
export function procurarLivroGuardado(id) {
    for (const busca of lerTodas().sort((a, b) => b.momento - a.momento)) {
        const livro = busca.livros?.find(item => item.id === id);
        if (livro) return { livro, momento: busca.momento };
    }
    return null;
}

export function contarBuscasGuardadas() {
    return chavesDasBuscas().length;
}

export function apagarBuscas() {
    Object.keys(localStorage)
        .filter(chave => chave.startsWith(PREFIXO_DO_APP))
        .forEach(chave => localStorage.removeItem(chave));
}
