import { escapar } from "../utilitarios/escapar.js";

const LIMITE_RECOLHIDO = 360;

// sinopses e biografias longas começam recolhidas em seis linhas (classe texto-recolhido, em ui.css)
function TextoLongo(texto) {
    const longo = texto.length > LIMITE_RECOLHIDO;

    return `
        <p class="texto-longo${longo ? " texto-recolhido" : ""}">${escapar(texto)}</p>
        ${longo ? `<button class="botao-texto" type="button" data-acao="ler-mais">Ler mais</button>` : ""}
    `;
}

function ligarLerMais(lugar) {
    const botao = lugar.querySelector('[data-acao="ler-mais"]');

    botao?.addEventListener("click", () => {
        const recolhido = lugar.querySelector(".texto-longo").classList.toggle("texto-recolhido");
        botao.textContent = recolhido ? "Ler mais" : "Ler menos";
    });
}

export { TextoLongo, ligarLerMais };
