class Produto {

    #preco;
    #quantidade;

    constructor(nome, preco, quantidade) {

        this.nome = nome.trim();
        this.#preco = parseFloat(preco);
        this.#quantidade = parseInt(quantidade);

        if (this.nome === "") {
            throw new Error("O nome do produto não pode estar em branco!");
        }

        if (!Number.isFinite(this.#preco) || this.#preco <= 0) {
            throw new Error("O preço deve ser maior que zero!");
        }

        if (!Number.isInteger(this.#quantidade) || this.#quantidade <= 0) {
            throw new Error("A quantidade deve ser maior que zero!");
        }
    }

    get preco() {
        return this.#preco;
    }

    get quantidade() {
        return this.#quantidade;
    }

    calcularSubtotal() {
        return this.#preco * this.#quantidade;
    }
}


// LISTA DE PRODUTOS

const listaDeProdutos = [];

const formProduto = document.getElementById("produto-form");

let indiceEdicao = null;
let acaoPendente = null;


// MENSAGENS INLINE

function mostrarErro(mensagem) {

    const erro = document.getElementById("mensagem-erro");

    erro.textContent = mensagem;
    erro.style.display = "block";

    document.getElementById("mensagem-sucesso").style.display = "none";
}

function mostrarSucesso(mensagem) {

    const sucesso = document.getElementById("mensagem-sucesso");

    sucesso.textContent = mensagem;
    sucesso.style.display = "block";

    document.getElementById("mensagem-erro").style.display = "none";

    setTimeout(() => {
        sucesso.style.display = "none";
    }, 3000);
}

function limparMensagens() {

    document.getElementById("mensagem-erro").style.display = "none";
    document.getElementById("mensagem-sucesso").style.display = "none";
}


// CADASTRAR E EDITAR PRODUTOS

formProduto.addEventListener("submit", function(event) {

    event.preventDefault();

    limparMensagens();

    const nomeInput = document.getElementById("nome").value;
    const precoInput = document.getElementById("preco").value;
    const quantidadeInput = document.getElementById("quantidade").value;

    try {

        const novoProduto = new Produto(
            nomeInput,
            precoInput,
            quantidadeInput
        );

        if (indiceEdicao !== null) {

            listaDeProdutos[indiceEdicao] = novoProduto;

            mostrarSucesso("Produto atualizado com sucesso!");

            indiceEdicao = null;

            document.getElementById("btn-adicionar").textContent =
                "Adicionar Produto";

            document.getElementById("btn-cancelar").hidden = true;

        } else {

            listaDeProdutos.push(novoProduto);

            mostrarSucesso("Produto cadastrado com sucesso!");
        }

        renderizarTabela();

        formProduto.reset();

    } catch (erro) {

        mostrarErro(erro.message);

    }

});


// RENDERIZAR TABELA

function renderizarTabela() {

    const tabelaBody = document.querySelector("#tabela-produtos tbody");

    tabelaBody.innerHTML = "";

    const pesquisa = document.getElementById("pesquisa").value.toLowerCase();

    listaDeProdutos.forEach((produto, index) => {

        if (produto.nome.toLowerCase().includes(pesquisa)) {

            const linha = document.createElement("tr");

            const valores = [
                produto.nome,
                `R$ ${produto.preco.toFixed(2).replace(".", ",")}`,
                produto.quantidade,
                `R$ ${produto.calcularSubtotal().toFixed(2).replace(".", ",")}`
            ];

            valores.forEach(valor => {

                const coluna = document.createElement("td");

                coluna.textContent = valor;

                linha.appendChild(coluna);
            });

            const colunaAcoes = document.createElement("td");

            // BOTÃO EDITAR

            const botaoEditar = document.createElement("button");

            botaoEditar.textContent = "Editar";
            botaoEditar.className = "btn-editar";

            botaoEditar.addEventListener("click", function() {

                editarProduto(index);

            });

            // BOTÃO REMOVER

            const botaoRemover = document.createElement("button");

            botaoRemover.textContent = "Remover";
            botaoRemover.className = "btn-remover";

            botaoRemover.addEventListener("click", function() {

                abrirModal(
                    `Deseja realmente remover o produto ${produto.nome}?`,
                    function() {
                        removerProduto(index);
                    }
                );

            });

            colunaAcoes.appendChild(botaoEditar);
            colunaAcoes.appendChild(botaoRemover);

            linha.appendChild(colunaAcoes);

            tabelaBody.appendChild(linha);
        }

    });

    atualizarTotalEstoque();
}


// ATUALIZAR TOTAL DO ESTOQUE

function atualizarTotalEstoque() {

    const total = listaDeProdutos.reduce((soma, produto) => {

        return soma + produto.calcularSubtotal();

    }, 0);

    document.getElementById("total-estoque").textContent =
        `Total em Estoque: R$ ${total.toFixed(2).replace(".", ",")}`;
}


// EDITAR PRODUTO

function editarProduto(index) {

    const produto = listaDeProdutos[index];

    document.getElementById("nome").value = produto.nome;
    document.getElementById("preco").value = produto.preco;
    document.getElementById("quantidade").value = produto.quantidade;

    indiceEdicao = index;

    document.getElementById("btn-adicionar").textContent =
        "Salvar Alterações";

    document.getElementById("btn-cancelar").hidden = false;

    limparMensagens();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// CANCELAR EDIÇÃO

document.getElementById("btn-cancelar").addEventListener("click", function() {

    formProduto.reset();

    indiceEdicao = null;

    document.getElementById("btn-adicionar").textContent =
        "Adicionar Produto";

    document.getElementById("btn-cancelar").hidden = true;

    limparMensagens();
});


// REMOVER PRODUTO

function removerProduto(index) {

    listaDeProdutos.splice(index, 1);

    renderizarTabela();

    mostrarSucesso("Produto removido com sucesso!");
}


// MODAL DE CONFIRMAÇÃO

function abrirModal(mensagem, callback) {

    document.getElementById("texto-confirmacao").textContent = mensagem;

    acaoPendente = callback;

    document.getElementById("modal-confirmacao").classList.add("ativo");
}

function fecharModal() {

    document.getElementById("modal-confirmacao").classList.remove("ativo");

    acaoPendente = null;
}


// BOTÃO CONFIRMAR

document.getElementById("btn-confirmar").addEventListener("click", function() {

    if (acaoPendente) {

        const executar = acaoPendente;

        fecharModal();

        executar();
    }

});


// BOTÃO CANCELAR MODAL

document.getElementById("btn-fechar").addEventListener("click", function() {

    fecharModal();

});


// LIMPAR TODOS OS PRODUTOS

const botaoLimpar = document.getElementById("limpar-tabela");

botaoLimpar.addEventListener("click", function() {

    if (listaDeProdutos.length === 0) {

        mostrarErro("Não existem produtos para remover!");

        return;
    }

    abrirModal(
        "Tem certeza de que deseja apagar todos os produtos do estoque?",
        function() {

            listaDeProdutos.length = 0;

            indiceEdicao = null;

            formProduto.reset();

            document.getElementById("btn-adicionar").textContent =
                "Adicionar Produto";

            document.getElementById("btn-cancelar").hidden = true;

            renderizarTabela();

            mostrarSucesso("Todos os produtos foram removidos!");
        }
    );

});


// MODAL CONCEITO BOOTSTRAP

document.getElementById("btn-bootstrap").addEventListener("click", function() {

    document.getElementById("modal-bootstrap").classList.add("ativo");

});

document.getElementById("btn-fechar-bootstrap").addEventListener("click", function() {

    document.getElementById("modal-bootstrap").classList.remove("ativo");

});


// FECHAR MODAIS CLICANDO FORA

document.querySelectorAll(".modal").forEach(modal => {

    modal.addEventListener("click", function(event) {

        if (event.target === modal) {

            if (modal.id === "modal-confirmacao") {
                fecharModal();
            } else {
                modal.classList.remove("ativo");
            }
        }

    });

});


// PESQUISAR PRODUTOS

document.getElementById("pesquisa").addEventListener("input", function() {

    renderizarTabela();

});


// INICIALIZAÇÃO

renderizarTabela();