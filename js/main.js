/* ==========================================================
   Mesa Certa · reservas
   Evento: envio do formulário e cliques em "Cancelar"
   Lógica: validação dos campos e controle da lista de reservas
   Atualização: renderização da lista no DOM
   ========================================================== */

(function () {
  'use strict';

  const form = document.getElementById('form-reserva');
  const lista = document.getElementById('lista-reservas');
  const msgVazio = document.getElementById('msg-vazio');
  const contador = document.getElementById('contador');
  const status = document.getElementById('status');

  const campos = {
    nome: document.getElementById('nome'),
    email: document.getElementById('email'),
    data: document.getElementById('data'),
    horario: document.getElementById('horario'),
    pessoas: document.getElementById('pessoas')
  };

  const observacoes = document.getElementById('observacoes');

  // Lista de reservas mantida em memória durante a visita
  let reservas = [];

  // Retorna a data de hoje no formato AAAA-MM-DD (fuso local)
  function hojeISO() {
    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + mes + '-' + dia;
  }

  // Converte AAAA-MM-DD em DD/MM/AAAA
  function formatarData(iso) {
    const partes = iso.split('-');
    return partes[2] + '/' + partes[1] + '/' + partes[0];
  }

  // Gera um protocolo curto e legível
  function gerarProtocolo() {
    return 'MC' + Date.now().toString(36).toUpperCase().slice(-6);
  }

  // Lógica de validação: devolve um objeto com as mensagens de erro
  function validar(dados) {
    const erros = {};

    if (dados.nome.length < 3) {
      erros.nome = 'Informe seu nome completo (mínimo de 3 letras).';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) {
      erros.email = 'Digite um e-mail válido, como nome@exemplo.com.';
    }

    if (!dados.data) {
      erros.data = 'Escolha uma data para a visita.';
    } else if (dados.data < hojeISO()) {
      erros.data = 'A data não pode ser anterior a hoje.';
    }

    if (!dados.horario) {
      erros.horario = 'Escolha um horário.';
    }

    const numero = Number(dados.pessoas);
    if (dados.pessoas === '' || !Number.isInteger(numero) || numero < 1 || numero > 10) {
      erros.pessoas = 'Informe um número inteiro entre 1 e 10.';
    }

    return erros;
  }

  // Mostra ou limpa as mensagens de erro na própria página
  function mostrarErros(erros) {
    Object.keys(campos).forEach(function (nome) {
      const campo = campos[nome];
      const span = document.getElementById('erro-' + nome);
      const mensagem = erros[nome] || '';

      span.textContent = mensagem;
      campo.setAttribute('aria-invalid', mensagem ? 'true' : 'false');
    });
  }

  // Atualiza o DOM com a lista de reservas
  function renderizar() {
    lista.replaceChildren();

    reservas.forEach(function (r) {
      const li = document.createElement('li');
      li.className = 'reserva';

      const info = document.createElement('div');

      const titulo = document.createElement('strong');
      titulo.textContent = r.nome + ' · ' + r.pessoas + (r.pessoas === 1 ? ' pessoa' : ' pessoas');

      const detalhe = document.createElement('span');
      detalhe.textContent = formatarData(r.data) + ' às ' + r.horario + ' · Protocolo ' + r.protocolo;

      info.append(titulo, detalhe);

      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'btn btn-secondary btn-pequeno';
      botao.textContent = 'Cancelar';
      botao.dataset.protocolo = r.protocolo;

      li.append(info, botao);
      lista.append(li);
    });

    msgVazio.hidden = reservas.length > 0;
    contador.textContent = '(' + reservas.length + ')';
  }

  // Evento de envio: valida, cadastra e atualiza a página
  form.addEventListener('submit', function (evento) {
    evento.preventDefault();

    const dados = {
      nome: campos.nome.value.trim(),
      email: campos.email.value.trim(),
      data: campos.data.value,
      horario: campos.horario.value,
      pessoas: campos.pessoas.value.trim(),
      observacoes: observacoes.value.trim()
    };

    const erros = validar(dados);
    mostrarErros(erros);

    if (Object.keys(erros).length > 0) {
      status.textContent = 'Corrija os campos destacados para continuar.';
      status.style.color = '#b00020';
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }

    const reserva = {
      nome: dados.nome,
      email: dados.email,
      data: dados.data,
      horario: dados.horario,
      pessoas: Number(dados.pessoas),
      observacoes: dados.observacoes,
      protocolo: gerarProtocolo()
    };

    reservas.push(reserva);
    renderizar();

    form.reset();
    mostrarErros({});
    status.style.color = '';
    status.textContent = 'Reserva confirmada! Seu protocolo é ' + reserva.protocolo + '.';
  });

  // Evento de limpeza: remove mensagens de erro e de status
  form.addEventListener('reset', function () {
    mostrarErros({});
    status.textContent = '';
    status.style.color = '';
  });

  // Remove o erro de um campo assim que o visitante o corrige
  form.addEventListener('input', function (evento) {
    const campo = evento.target;
    const span = document.getElementById('erro-' + campo.name);
    if (span && span.textContent) {
      span.textContent = '';
      campo.setAttribute('aria-invalid', 'false');
    }
  });

  // Evento de cancelamento usando delegação de eventos na lista
  lista.addEventListener('click', function (evento) {
    const botao = evento.target.closest('button[data-protocolo]');
    if (!botao) {
      return;
    }

    const protocolo = botao.dataset.protocolo;
    reservas = reservas.filter(function (r) {
      return r.protocolo !== protocolo;
    });

    renderizar();
    status.style.color = '';
    status.textContent = 'Reserva ' + protocolo + ' cancelada.';
  });

  // Inicialização
  campos.data.min = hojeISO();
  renderizar();
})();
