import "./estados.css";

function formatarHora(momento) {
    const data = new Date(momento);
    const horas = String(data.getHours()).padStart(2, "0");
    const minutos = String(data.getMinutes()).padStart(2, "0");

    return `${horas}h${minutos}`;
}

function BotaoTentarDeNovo() {
    return `<button class="botao-estado" type="button" data-acao="tentar-de-novo">Tentar de novo</button>`;
}

function Carregando(texto = "Carregando...") {
    return `
        <div class="estado" role="status">
            <span class="estado-giro" aria-hidden="true"></span>
            <p>${texto}</p>
        </div>
    `;
}

function Erro(texto = "Não foi possível carregar os dados.") {
    return `
        <div class="estado" role="alert">
            <p>${texto}</p>
            ${BotaoTentarDeNovo()}
        </div>
    `;
}

function Vazio(texto = "Nada encontrado.") {
    return `
        <div class="estado">
            <p>${texto}</p>
        </div>
    `;
}

// com momento: aviso que vai em cima dos dados guardados; sem momento: não há o que mostrar
function SemInternet(momento) {
    if (momento) {
        return `<p class="aviso-sem-internet" role="status">Sem internet · dados de ${formatarHora(momento)}</p>`;
    }

    return `
        <div class="estado" role="alert">
            <p>Você está sem internet e não há dados guardados para mostrar.</p>
            ${BotaoTentarDeNovo()}
        </div>
    `;
}

export { Carregando, Erro, Vazio, SemInternet, formatarHora };
