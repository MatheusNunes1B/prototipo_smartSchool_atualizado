// ==============================
//   SMART SCHOOL — app.js
// ==============================

/**
 * Navegação entre telas
 */
function goTo(screenId) {
  closeMiniPerfil();

  // Ao sair de mensagens, garantir que lista de conversas fique visível para próxima entrada
  if (screenId !== 'screen-mensagens') {
    const listView   = document.getElementById('chat-list-view');
    const singleView = document.getElementById('chat-single-view');
    if (listView)   listView.style.display   = 'flex';
    if (singleView) singleView.style.display = 'none';
  }

  document.querySelectorAll('.screen').forEach(screen => {
    screen.style.display = 'none';
    screen.classList.remove('active');
  });

  const target = document.getElementById(screenId);
  if (target) {
    setTimeout(() => {
      target.style.display = 'flex';
      target.classList.add('active');

      const scrollContent = target.querySelector('.scroll-content');
      if (scrollContent) scrollContent.scrollTop = 0;

      // Anima barras de progresso ao entrar no perfil
      if (screenId === 'screen-perfil') {
        animateBarras();
      }
    }, 20);
  }
}

/**
 * Alterna entre abas Pendentes e Concluídas
 */
function switchTab(tab) {
  document.getElementById('tab-pendentes').classList.toggle('active', tab === 'pendentes');
  document.getElementById('tab-concluidas').classList.toggle('active', tab === 'concluidas');
  document.getElementById('lista-pendentes').classList.toggle('hidden', tab !== 'pendentes');
  document.getElementById('lista-concluidas').classList.toggle('hidden', tab !== 'concluidas');
}

/**
 * Mini popup de perfil
 */
function toggleMiniPerfil(e) {
  e.stopPropagation();
  const popup = document.getElementById('mini-perfil');
  popup.classList.toggle('hidden');
}

function closeMiniPerfil() {
  const popup = document.getElementById('mini-perfil');
  if (popup) popup.classList.add('hidden');
}

// Fecha o mini popup ao clicar fora
document.addEventListener('click', function () {
  closeMiniPerfil();
});

/**
 * Modal de Manutenção
 */
function openManut() {
  document.getElementById('manut-overlay').classList.remove('hidden');
}

function closeManut() {
  document.getElementById('manut-overlay').classList.add('hidden');
}

/**
 * Anima as barras de progresso na tela de perfil
 */
function animateBarras() {
  const barras = document.querySelectorAll('#screen-perfil .barra-fill');
  barras.forEach(barra => {
    const largura = barra.style.width;
    barra.style.width = '0%';
    setTimeout(() => { barra.style.width = largura; }, 80);
  });
}

/**
 * Toggle senha (olho)
 */
document.querySelector('.toggle-password')?.addEventListener('click', function () {
  const input = document.getElementById('login-senha');
  const isPass = input.type === 'password';
  input.type = isPass ? 'text' : 'password';
  this.classList.toggle('fa-eye', !isPass);
  this.classList.toggle('fa-eye-slash', isPass);
});

/**
 * Botão Entrar
 */
document.getElementById('btn-entrar')?.addEventListener('click', function (e) {
  e.stopPropagation();

  const email = document.getElementById('login-email').value.trim();
  const senha = document.getElementById('login-senha').value.trim();

  if (!email || !senha) {
    const card = document.querySelector('.login-card');
    if (card) {
      card.style.animation = 'none';
      void card.offsetHeight;
      card.style.animation = 'shake 0.4s ease';
    }
    return;
  }

  goTo('screen-painel');
});

/**
 * Botão Enviar Tarefa
 */
document.querySelector('.btn-enviar')?.addEventListener('click', function () {
  if (this.disabled) return;

  const original = this.textContent;
  this.textContent = '✓ Enviado!';
  this.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
  this.style.boxShadow = '0 6px 20px rgba(34,197,94,0.4)';
  this.disabled = true;

  setTimeout(() => {
    this.textContent = original;
    this.style.background = '';
    this.style.boxShadow = '';
    this.disabled = false;
  }, 2500);
});

/**
 * Animação de entrada dos cards
 */
function animateIn(screenEl) {
  if (!screenEl) return;

  const items = screenEl.querySelectorAll(
    '.task-card, .task-item, .material-item, .date-card, .detail-card, .subject-badge, .perfil-info-card, .perfil-section-card, .btn-sair, .evento-item, .chat-item'
  );

  items.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(18px)';
    el.style.transition = `opacity 0.32s ease ${i * 0.06}s, transform 0.32s ease ${i * 0.06}s`;
    requestAnimationFrame(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    });
  });
}

// Observer para animações de entrada
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    if (mutation.target.classList.contains('active')) {
      animateIn(mutation.target);
    }
  });
});

document.querySelectorAll('.screen').forEach(s => {
  observer.observe(s, { attributes: true, attributeFilter: ['class'] });
});

