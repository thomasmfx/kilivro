import { Preferences } from "@capacitor/preferences";

const CHAVE = "favoritos";

export const ESTADOS_DE_LEITURA = [
    { valor: "quero-ler", rotulo: "Quero ler", icone: "bookmark" },
    { valor: "lendo", rotulo: "Lendo", icone: "book-open" },
    { valor: "lido", rotulo: "Lido", icone: "bookmark-check" }
];

// favoritos salvos antes dos estados de leitura não têm estado nem data: entram como "quero ler"
export async function listarFavoritos() {
    const { value } = await Preferences.get({ key: CHAVE });
    const livros = value ? JSON.parse(value) : [];
    return livros.map(livro => ({ estado: "quero-ler", salvoEm: 0, ...livro }));
}

export async function salvarFavorito(livro, estado = "quero-ler") {
    const livros = await listarFavoritos();
    const { id, titulo, autores, ano, capa, nota = null } = livro;
    const atualizado = [
        ...livros.filter(item => item.id !== id),
        { id, titulo, autores, ano, capa, nota, estado, salvoEm: Date.now() }
    ];
    await Preferences.set({ key: CHAVE, value: JSON.stringify(atualizado) });
}

export async function removerFavorito(id) {
    const livros = await listarFavoritos();
    await Preferences.set({ key: CHAVE, value: JSON.stringify(livros.filter(item => item.id !== id)) });
}
