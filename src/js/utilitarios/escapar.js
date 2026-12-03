// texto que vem da API ou do usuário vai para innerHTML: sem isso, um título com "<" ou aspas quebra a tela
export function escapar(texto) {
    const elemento = document.createElement("span");
    elemento.textContent = String(texto ?? "");
    return elemento.innerHTML.replaceAll('"', "&quot;");
}
