// Catálogo usado para renderizar as opções e atualizar o produto em destaque.
const produtos = [
    {
        id: "pao",
        nome: "Pão da casa",
        categoria: "paes",
        categoriaLabel: "Pão artesanal",
        preco: 1290,
        imagem: "images/prod1.jpg",
        descricao: "Preparado diariamente com ingredientes selecionados e muito carinho."
    },
    {
        id: "croissant",
        nome: "Croissant dourado",
        categoria: "paes",
        categoriaLabel: "Pão artesanal",
        preco: 850,
        imagem: "images/prod2.jpg",
        descricao: "Massa leve e amanteigada, assada na hora para ficar bem crocante."
    },
    {
        id: "bolo",
        nome: "Bolo caseiro",
        categoria: "doces",
        categoriaLabel: "Doce da casa",
        preco: 2490,
        imagem: "images/prod3.jpg",
        descricao: "Uma fatia macia e saborosa, perfeita para acompanhar o café."
    }
];

const moeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
});
const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const carrinho = new Map();
let produtoSelecionado = produtos[0];
let quantidade = 1;

const listaProdutos = document.getElementById("listaProdutos");
const campoBusca = document.getElementById("campoBusca");
const filtroCategoria = document.getElementById("filtroCategoria");
const imgProduto = document.getElementById("imgProdutoPrincipal");
const imagemAlternativa = imgProduto.dataset.altSrc;
const areaProduto = document.getElementById("areaProdutoExemplo");
const detalhesProduto = document.getElementById("detalhesProduto");
const quantidadeProduto = document.getElementById("quantidadeProduto");
const mensagemConfirmacao = document.getElementById("mensagemConfirmacao");

// Aplica os filtros atuais e recria os cartões de produto no catálogo.
function renderizarProdutos() {
    const busca = campoBusca.value.trim().toLocaleLowerCase("pt-BR");
    const categoria = filtroCategoria.value;
    const encontrados = produtos.filter(function(produto) {
        const correspondeBusca = produto.nome.toLocaleLowerCase("pt-BR").includes(busca);
        const correspondeCategoria = categoria === "todos" || produto.categoria === categoria;
        return correspondeBusca && correspondeCategoria;
    });

    listaProdutos.replaceChildren();

    if (encontrados.length === 0) {
        const aviso = document.createElement("p");
        aviso.className = "sem-resultados";
        aviso.textContent = "Nenhum produto encontrado. Tente outra busca.";
        listaProdutos.append(aviso);
        return;
    }

    encontrados.forEach(function(produto) {
        const botao = document.createElement("button");
        botao.className = "cartao-produto";
        botao.type = "button";
        botao.dataset.produtoId = produto.id;
        botao.setAttribute("aria-pressed", String(produto.id === produtoSelecionado.id));
        if (produto.id === produtoSelecionado.id) {
            botao.classList.add("ativo");
        }

        const imagem = document.createElement("img");
        imagem.src = produto.imagem;
        imagem.alt = "";

        const texto = document.createElement("span");
        const nome = document.createElement("strong");
        nome.textContent = produto.nome;
        const preco = document.createElement("small");
        preco.textContent = moeda.format(produto.preco / 100);
        texto.append(nome, preco);
        botao.append(imagem, texto);
        listaProdutos.append(botao);
    });
}

function selecionarProduto(produto) {
    produtoSelecionado = produto;
    document.getElementById("nomeProdutoPrincipal").textContent = produto.nome;
    document.getElementById("categoriaDestaque").textContent = produto.categoriaLabel;
    document.getElementById("descricaoProduto").textContent = produto.descricao;
    document.getElementById("precoProdutoPrincipal").textContent = moeda.format(produto.preco / 100);
    imgProduto.src = "images/produto_frente.jpg";
    imgProduto.alt = produto.nome;
    renderizarProdutos();
}

// Recalcula unidades, valores e conteúdo visível do carrinho.
function atualizarCarrinho() {
    let totalUnidades = 0;
    let totalCentavos = 0;
    const itensCarrinho = document.getElementById("itensCarrinho");
    itensCarrinho.replaceChildren();

    carrinho.forEach(function(quantidadeItem, produtoId) {
        const produto = produtos.find(function(item) {
            return item.id === produtoId;
        });
        if (!produto) {
            console.error("Produto do carrinho não encontrado:", produtoId);
            return;
        }

        totalUnidades += quantidadeItem;
        totalCentavos += produto.preco * quantidadeItem;
        const linha = document.createElement("li");
        linha.textContent = produto.nome + " × " + quantidadeItem + " — " +
            moeda.format((produto.preco * quantidadeItem) / 100);
        itensCarrinho.append(linha);
    });

    if (carrinho.size === 0) {
        const vazio = document.createElement("li");
        vazio.textContent = "Seu carrinho está vazio.";
        itensCarrinho.append(vazio);
    }

    document.getElementById("totalItens").textContent = String(totalUnidades);
    document.getElementById("resumoItens").textContent = String(totalUnidades);
    document.getElementById("textoItens").textContent = totalUnidades === 1 ? "item" : "itens";
    document.getElementById("subtotal").textContent = moeda.format(totalCentavos / 100);
}

