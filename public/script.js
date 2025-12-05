// ----------------- Chatbot -----------------
const botaoChat = document.getElementById("btnAbrirChatbot");
const dfMessenger = document.querySelector("df-messenger");


botaoChat.addEventListener("click", () => {
    dfMessenger.classList.toggle("aberto");
    dfMessenger.setAttribute("opened", dfMessenger.classList.contains("aberto"));
});
// ----------------- Variáveis globais -----------------
let stream = null;
let modelosCarregados = false;

// Elementos DOM
document.addEventListener("DOMContentLoaded", () => {
const abrirIA = document.getElementById('abrirIA');
const cameraModal = document.getElementById('cameraModal');
const fecharModal = document.getElementById('fecharModal');
const video = document.getElementById('video');
const tirarFoto = document.getElementById('tirarFoto');
const fotoCanvas = document.getElementById('fotoCanvas');
const modalStatus = document.getElementById('modalStatus');

// ----------------- Carregar modelos -----------------
async function carregarModelos() {
  if (modelosCarregados) return;
  modalStatus.innerText = 'Carregando modelos...';
  try {
    await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
    await faceapi.nets.faceExpressionNet.loadFromUri('/models');
    modelosCarregados = true;
    modalStatus.innerText = 'Modelos carregados.';
  } catch (err) {
    console.error('Erro carregando modelos:', err);
    modalStatus.innerText = 'Erro ao carregar modelos. Veja console.';
  }
}


// ----------------- Abrir modal e ativar câmera -----------------
  abrirIA.addEventListener('click', async () => {
    cameraModal.classList.add('open');
    cameraModal.setAttribute('aria-hidden', 'false');
    modalStatus.innerText = 'Carregando...';
    await carregarModelos();

    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640 } });
      video.srcObject = stream;
      await video.play();
      modalStatus.innerText = 'Câmera ativa. Posicione seu rosto e clique em 📸';
    } catch (err) {
      console.error('Erro ao acessar a câmera:', err);
      modalStatus.innerText = 'Não foi possível acessar a câmera.';
    }
  });

  // ----------------- Fechar modal e parar câmera -----------------
  fecharModal.addEventListener('click', () => {
    pararCamera();
    cameraModal.classList.remove('open');
    cameraModal.setAttribute('aria-hidden', 'true');
    modalStatus.innerText = 'Aguardando...';
  });



// ----------------- Parar câmera -----------------
function pararCamera() {
  if (stream) {
    stream.getTracks().forEach(t => t.stop());
    stream = null;
  }
  video.srcObject = null;
}

// ----------------- Tirar foto, enviar para backend e detectar emoção -----------------
tirarFoto.addEventListener('click', async () => {
  if (!video || video.readyState < 2) {
    modalStatus.innerText = 'Vídeo não pronto. Tente novamente.';
    return;
  }

  // Desenha no canvas
  fotoCanvas.width = video.videoWidth || 640;
  fotoCanvas.height = video.videoHeight || 480;
  const ctx = fotoCanvas.getContext('2d');
  ctx.drawImage(video, 0, 0, fotoCanvas.width, fotoCanvas.height);

  modalStatus.innerText = 'Enviando foto para processamento...';

  // Para a câmera e fecha modal
  pararCamera();
  cameraModal.style.display = 'none';
  cameraModal.setAttribute('aria-hidden', 'true');

  // Converte canvas em blob para envio
  fotoCanvas.toBlob(async (blob) => {
    if (!blob) {
      modalStatus.innerText = 'Erro ao capturar a foto.';
      return;
    }

    const formData = new FormData();
    formData.append('foto', blob, 'foto.png');

    try {
      const response = await fetch(`${window.location.origin}/processar-foto`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.facesEncontradas === 0) {
        modalStatus.innerText = 'Nenhuma face detectada na foto.';
        return;
      }

      // Salva imagem no sessionStorage para página de resultado
      const dataUrl = fotoCanvas.toDataURL('image/png');
      sessionStorage.setItem('ultimaFoto', dataUrl);

      // Redireciona para a página resultado com emoção e confiança
      const emocao = data.emocao || 'neutral';
      const confianca = data.confianca || 0;
      window.location.href = `resultado.html?emocao=${encodeURIComponent(emocao)}&conf=${encodeURIComponent(confianca)}`;

    } catch (err) {
      modalStatus.innerText = 'Erro ao enviar foto para o servidor.';
      console.error('Erro fetch:', err);
    }
  }, 'image/png');
});
});

    const themeToggle = document.getElementById('themeToggle');
    const anoAtual = document.getElementById('anoAtual');
    const body = document.documentElement || document.body;

    // Inserir ano atual no rodapé
    anoAtual.textContent = new Date().getFullYear();

    // ============================================
    // Modo Claro / Escuro
    // ============================================
    function toggleTheme(){
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if(isDark){
        document.documentElement.removeAttribute('data-theme');
        themeToggle.textContent = 'Modo Escuro';
        themeToggle.setAttribute('aria-pressed','false');
      } else {
        document.documentElement.setAttribute('data-theme','dark');
        themeToggle.textContent = 'Modo Claro';
        themeToggle.setAttribute('aria-pressed','true');
      }
    }
    themeToggle.addEventListener('click', toggleTheme);

    // Acessibilidade: foco por teclado para elementos importantes
    // (melhora navegação sem mouse)
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape'){
        // fechar chatbot se aberto
        if(chatPanel.classList.contains('open')) abrirChatbot();
      }
    });

    // ============================================
    // Link âncora - smooth scroll para usuários que não suportam CSS scroll-behavior
    // ============================================
    (function(){
      const anchors = document.querySelectorAll('a[href^="#"]');
      for(const a of anchors){
        a.addEventListener('click', function(e){
          const href = this.getAttribute('href');
          if(href.length > 1){
            e.preventDefault();
            const target = document.querySelector(href);
            if(target){
              target.scrollIntoView({behavior:'smooth', block:'start'});
              target.focus({preventScroll:true});
            }
          }
        });
      }
    })();

    // ============================================
    // Pequena animação: adicionar classe 'reveal' ao carregar se quiser
    // ============================================
    window.addEventListener('load', function(){
      document.querySelectorAll('.card, .curio, .gallery figure').forEach((el, idx)=>{
        el.style.opacity = 0;
        el.style.transform = 'translateY(8px)';
        setTimeout(()=> {
          el.style.transition = 'opacity .4s ease, transform .36s ease';
          el.style.opacity = 1;
          el.style.transform = 'none';
        }, 80 * idx);
      });
    });

    // ============================================
    // Segurança: impedir clique acidental duplo em botões críticos
    // ============================================
    [btnReconhecimento, btnAbrirChat, sendMsg].forEach(btn=>{
      let last = 0;
      btn.addEventListener('click', function(e){
        const now = Date.now();
        if(now - last < 120) { e.stopImmediatePropagation(); return; }
        last = now;
      }, true);
    });

    // ============================================
    // Expor funções para possível uso futuro / testes
    // ============================================
    window.iniciarReconhecimentoFacial = iniciarReconhecimentoFacial;
    window.abrirChatbot = abrirChatbot;

    // TODO: substituir imagens por URLs finais e adicionar download de material / links de fontes.
  