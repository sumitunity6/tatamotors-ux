document.addEventListener('DOMContentLoaded', () => {
  const screen1 = document.getElementById('screen-1');
  const screen2 = document.getElementById('screen-2');
  const startBtn = document.getElementById('btn-start');
  const homeBtn = document.getElementById('btn-home');
  const fullscreenBtn = document.getElementById('btn-fullscreen');

  const modalPdf = document.getElementById('modal-pdf');
  const modalGallery = document.getElementById('modal-gallery');
  const modalVideo = document.getElementById('modal-video');
  const videoPlayer = document.getElementById('showcase-video');


  // If PDF is embedded as a base64 data URI (standalone HTML), convert to a Blob URL for reliable iframe rendering
  const pdfFrame = document.getElementById('pdf-frame');
  const downloadPdfBtn = document.getElementById('btn-download-pdf');
  if (pdfFrame && pdfFrame.getAttribute('src') && pdfFrame.getAttribute('src').startsWith('data:application/pdf;base64,')) {
    try {
      const base64Part = pdfFrame.getAttribute('src').split(',')[1].split('#')[0];
      const binary = atob(base64Part);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const pdfBlob = new Blob([bytes], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(pdfBlob);
      pdfFrame.src = blobUrl + '#view=FitH';
      if (downloadPdfBtn) {
        downloadPdfBtn.href = blobUrl;
      }
    } catch (err) {
      // Keep original src fallback
    }
  }

  function showScreen(target) {
    if (target === 2) {
      screen1.classList.remove('is-active');
      screen2.classList.add('is-active');
    } else {
      closeAllModals();
      screen2.classList.remove('is-active');
      screen1.classList.add('is-active');
    }
  }

  function openModal(modal) {
    closeAllModals();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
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
    });
    if (videoPlayer) {
      videoPlayer.pause();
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