function mostrarImagemGaleria(indice) {
    const produto = produtos[(indice + produtos.length) % produtos.length];
    selecionarProduto(produto);
    document.getElementById("posicaoGaleria").textContent =
        (produtos.indexOf(produto) + 1) + " de " + produtos.length;
}

function atualizarErroEmail() {
    const email = document.getElementById("email");
    const erro = document.getElementById("erroEmail");
    const valido = email.value.trim() === "" || formatoEmail.test(email.value.trim());
    erro.textContent = valido || email.value.trim() === "" ? "" : "Digite um email válido.";
    email.setAttribute("aria-invalid", String(!valido));
    return valido && email.value.trim() !== "";
}

function avaliarSenha(senha) {
    if (senha.length === 0) {
        return { rotulo: "", nivel: "" };
    }

    let pontos = 0;
    if (senha.length >= 8) pontos++;
    if (/[A-Z]/.test(senha)) pontos++;
    if (/[0-9]/.test(senha)) pontos++;
    if (/[^A-Za-z0-9]/.test(senha)) pontos++;

    if (pontos <= 1) return { rotulo: "Fraca — use 8 caracteres, números e símbolos.", nivel: "fraca" };
    if (pontos <= 2) return { rotulo: "Média — adicione mais variedade à senha.", nivel: "media" };
    return { rotulo: "Forte", nivel: "forte" };
}

// O evento load confirma que a loja terminou de carregar no navegador.
window.addEventListener("load", function() {
    console.log("Padaria Doce Sabor carregada.");
});

// O evento click seleciona os produtos e controla detalhes, quantidade e carrinho.
listaProdutos.addEventListener("click", function(event) {
    const botaoProduto = event.target.closest("[data-produto-id]");
    if (!botaoProduto || !listaProdutos.contains(botaoProduto)) return;

    const produto = produtos.find(function(item) {
        return item.id === botaoProduto.dataset.produtoId;
    });
    if (!produto) {
        console.error("Não foi possível selecionar o produto.");
        return;
    }
    selecionarProduto(produto);
});

document.getElementById("btnVerDetalhes").addEventListener("click", function() {
    const mostrar = detalhesProduto.hidden;
    detalhesProduto.hidden = !mostrar;
    this.setAttribute("aria-expanded", String(mostrar));
    this.textContent = mostrar ? "Ocultar detalhes" : "Ver detalhes";
});

document.getElementById("btnAumentar").addEventListener("click", function() {
    quantidade += 1;
    quantidadeProduto.value = String(quantidade);
    quantidadeProduto.textContent = String(quantidade);
});

document.getElementById("btnDiminuir").addEventListener("click", function() {
    if (quantidade <= 1) return;
    quantidade -= 1;
    quantidadeProduto.value = String(quantidade);
    quantidadeProduto.textContent = String(quantidade);
});

document.getElementById("btnAdicionar").addEventListener("click", function() {
    const quantidadeAtual = carrinho.get(produtoSelecionado.id) || 0;
    carrinho.set(produtoSelecionado.id, quantidadeAtual + quantidade);
    atualizarCarrinho();
    mensagemConfirmacao.textContent = quantidade + " × " + produtoSelecionado.nome +
        " adicionado" + (quantidade === 1 ? "" : "s") + " ao carrinho.";
    document.getElementById("mensagemCarrinho").textContent = "";
});

document.getElementById("btnLimparCarrinho").addEventListener("click", function() {
    if (carrinho.size === 0) {
        document.getElementById("mensagemCarrinho").textContent = "O carrinho já está vazio.";
        return;
    }
    if (window.confirm("Deseja realmente limpar o carrinho?")) {
        carrinho.clear();
        atualizarCarrinho();
        mensagemConfirmacao.textContent = "";
        document.getElementById("mensagemCarrinho").textContent = "Carrinho limpo.";
    }
});

// Os eventos mouseover e mouseout alternam a imagem e destacam a área do produto.
imgProduto.addEventListener("mouseover", function() {
    imgProduto.src = imagemAlternativa;
});

imgProduto.addEventListener("mouseout", function() {
    imgProduto.src = "images/produto_frente.jpg";
});

