import { Preferences } from "@capacitor/preferences";

const CHAVE = "favoritos";

export async function listarFavoritos() {
    const { value } = await Preferences.get({ key: CHAVE });
    return value ? JSON.parse(value) : [];
}

export async function salvarFavorito(livro) {
    const livros = await listarFavoritos();
    const { id, titulo, autores, ano, capa } = livro;
    const atualizado = [...livros.filter(item => item.id !== id), { id, titulo, autores, ano, capa }];
    await Preferences.set({ key: CHAVE, value: JSON.stringify(atualizado) });
}

export async function removerFavorito(id) {
    const livros = await listarFavoritos();
    await Preferences.set({ key: CHAVE, value: JSON.stringify(livros.filter(item => item.id !== id)) });
}