/**
 * Inicialização
 */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.screen').forEach(s => {
    s.style.display = 'none';
    s.classList.remove('active');
  });

  const loginScreen = document.getElementById('screen-login');
  if (loginScreen) {
    loginScreen.style.display = 'flex';
    loginScreen.classList.add('active');
    animateIn(loginScreen);
  }
});


// ==============================
//   MENSAGENS — CHAT
// ==============================

/**
 * Dados de conversa por contato
 * Cada array contém objetos { text, sent }
 */
const chatHistories = {
  'Prof. Ricardo': [
    { text: 'Carlos, boa tarde!', sent: false, time: '20:10' },
    { text: 'Boa tarde, professor!', sent: true, time: '20:12' },
    { text: 'Você fez os exercícios do capítulo 4?', sent: false, time: '20:15' },
    { text: 'Sim, fiz todos! Tive dificuldade na questão 3.', sent: true, time: '20:20' },
    { text: 'Lembre da fórmula de bháskara! Revise antes da prova.', sent: false, time: '20:30' },
  ],
  'Ana Clara': [
    { text: 'Oi Carlos! Tudo bem?', sent: false, time: '17:50' },
    { text: 'Tudo sim! E você?', sent: true, time: '18:00' },
    { text: 'Você fez o resumo de história?', sent: false, time: '18:15' },
  ],
  'Profa. Fernanda': [
    { text: 'Alunos, não se esqueçam da redação.', sent: false, time: 'Ontem' },
    { text: 'Certo, professora!', sent: true, time: 'Ontem' },
    { text: 'A redação deve ter no mínimo 30 linhas.', sent: false, time: 'Ontem' },
  ],
  'Lucas Martins': [
    { text: 'E aí, como foi a prova de biologia?', sent: false, time: 'Ontem' },
    { text: 'Foi boa! Achei tranquila.', sent: true, time: 'Ontem' },
    { text: 'Bora estudar junto amanhã?', sent: false, time: 'Ontem' },
    { text: 'Pode ser! 14h na biblioteca?', sent: true, time: 'Ontem' },
  ],
  'Coordenação': [
    { text: 'Comunicado: Reunião amanhã às 7h30.', sent: false, time: 'Seg' },
    { text: 'Ok, estarei presente!', sent: true, time: 'Seg' },
  ],
};

/**
 * Abre a conversa individual dentro da tela de mensagens
 */
function openChat(name, lastMsg, time, type) {
  const listView   = document.getElementById('chat-list-view');
  const singleView = document.getElementById('chat-single-view');
  const nameEl     = document.getElementById('chat-contact-name');
  const msgList    = document.getElementById('msg-list');

  // Atualiza o nome no cabeçalho
  nameEl.textContent = name;

  // Limpa e preenche as mensagens
  msgList.innerHTML = '';

  const history = chatHistories[name] || [
    { text: lastMsg, sent: false, time: time }
  ];

  history.forEach(msg => {
    appendBubble(msg.text, msg.sent, msg.time);
  });

  // Alterna sub-views
  listView.style.display   = 'none';
  singleView.style.display = 'flex';

  // Scroll para o final
  setTimeout(() => { msgList.scrollTop = msgList.scrollHeight; }, 50);
}

/**
 * Volta para a lista de conversas
 */
function backToList() {
  const listView   = document.getElementById('chat-list-view');
  const singleView = document.getElementById('chat-single-view');

  singleView.style.display = 'none';
  listView.style.display   = 'flex';
}

/**
 * Cria e insere um balão de mensagem no DOM
 */
function appendBubble(text, isSent, time) {
  const msgList = document.getElementById('msg-list');

  const row = document.createElement('div');
  row.className = `msg-row ${isSent ? 'sent' : 'received'}`;

  const timeStr = time || new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  if (isSent) {
    row.innerHTML = `
      <span class="msg-time">${timeStr}</span>
      <div class="msg-bubble sent">${text}</div>
    `;
  } else {
    row.innerHTML = `
      <div class="msg-bubble received">${text}</div>
      <span class="msg-time">${timeStr}</span>
    `;
  }

  msgList.appendChild(row);
}

/**
 * Envia uma mensagem (simulado — sem backend)
 */
function sendMsg() {
  const input   = document.getElementById('msg-input');
  const msgList = document.getElementById('msg-list');
  const text    = input.value.trim();

  if (!text) return;

  appendBubble(text, true);

  input.value = '';
  input.focus();

  // Scroll para o final
  msgList.scrollTop = msgList.scrollHeight;

  // Resposta automática simulada após 1.2s
  setTimeout(() => {
    const respostas = [
      'Entendido! 👍',
      'Ok, vou verificar isso.',
      'Certo! Qualquer dúvida é só chamar.',
      'Ótimo! Até mais.',
      'Obrigado pela mensagem! 😊',
    ];
    const resposta = respostas[Math.floor(Math.random() * respostas.length)];
    appendBubble(resposta, false);
    msgList.scrollTop = msgList.scrollHeight;
  }, 1200);
}

/**
 * Envia mensagem ao pressionar Enter
 */
document.getElementById('msg-input')?.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') {
    e.preventDefault();
    sendMsg();
  }
});