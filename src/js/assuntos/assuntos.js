import { escapar } from "../utilitarios/escapar.js";

// o rótulo aparece para o usuário; o termo vai para a API, que só entende assunto em inglês
const ASSUNTOS = [
    { rotulo: "Fantasia", termo: "fantasy", icone: "wand-sparkles" },
    { rotulo: "Ficção científica", termo: "science fiction", icone: "rocket" },
    { rotulo: "Romance", termo: "romance", icone: "heart" },
    { rotulo: "Terror", termo: "horror", icone: "ghost" },
    { rotulo: "Mistério", termo: "mystery", icone: "key-round" },
    { rotulo: "Poesia", termo: "poetry", icone: "feather" },
    { rotulo: "Filosofia", termo: "philosophy", icone: "brain" },
    { rotulo: "Literatura brasileira", termo: "brazilian literature", icone: "landmark" }
];

function rotuloDoAssunto(termo) {
    return ASSUNTOS.find(assunto => assunto.termo === termo)?.rotulo ?? termo;
}

function linkDaBusca(termo, campo = "tudo") {
    return `#/resultados?${new URLSearchParams({ termo, campo })}`;
}

function ChipsAssuntos() {
    const chips = ASSUNTOS.map(assunto => `
        <a class="assunto" href="${linkDaBusca(assunto.termo, "assunto")}">
            <i data-lucide="${assunto.icone}"></i>
            ${assunto.rotulo}
        </a>
    `);

    return `<div class="assuntos">${chips.join("")}</div>`;
}

// as buscas recentes vêm do cache (servicos/cache.js) e viram atalhos para refazer a busca
function ChipsBuscasRecentes(buscas) {
    const chips = buscas.map(busca => {
        const rotulo = busca.campo === "assunto" ? rotuloDoAssunto(busca.termo) : busca.termo;
        return `
            <a class="assunto busca-recente" href="${linkDaBusca(busca.termo, busca.campo)}">
                <i data-lucide="history"></i>
                ${escapar(rotulo)}
            </a>
        `;
    });

    return `<div class="assuntos">${chips.join("")}</div>`;
}

export { ASSUNTOS, rotuloDoAssunto, linkDaBusca, ChipsAssuntos, ChipsBuscasRecentes };
