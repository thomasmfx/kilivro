import { createIcons, icons } from "lucide";
import { buscarLivro } from "../../servicos/api.js";
import { listarFavoritos, salvarFavorito, removerFavorito } from "../../servicos/favoritos.js";
import { Carregando, Erro, Vazio, SemInternet } from "../../componentes/estados.js";
import "./detalhe.css";

function escapar(valor) {
    const elemento = document.createElement("span");
    elemento.textContent = String(valor);
    return elemento.innerHTML.replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function Detalhe(app, parametros) {
    const id = parametros.id;
    app.innerHTML = `<header class="cabecalho"><h1 class="titulo-tela">Detalhe do livro</h1></header><section class="conteudo detalhe" aria-live="polite"></section>`;
    const conteudo = app.querySelector(".detalhe");
    const aindaEstaNaTela = () => conteudo.isConnected && window.location.hash.split("?")[0] === `#/detalhe/${id}`;

    async function carregar() {
        conteudo.innerHTML = Carregando("Carregando livro...");
        try {
            const livro = await buscarLivro(id);
            if (!aindaEstaNaTela()) return;
            if (!livro) {
                conteudo.innerHTML = Vazio("Livro n?o encontrado.");
                return;
            }
            let favorito = false;
            let erroFavoritos = false;
            try {
                favorito = (await listarFavoritos()).some(item => item.id === livro.id);
            } catch {
                erroFavoritos = true;
            }
            if (!aindaEstaNaTela()) return;
            const capa = livro.capa
                ? `<img class="detalhe-capa" src="${escapar(livro.capa)}" alt="Capa de ${escapar(livro.titulo)}">`
                : `<div class="detalhe-capa detalhe-sem-capa">Sem capa</div>`;
            const assuntos = livro.assuntos.length ? livro.assuntos.map(escapar).join(", ") : "N?o informados";
            conteudo.innerHTML = `
                ${capa}
                <h2>${escapar(livro.titulo)}</h2>
                <p><strong>Autores:</strong> ${escapar(livro.autores)}</p>
                <p><strong>Ano:</strong> ${escapar(livro.ano ?? "N?o informado")}</p>
                <p><strong>P?ginas:</strong> ${escapar(livro.paginas ?? "N?o informadas")}</p>
                <p><strong>Assuntos:</strong> ${assuntos}</p>
                <button class="botao-favorito" type="button"></button>
                <p class="mensagem-favoritos" role="status"></p>
            `;
            const botao = conteudo.querySelector(".botao-favorito");
            const mensagem = conteudo.querySelector(".mensagem-favoritos");
            function atualizarBotao() {
                botao.textContent = favorito ? "Remover dos favoritos" : "Adicionar aos favoritos";
                botao.setAttribute("aria-pressed", String(favorito));
            }
            atualizarBotao();
            if (erroFavoritos) {
                mensagem.textContent = "N?o foi poss?vel acessar os favoritos. Recarregue a tela para tentar novamente.";
                botao.disabled = true;
            }
            botao.addEventListener("click", async () => {
                botao.disabled = true;
                try {
                    if (favorito) await removerFavorito(livro.id);
                    else await salvarFavorito(livro);
                    favorito = !favorito;
                    atualizarBotao();
                    mensagem.textContent = favorito ? "Livro salvo nos favoritos." : "Livro removido dos favoritos.";
                } catch {
                    mensagem.textContent = "N?o foi poss?vel alterar os favoritos. Tente novamente.";
                } finally {
                    botao.disabled = false;
                }
            });
            createIcons({ icons });
        } catch (erro) {
            if (!aindaEstaNaTela()) return;
            conteudo.innerHTML = erro.tipo === "sem-internet" ? SemInternet(null) : Erro(escapar(erro.message || "N?o foi poss?vel carregar o livro."));
            conteudo.querySelector('[data-acao="tentar-de-novo"]')?.addEventListener("click", carregar);
        }
    }
    carregar();
}

export default { url: "#/detalhe", label: "", icon: "book-open", pagina: Detalhe };