areaProduto.addEventListener("mouseover", function(event) {
    if (!areaProduto.contains(event.relatedTarget)) {
        areaProduto.classList.add("em-destaque");
    }
});

areaProduto.addEventListener("mouseout", function(event) {
    if (!areaProduto.contains(event.relatedTarget)) {
        areaProduto.classList.remove("em-destaque");
    }
});

// Os eventos input e change mantêm busca e filtro de categoria atualizados.
campoBusca.addEventListener("input", renderizarProdutos);
filtroCategoria.addEventListener("change", renderizarProdutos);

// O evento keyup permite limpar rapidamente a busca com Escape.
campoBusca.addEventListener("keyup", function(event) {
    if (event.key === "Escape" && campoBusca.value !== "") {
        campoBusca.value = "";
        renderizarProdutos();
    }
});

// O evento keydown implementa Ctrl+Enter e navegação da galeria pelas setas.
document.addEventListener("keydown", function(event) {
    if (event.ctrlKey && event.key === "Enter") {
        event.preventDefault();
        document.getElementById("btnAdicionar").click();
    }
});

areaProduto.addEventListener("keydown", function(event) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        const atual = produtos.indexOf(produtoSelecionado);
        const direcao = event.key === "ArrowRight" ? 1 : -1;
        mostrarImagemGaleria(atual + direcao);
    }
});

document.getElementById("btnAnterior").addEventListener("click", function() {
    mostrarImagemGaleria(produtos.indexOf(produtoSelecionado) - 1);
});

document.getElementById("btnProximo").addEventListener("click", function() {
    mostrarImagemGaleria(produtos.indexOf(produtoSelecionado) + 1);
});

// O evento input atualiza em tempo real a validação do email e a força da senha.
document.getElementById("email").addEventListener("input", function() {
    atualizarErroEmail();
});

document.getElementById("senha").addEventListener("input", function() {
    const resultado = avaliarSenha(this.value);
    const indicador = document.getElementById("forcaSenha");
    indicador.textContent = resultado.rotulo;
    indicador.dataset.forca = resultado.nivel;
});

// O evento submit impede o cadastro quando o email ou a senha forem inválidos.
document.getElementById("formCadastro").addEventListener("submit", function(event) {
    event.preventDefault();
    const emailValido = atualizarErroEmail();
    const senha = document.getElementById("senha").value;
    const cadastroValido = emailValido && senha.length >= 8;
    document.getElementById("resultadoCadastro").textContent = cadastroValido
        ? "Cadastro validado com sucesso!"
        : "Confira o email e informe uma senha com pelo menos 8 caracteres.";

    if (!emailValido) document.getElementById("email").focus();
    else if (senha.length < 8) document.getElementById("senha").focus();
});

// O evento input mantém o contador de caracteres sincronizado com a mensagem.
document.getElementById("campoMensagem").addEventListener("input", function() {
    document.getElementById("contadorCaracteres").textContent =
        String(this.maxLength - this.value.length);
});

// O evento submit valida e confirma o envio da mensagem de contato.
document.getElementById("formMensagem").addEventListener("submit", function(event) {
    event.preventDefault();
    const campoMensagem = document.getElementById("campoMensagem");
    const resultado = document.getElementById("resultadoMensagem");

    if (campoMensagem.value.trim() === "") {
        resultado.textContent = "Digite uma mensagem antes de enviar.";
        campoMensagem.focus();
        return;
    }

    resultado.textContent = "Mensagem enviada com sucesso!";
    campoMensagem.value = "";
    document.getElementById("contadorCaracteres").textContent = String(campoMensagem.maxLength);
});

// O evento submit valida os dados do checkout e só conclui um pedido com itens.
document.getElementById("formCheckout").addEventListener("submit", function(event) {
    event.preventDefault();
    const nome = document.getElementById("nomeCliente").value.trim();
    const email = document.getElementById("emailCheckout").value.trim();
    const pagamento = document.getElementById("formaPagamento").value;
    const resultado = document.getElementById("resultadoCheckout");

    if (nome.length < 2 || !formatoEmail.test(email) || pagamento === "") {
        resultado.textContent = "Preencha seu nome, um email válido e a forma de pagamento.";
        return;
    }
    if (carrinho.size === 0) {
        resultado.textContent = "Adicione pelo menos um produto antes de finalizar o pedido.";
        return;
    }

    resultado.textContent = "Pedido registrado para " + nome + "! Total: " +
        document.getElementById("subtotal").textContent + ".";
    carrinho.clear();
    atualizarCarrinho();
    mensagemConfirmacao.textContent = "";
});

renderizarProdutos();
atualizarCarrinho();
