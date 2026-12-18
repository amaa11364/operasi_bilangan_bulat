/**
 * KartuMath - Main Application Controller
 * Mengatur router navigasi, event listener tombol bel/buzzer, keyboard shortcuts (A & L),
 * mode layar TV/Fullscreen, modal, dan partikel konfeti.
 */

class KartuMathApp {
  constructor() {
    this.currentView = 'home';
    this.gameEngine = new GameEngine();
  }

  init() {
    this.pendingNavigationTarget = null;
    this.bindNavigation();
    this.bindSoundToggle();
    this.bindTvFullscreenToggle();
    this.bindGameSetup();
    this.bindBuzzerAndDualInputs();
    this.bindKeyboardShortcuts();
    this.bindExitMatchModal();
    this.bindFeedbackModal();
    this.bindGameOverModal();
    this.initConfetti();
    this.renderLeaderboard();

    // Inisialisasi materi, simulasi, aturan tanda, latihan, & guru
    if (window.MaterialsManager) window.MaterialsManager.init();
    if (window.StepSimulator) window.StepSimulator.init();
    if (window.SignRulesManager) window.SignRulesManager.init();
    if (window.PracticeManager) window.PracticeManager.init();
    if (window.TeacherDashboard) window.TeacherDashboard.init();
    this.bindPresentationMode();

    this.navigate('home');
  }

