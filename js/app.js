document.addEventListener('DOMContentLoaded', () => {
  const screen1 = document.getElementById('screen-1');
  const screen2 = document.getElementById('screen-2');
  const hubBody = document.querySelector('#screen-2 .hub-body');
  const startBtn = document.getElementById('btn-start');
  const homeBtn = document.getElementById('btn-home');
  const fullscreenBtn = document.getElementById('btn-fullscreen');

  const modalPdf = document.getElementById('modal-pdf');
  const modalGallery = document.getElementById('modal-gallery');
  const modalVideo = document.getElementById('modal-video');
  const videoPlayer = document.getElementById('showcase-video');

  // Resolve PDF URL (converting base64 data URI to Blob URL when running standalone)
  const pdfFrame = document.getElementById('pdf-frame');
  const downloadPdfBtn = document.getElementById('btn-download-pdf');
  let pdfBaseUrl = pdfFrame ? (pdfFrame.getAttribute('src') || '').split('#')[0] : '';

  if (pdfBaseUrl.startsWith('data:application/pdf;base64,')) {
    try {
      const base64Part = pdfBaseUrl.split(',')[1];
      const binary = atob(base64Part);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const pdfBlob = new Blob([bytes], { type: 'application/pdf' });
      pdfBaseUrl = URL.createObjectURL(pdfBlob);
      if (downloadPdfBtn) {
        downloadPdfBtn.href = pdfBaseUrl;
      }
    } catch (err) {
      // Keep original src fallback
    }
  }

  function showScreen(target) {
    if (target === 2) {
      if (hubBody) hubBody.scrollTop = 0;
      screen1.classList.remove('is-active');
      screen2.classList.add('is-active');
    } else {
      closeAllModals();
      screen2.classList.remove('is-active');
      screen1.classList.add('is-active');
    }
  }

  function resetModalScroll(modal) {
    if (!modal) return;
    const body = modal.querySelector('.modal-body');
    if (body) {
      body.scrollTop = 0;
      body.scrollLeft = 0;
    }
    const gallery = modal.querySelector('.gallery-scroll');
    if (gallery) {
      gallery.scrollTop = 0;
    }
  }

  function openModal(modal) {
    closeAllModals();
    resetModalScroll(modal);

    if (modal === modalPdf && pdfFrame && pdfBaseUrl) {
      pdfFrame.src = `${pdfBaseUrl}#page=1&view=FitH&_t=${Date.now()}`;
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');

    requestAnimationFrame(() => resetModalScroll(modal));

    if (modal === modalVideo && videoPlayer) {
      videoPlayer.currentTime = 0;
      const playPromise = videoPlayer.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    }
  }

  function closeAllModals() {
    [modalPdf, modalGallery, modalVideo].forEach((m) => {
      if (!m) return;
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
      resetModalScroll(m);
    });
    if (pdfFrame) {
      pdfFrame.src = 'about:blank';
    }
    if (videoPlayer) {
      videoPlayer.pause();
      videoPlayer.currentTime = 0;
    }
  }

  startBtn.addEventListener('click', () => showScreen(2));
  homeBtn.addEventListener('click', () => showScreen(1));

  document.getElementById('card-info').addEventListener('click', () => openModal(modalPdf));
  document.getElementById('card-gallery').addEventListener('click', () => openModal(modalGallery));
  document.getElementById('card-video').addEventListener('click', () => openModal(modalVideo));

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  [modalPdf, modalGallery, modalVideo].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        closeAllModals();
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
    }
  });

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', () => {
      document.body.classList.toggle('is-fullscreen');
      const isFull = document.body.classList.contains('is-fullscreen');
      fullscreenBtn.querySelector('span').textContent = isFull ? 'Tablet Mode' : 'Full Screen';
    });
  }
});