  /**
   * Router Navigasi (Dengan Proteksi Penguncian saat Duel Berlangsung)
   */
  bindNavigation() {
    const navLinks = document.querySelectorAll('[data-target-view]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('data-target-view');

        // Jika permainan sedang aktif dan siswa ingin beralih ke halaman lain:
        if (this.gameEngine && this.gameEngine.isPlaying && target !== 'game') {
          this.pendingNavigationTarget = target;
          const confirmModal = document.getElementById('modal-confirm-exit-game');
          if (confirmModal) confirmModal.classList.remove('hidden');
          if (window.soundManager) window.soundManager.playClick();
          return;
        }

        this.navigate(target);
        if (window.soundManager) window.soundManager.playClick();
      });
    });
  }

  navigate(viewName) {
    this.currentView = viewName;

    const views = document.querySelectorAll('.view-section');
    views.forEach(v => v.classList.add('hidden'));

    const activeView = document.getElementById(`view-${viewName}`);
    if (activeView) {
      activeView.classList.remove('hidden');
    }

    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
      if (btn.getAttribute('data-target-view') === viewName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (viewName === 'leaderboard') {
      this.renderLeaderboard();
    }
    if (viewName === 'teacher') {
      if (window.TeacherDashboard) window.TeacherDashboard.refreshDashboardView();
    }
  }

  /**
   * Toggle Suara
   */
  bindSoundToggle() {
    const btnSound = document.getElementById('btn-sound-toggle');
    if (!btnSound) return;

    const updateBtn = () => {
      const isMuted = window.soundManager.isMuted();
      btnSound.innerHTML = isMuted 
        ? `<svg class="nav-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6"/></svg><span>Suara Mati</span>`
        : `<svg class="nav-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg><span>Suara Aktif</span>`;
      if (isMuted) {
        btnSound.classList.add('muted');
      } else {
        btnSound.classList.remove('muted');
      }
    };

    btnSound.addEventListener('click', () => {
      window.soundManager.toggleMute();
      updateBtn();
      if (!window.soundManager.isMuted()) {
        window.soundManager.playClick();
      }
    });

    updateBtn();
  }

  /**
   * Mode Presentasi Daring (Google Meet / Proyektor - Teks Besar & Minim Distraksi)
   */
  bindPresentationMode() {
    const btnPres = document.getElementById('btn-presentation-toggle');
    const exitBar = document.getElementById('presentation-exit-bar');
    const btnExitPres = document.getElementById('btn-exit-presentation');
    if (!btnPres) return;

    const setPresentation = (active) => {
      document.body.classList.toggle('presentation-mode', active);
      btnPres.classList.toggle('active', active);
      if (exitBar) exitBar.classList.toggle('hidden', !active);
    };

    btnPres.addEventListener('click', () => {
      const nextState = !document.body.classList.contains('presentation-mode');
      setPresentation(nextState);
      if (window.soundManager) window.soundManager.playClick();
    });

    if (btnExitPres) {
      btnExitPres.addEventListener('click', () => {
        setPresentation(false);
        if (window.soundManager) window.soundManager.playClick();
      });
    }
  }

  /**
   * Mode Tampilan TV / Layar Lebar Fullscreen
   */
  bindTvFullscreenToggle() {
    const btnTv = document.getElementById('btn-tv-mode-toggle');
    if (!btnTv) return;

    btnTv.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
          console.warn('Gagal masuk mode layar penuh:', err);
        });
        btnTv.classList.add('active');
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        }
        btnTv.classList.remove('active');
      }
      if (window.soundManager) window.soundManager.playClick();
    });
  }

  /**
   * Pengaturan & Peluncuran Duel
   */
  bindGameSetup() {
    const btnStartPlayHome = document.getElementById('btn-start-play-home');
    const modalSetup = document.getElementById('modal-game-setup');
    const btnCloseSetup = document.getElementById('btn-close-setup');
    const formSetup = document.getElementById('form-game-setup');

    if (btnStartPlayHome) {
      btnStartPlayHome.addEventListener('click', () => {
        if (modalSetup) modalSetup.classList.remove('hidden');
        if (window.soundManager) window.soundManager.playClick();
      });
    }

    const btnNavPlay = document.querySelector('.nav-btn[data-target-view="game"]');
    if (btnNavPlay) {
      btnNavPlay.addEventListener('click', () => {
        if (this.gameEngine.currentRound === 0) {
          if (modalSetup) modalSetup.classList.remove('hidden');
        }
      });
    }

    const btnCancelSetup = document.getElementById('btn-cancel-setup');
    if (btnCancelSetup && modalSetup) {
      btnCancelSetup.addEventListener('click', () => {
        modalSetup.classList.add('hidden');
      });
    }

    if (btnCloseSetup && modalSetup) {
      btnCloseSetup.addEventListener('click', () => {
        modalSetup.classList.add('hidden');
      });
    }

    if (formSetup) {
      formSetup.addEventListener('submit', (e) => {
        e.preventDefault();
        const rounds = parseInt(document.getElementById('setup-rounds-select').value, 10);
        const timeLimit = parseInt(document.getElementById('setup-timer-select').value, 10);

        const in1 = document.getElementById('input-team-1');
        const in2 = document.getElementById('input-team-2');
        const team1 = in1 && in1.value.trim() ? in1.value.trim() : 'Kelompok A';
        const team2 = in2 && in2.value.trim() ? in2.value.trim() : 'Kelompok B';

        modalSetup.classList.add('hidden');
        this.navigate('game');

        this.gameEngine.startNewGame({
          rounds,
          timeLimit,
          team1,
          team2
        });
      });
    }
  }

  /**
   * Tombol Bel & Kolom Input Jawaban Masing-Masing Kelompok
   */
  bindBuzzerAndDualInputs() {
    const b1 = document.getElementById('btn-buzzer-team1');
    const b2 = document.getElementById('btn-buzzer-team2');
    const submit1 = document.getElementById('btn-submit-team1');
    const submit2 = document.getElementById('btn-submit-team2');
    const input1 = document.getElementById('input-answer-team1');
    const input2 = document.getElementById('input-answer-team2');

    // Klik atau Sentuh Bel Tim 1
    if (b1) {
      b1.addEventListener('click', () => {
        this.gameEngine.handleBuzzerPress(0);
      });
    }

    // Klik atau Sentuh Bel Tim 2
    if (b2) {
      b2.addEventListener('click', () => {
        this.gameEngine.handleBuzzerPress(1);
      });
    }

    // Submit Jawaban Tim 1
    if (submit1 && input1) {
      submit1.addEventListener('click', () => {
        const val = input1.value.trim();
        if (val === '') return;
        this.gameEngine.submitAnswer(0, val);
      });

      input1.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submit1.click();
        }
      });
    }

    // Submit Jawaban Tim 2
    if (submit2 && input2) {
      submit2.addEventListener('click', () => {
        const val = input2.value.trim();
        if (val === '') return;
        this.gameEngine.submitAnswer(1, val);
      });

      input2.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submit2.click();
        }
      });
    }
  }

  /**
   * Keyboard Shortcuts untuk Bel (Tombol A untuk Tim 1, Tombol L untuk Tim 2)
   */
  bindKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      if (this.currentView !== 'game') return;

      // Jangan picu buzzer jika siswa sedang aktif mengetik di dalam input box
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (activeTag === 'input' || activeTag === 'textarea') return;

      const key = e.key.toLowerCase();

      if (key === 'a') {
        e.preventDefault();
        this.gameEngine.handleBuzzerPress(0);
      } else if (key === 'l') {
        e.preventDefault();
        this.gameEngine.handleBuzzerPress(1);
      }
    });
  }

  /**
   * Kontrol Modal Konfirmasi Keluar Arena Permainan
   */
  bindExitMatchModal() {
    const btnExitArena = document.getElementById('btn-exit-game-arena');
    const modalConfirmExit = document.getElementById('modal-confirm-exit-game');
    const btnCancelExit = document.getElementById('btn-cancel-exit-match');
    const btnCloseConfirm = document.getElementById('btn-close-confirm-exit');
    const btnConfirmExit = document.getElementById('btn-confirm-exit-match');

    if (btnExitArena && modalConfirmExit) {
      btnExitArena.addEventListener('click', () => {
        this.pendingNavigationTarget = 'home';
        modalConfirmExit.classList.remove('hidden');
        if (window.soundManager) window.soundManager.playClick();
      });
    }

    const dismissExit = () => {
      if (modalConfirmExit) modalConfirmExit.classList.add('hidden');
      this.pendingNavigationTarget = null;
      if (window.soundManager) window.soundManager.playClick();
    };

    if (btnCancelExit) btnCancelExit.addEventListener('click', dismissExit);
    if (btnCloseConfirm) btnCloseConfirm.addEventListener('click', dismissExit);

    if (btnConfirmExit) {
      btnConfirmExit.addEventListener('click', () => {
        if (modalConfirmExit) modalConfirmExit.classList.add('hidden');
        if (this.gameEngine) {
          this.gameEngine.quitGame();
        }
        const target = this.pendingNavigationTarget || 'home';
        this.pendingNavigationTarget = null;
        this.navigate(target);
        if (window.soundManager) window.soundManager.playClick();
      });
    }
  }

  bindFeedbackModal() {
    const btnContinue = document.getElementById('btn-feedback-continue');
    if (btnContinue) {
      btnContinue.addEventListener('click', () => {
        if (window.soundManager) window.soundManager.playClick();
        this.gameEngine.continueToNext();
      });
    }
  }

  bindGameOverModal() {
    const btnPlayAgain = document.getElementById('btn-game-over-restart');
    const btnViewLeaderboard = document.getElementById('btn-game-over-leaderboard');
    const modalGameOver = document.getElementById('modal-game-over');

    if (btnPlayAgain && modalGameOver) {
      btnPlayAgain.addEventListener('click', () => {
        modalGameOver.classList.add('hidden');
        const modalSetup = document.getElementById('modal-game-setup');
        if (modalSetup) modalSetup.classList.remove('hidden');
      });
    }

    if (btnViewLeaderboard && modalGameOver) {
      btnViewLeaderboard.addEventListener('click', () => {
        modalGameOver.classList.add('hidden');
        this.navigate('leaderboard');
      });
    }
  }

  renderLeaderboard() {
    const podiumEl = document.getElementById('leaderboard-podium-cards');
    const tbodyEl = document.getElementById('leaderboard-tbody');
    const saved = JSON.parse(localStorage.getItem('kartumath_leaderboard') || '[]');

    if (!tbodyEl) return;

    if (saved.length === 0) {
      if (podiumEl) {
        podiumEl.innerHTML = `<div class="empty-state-notice">Belum ada kelompok yang menyelesaikan pertandingan. Ayo mulai duel seru kartu matematika!</div>`;
      }
      tbodyEl.innerHTML = `<tr><td colspan="5" class="empty-table-msg">Papan peringkat masih kosong.</td></tr>`;
      return;
    }

    if (podiumEl) {
      const top3 = saved.slice(0, 3);
      const medals = ['Juara 1', 'Juara 2', 'Juara 3'];
      let podHtml = '';
      top3.forEach((team, idx) => {
        podHtml += `
          <div class="podium-card rank-${idx + 1}">
            <div class="podium-medal">${medals[idx]}</div>
            <h3 class="podium-team-name">${team.name}</h3>
            <div class="podium-score">${team.score} Poin</div>
            <div class="podium-sub">${team.correct} Benar | ${team.wrong} Salah</div>
          </div>
        `;
      });
      podiumEl.innerHTML = podHtml;
    }

    let rows = '';
    saved.forEach((item, idx) => {
      rows += `
        <tr>
          <td><strong>#${idx + 1}</strong></td>
          <td><strong>${item.name}</strong></td>
          <td><span class="score-highlight">${item.score}</span></td>
          <td>${item.correct} / ${item.correct + item.wrong}</td>
          <td>${item.date || '-'}</td>
        </tr>
      `;
    });
    tbodyEl.innerHTML = rows;
  }

  initConfetti() {
    this.confettiCanvas = document.getElementById('confetti-canvas');
    if (!this.confettiCanvas) return;
    this.confettiCtx = this.confettiCanvas.getContext('2d');
    this.particles = [];
    this.animatingConfetti = false;

    window.addEventListener('resize', () => {
      if (this.confettiCanvas) {
        this.confettiCanvas.width = window.innerWidth;
        this.confettiCanvas.height = window.innerHeight;
      }
    });
    this.confettiCanvas.width = window.innerWidth;
    this.confettiCanvas.height = window.innerHeight;
  }

  triggerConfetti() {
    if (!this.confettiCanvas || !this.confettiCtx) return;

    const colors = ['#68BB93', '#F49890', '#6B9AC4', '#F6C869', '#A29BFE'];
    for (let i = 0; i < 75; i++) {
      this.particles.push({
        x: window.innerWidth / 2,
        y: window.innerHeight / 3,
        r: Math.random() * 6 + 4,
        d: Math.random() * 80,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.floor(Math.random() * 10) - 10,
        tiltAngleIncremental: (Math.random() * 0.07) + 0.05,
        tiltAngle: 0,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.7) * 14
      });
    }

    if (!this.animatingConfetti) {
      this.animatingConfetti = true;
      this.drawConfetti();
    }
  }

  drawConfetti() {
    if (!this.confettiCtx) return;

    this.confettiCtx.clearRect(0, 0, this.confettiCanvas.width, this.confettiCanvas.height);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35;
      p.tiltAngle += p.tiltAngleIncremental;
      p.tilt = Math.sin(p.tiltAngle) * 15;

      this.confettiCtx.beginPath();
      this.confettiCtx.lineWidth = p.r / 2;
      this.confettiCtx.strokeStyle = p.color;
      this.confettiCtx.moveTo(p.x + p.tilt + p.r, p.y);
      this.confettiCtx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r);
      this.confettiCtx.stroke();
    }

    this.particles = this.particles.filter(p => p.y < window.innerHeight + 20);

    if (this.particles.length > 0) {
      requestAnimationFrame(() => this.drawConfetti());
    } else {
      this.animatingConfetti = false;
      this.confettiCtx.clearRect(0, 0, this.confettiCanvas.width, this.confettiCanvas.height);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new KartuMathApp();
  window.app.init();
});
