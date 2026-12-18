/**
 * KartuMath - Interactive Learning & Number Line Materials
 * Mengelola garis bilangan interaktif DRAGGABLE (dapat digeser bebas) dan simulasi konteks kehidupan nyata.
 */

class MaterialsManager {
  static init() {
    this.currentPosition = 0;
    this.isDragging = false;
    this.initMateriBook();
    this.initNumberLineExplorer();
    this.initThermometerDemo();
    this.initAltitudeDemo();
    this.initFinanceDemo();
  }

  /**
   * Buku Digital Interaktif: Materi Dasar Bilangan Bulat (Bab A - F)
   */
  static initMateriBook() {
    const chapters = document.querySelectorAll('.ebook-chapter');
    const tabs = document.querySelectorAll('.ebook-tab-btn');
    const btnPrev = document.getElementById('btn-ebook-prev');
    const btnNext = document.getElementById('btn-ebook-next');
    const btnToggleAll = document.getElementById('btn-ebook-toggle-all');
    const progressLabel = document.getElementById('ebook-progress-label');
    const btnContinueSim = document.getElementById('btn-continue-to-simulasi');
    const flowDasar = document.getElementById('flow-pill-dasar');
    const flowSim = document.getElementById('flow-pill-simulasi');

    if (!chapters.length) return;

    this.activeChapter = 0;
    this.showAllChapters = false;

    const renderBookState = () => {
      chapters.forEach((ch, idx) => {
        if (this.showAllChapters || idx === this.activeChapter) {
          ch.classList.remove('hidden');
        } else {
          ch.classList.add('hidden');
        }
      });

      tabs.forEach((tab, idx) => {
        tab.classList.toggle('active', !this.showAllChapters && idx === this.activeChapter);
      });

      if (progressLabel) {
        progressLabel.textContent = this.showAllChapters
          ? 'Semua Bab (A–F)'
          : `Bab ${this.activeChapter + 1} dari ${chapters.length}`;
      }

      if (btnPrev) btnPrev.disabled = this.showAllChapters || this.activeChapter <= 0;
      if (btnNext) btnNext.disabled = this.showAllChapters || this.activeChapter >= chapters.length - 1;

      if (btnToggleAll) {
        btnToggleAll.textContent = this.showAllChapters ? 'Mode Per Bab' : 'Tampilkan Semua Bab';
      }

      if (btnContinueSim) {
        btnContinueSim.classList.toggle('is-emphasized', this.activeChapter === chapters.length - 1 || this.showAllChapters);
      }
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        this.showAllChapters = false;
        this.activeChapter = parseInt(tab.getAttribute('data-chapter'), 10) || 0;
        renderBookState();
        if (window.soundManager) window.soundManager.playClick();
      });
    });

    if (btnPrev) {
      btnPrev.addEventListener('click', () => {
        if (this.activeChapter > 0) {
          this.activeChapter--;
          renderBookState();
          if (window.soundManager) window.soundManager.playClick();
        }
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', () => {
        if (this.activeChapter < chapters.length - 1) {
          this.activeChapter++;
          renderBookState();
          if (window.soundManager) window.soundManager.playClick();
        }
      });
    }

    if (btnToggleAll) {
      btnToggleAll.addEventListener('click', () => {
        this.showAllChapters = !this.showAllChapters;
        renderBookState();
        if (window.soundManager) window.soundManager.playClick();
      });
    }

    const scrollToSimulasiSection = () => {
      const target = document.getElementById('materi-simulasi-section');
      const nlCard = document.getElementById('materi-interactive-numberline-card');
      if (flowDasar) flowDasar.classList.remove('active');
      if (flowSim) flowSim.classList.add('active');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (nlCard) {
        nlCard.classList.add('sim-highlight-pulse');
        setTimeout(() => nlCard.classList.remove('sim-highlight-pulse'), 1400);
      }
    };

    if (btnContinueSim) {
      btnContinueSim.addEventListener('click', () => {
        scrollToSimulasiSection();
        if (window.soundManager) window.soundManager.playCorrect();
      });
    }

    if (flowDasar) {
      flowDasar.addEventListener('click', (e) => {
        e.preventDefault();
        flowDasar.classList.add('active');
        if (flowSim) flowSim.classList.remove('active');
        const dasarEl = document.getElementById('materi-dasar-section');
        if (dasarEl) dasarEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    if (flowSim) {
      flowSim.addEventListener('click', (e) => {
        e.preventDefault();
        scrollToSimulasiSection();
      });
    }

    // Integrasi tombol contoh di Bab B, C, D langsung ke Garis Bilangan Interaktif lama
    document.querySelectorAll('.btn-link-sim-inline').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-sim-jump');
        const start = parseInt(btn.getAttribute('data-start'), 10);
        const nlCard = document.getElementById('materi-interactive-numberline-card');
        if (nlCard) {
          nlCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
          nlCard.classList.add('sim-highlight-pulse');
          setTimeout(() => nlCard.classList.remove('sim-highlight-pulse'), 1400);
        }

        if (mode === 'line') {
          const container = document.getElementById('interactive-numberline-canvas');
          if (container) {
            this.currentPosition = start;
            this.renderExplorerLine(container, start);
            this.updatePositionFeedback(start);
          }
        } else if (mode === 'jump') {
          const op = btn.getAttribute('data-op');
          const steps = parseInt(btn.getAttribute('data-steps'), 10);
          const selStart = document.getElementById('jump-start-val');
          const selOp = document.getElementById('jump-op-val');
          const selSteps = document.getElementById('jump-steps-val');
          if (selStart) selStart.value = String(start);
          if (selOp) selOp.value = op;
          if (selSteps) selSteps.value = String(steps);
          setTimeout(() => this.animateJump(start, op, steps), 350);
        }

        if (flowDasar) flowDasar.classList.remove('active');
        if (flowSim) flowSim.classList.add('active');
        if (window.soundManager) window.soundManager.playClick();
      });
    });

    renderBookState();
  }

  /**
   * Inisialisasi Garis Bilangan Interaktif Draggable
   */
  static initNumberLineExplorer() {
    const container = document.getElementById('interactive-numberline-canvas');
    if (!container) return;

    this.renderExplorerLine(container, this.currentPosition);
    this.bindDraggableEvents(container);

    const btnJump = document.getElementById('btn-run-jump-demo');
    if (btnJump) {
      btnJump.addEventListener('click', () => {
        const startVal = parseInt(document.getElementById('jump-start-val').value, 10);
        const opVal = document.getElementById('jump-op-val').value;
        const stepsVal = parseInt(document.getElementById('jump-steps-val').value, 10);

        this.animateJump(startVal, opVal, stepsVal);
      });
    }
  }

  /**
   * Bind event mouse dan touch untuk drag & drop interaktif
   */
  static bindDraggableEvents(container) {
    const minVal = -10;
    const maxVal = 10;
    const paddingX = 40;
    const svgWidth = 720;
    const usableWidth = svgWidth - (paddingX * 2);

    const calculateValFromEvent = (e) => {
      const svgEl = container.querySelector('svg');
      if (!svgEl) return null;

      const rect = svgEl.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const scale = svgWidth / rect.width;
      const relativeX = (clientX - rect.left) * scale;

      const clampedX = Math.max(paddingX, Math.min(svgWidth - paddingX, relativeX));
      const normalizedRatio = (clampedX - paddingX) / usableWidth;
      const calculatedVal = Math.round(minVal + normalizedRatio * (maxVal - minVal));
      return Math.max(minVal, Math.min(maxVal, calculatedVal));
    };

    const handleDragStart = (e) => {
      this.isDragging = true;
      const newVal = calculateValFromEvent(e);
      if (newVal !== null && newVal !== this.currentPosition) {
        this.currentPosition = newVal;
        this.renderExplorerLine(container, this.currentPosition);
        this.updatePositionFeedback(this.currentPosition);
        if (window.soundManager) window.soundManager.playClick();
      }
    };

    const handleDragMove = (e) => {
      if (!this.isDragging) return;
      e.preventDefault();
      const newVal = calculateValFromEvent(e);
      if (newVal !== null && newVal !== this.currentPosition) {
        this.currentPosition = newVal;
        this.renderExplorerLine(container, this.currentPosition);
        this.updatePositionFeedback(this.currentPosition);
      }
    };

    const handleDragEnd = () => {
      if (this.isDragging) {
        this.isDragging = false;
        if (window.soundManager) window.soundManager.playCardFlip();
      }
    };

    // Mouse Events
    container.addEventListener('mousedown', handleDragStart);
    window.addEventListener('mousemove', handleDragMove);
    window.addEventListener('mouseup', handleDragEnd);

    // Touch Events (HP & Tablet)
    container.addEventListener('touchstart', handleDragStart, { passive: false });
    window.addEventListener('touchmove', handleDragMove, { passive: false });
    window.addEventListener('touchend', handleDragEnd);
  }

  static updatePositionFeedback(pos) {
    const resultLabel = document.getElementById('jump-result-text');
    if (!resultLabel) return;

    let desc = '';
    const sign = pos > 0 ? `+${pos}` : `${pos}`;

    if (pos > 0) {
      desc = `📍 Pin berada di angka <strong>${sign}</strong> (Bilangan Bulat <strong>Positif</strong> di sebelah kanan 0).`;
    } else if (pos < 0) {
      desc = `📍 Pin berada di angka <strong>${sign}</strong> (Bilangan Bulat <strong>Negatif</strong> di sebelah kiri 0).`;
    } else {
      desc = `📍 Pin berada tepat di angka <strong>0</strong> (Titik Pusat Netral / Acuan).`;
    }

    resultLabel.innerHTML = desc;
  }

  static renderExplorerLine(container, currentPos, jumpPath = null) {
    const minVal = -10;
    const maxVal = 10;
    const svgWidth = 720;
    const svgHeight = 150;
    const paddingX = 40;
    const axisY = 85;
    const usableWidth = svgWidth - (paddingX * 2);

    const getX = (v) => paddingX + ((v - minVal) / (maxVal - minVal)) * usableWidth;

    let svg = `<svg viewBox="0 0 ${svgWidth} ${svgHeight}" class="explorer-svg" xmlns="http://www.w3.org/2000/svg" style="cursor: grab;">`;

    // Garis sumbu utama
    svg += `<line x1="${paddingX - 10}" y1="${axisY}" x2="${svgWidth - paddingX + 10}" y2="${axisY}" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>`;
    svg += `<polygon points="${paddingX - 12},${axisY} ${paddingX - 2},${axisY - 4} ${paddingX - 2},${axisY + 4}" fill="#94A3B8"/>`;
    svg += `<polygon points="${svgWidth - paddingX + 12},${axisY} ${svgWidth - paddingX + 2},${axisY - 4} ${svgWidth - paddingX + 2},${axisY + 4}" fill="#94A3B8"/>`;

    // Ticks & Label angka
    for (let i = minVal; i <= maxVal; i++) {
      const x = getX(i);
      const isZero = i === 0;

      const tickH = isZero ? 12 : 7;
      const tickStroke = isZero ? '#1E293B' : '#94A3B8';
      const tickW = isZero ? 2.5 : 1.5;

      svg += `<line x1="${x}" y1="${axisY - tickH}" x2="${x}" y2="${axisY + tickH}" stroke="${tickStroke}" stroke-width="${tickW}"/>`;

      const labelColor = isZero ? '#1E293B' : (i > 0 ? '#2E7D32' : '#C62828');
      const displayText = isZero ? '0' : (i > 0 ? `+${i}` : `${i}`);

      svg += `<text x="${x}" y="${axisY + 22}" text-anchor="middle" font-size="11" font-weight="${isZero ? '700' : '600'}" fill="${labelColor}">${displayText}</text>`;
    }

    // Busur animasi lompatan jika ada
    if (jumpPath) {
      const xStart = getX(jumpPath.start);
      const xEnd = getX(jumpPath.end);
      const midX = (xStart + xEnd) / 2;
      const arcH = 45;
      const strokeColor = jumpPath.op === '+' ? '#489060' : '#CE655B';

      svg += `<path d="M ${xStart} ${axisY - 5} Q ${midX} ${axisY - arcH} ${xEnd} ${axisY - 5}" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-dasharray="5,3"/>`;
    }

    // Pin Handle Draggable
    const markerX = getX(currentPos);
    svg += `
      <g class="drag-handle-pin" transform="translate(${markerX}, ${axisY - 30})" style="filter: drop-shadow(0 4px 6px rgba(0,0,0,0.15));">
        <!-- Target Sentuh Lebih Luas untuk HP / Tablet -->
        <circle cx="0" cy="15" r="28" fill="transparent" />
        <!-- Badge Nilai di Atas Pin -->
        <rect x="-18" y="-18" width="36" height="20" rx="6" fill="#1E293B" />
        <text x="0" y="-4" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">${currentPos > 0 ? '+' + currentPos : currentPos}</text>
        <!-- Badan Pin Bulat -->
        <circle cx="0" cy="10" r="13" fill="#5B88B2" stroke="#FFFFFF" stroke-width="2.5" />
        <circle cx="0" cy="10" r="4" fill="#FFFFFF" />
        <!-- Ujung Jarum Penunjuk -->
        <polygon points="-5,20 5,20 0,30" fill="#5B88B2" />
      </g>
    `;

    svg += `</svg>`;
    container.innerHTML = svg;
  }

  static animateJump(start, op, steps) {
    const container = document.getElementById('interactive-numberline-canvas');
    const resultLabel = document.getElementById('jump-result-text');
    if (!container) return;

    let target = op === '+' ? start + steps : start - steps;
    target = Math.max(-10, Math.min(10, target));
    this.currentPosition = target;

    this.renderExplorerLine(container, target, { start, end: target, op });
    if (window.soundManager) window.soundManager.playCardFlip();

    const sign = target > 0 ? `+${target}` : `${target}`;
    if (resultLabel) {
      resultLabel.innerHTML = `
        Robot melompat dari <strong>${start > 0 ? '+' + start : start}</strong> 
        ${op === '+' ? 'ke arah KANAN (+)' : 'ke arah KIRI (-)'} sejauh <strong>${steps} langkah</strong>. 
        Mendarat di: <span class="highlight-answer">${target === 0 ? '0' : sign}</span>
      `;
    }
  }

  /**
   * Konteks Kehidupan: Termometer Suhu
   */
  static initThermometerDemo() {
    const slider = document.getElementById('temp-slider');
    const display = document.getElementById('temp-value-display');
    const note = document.getElementById('temp-concept-note');
    const mercury = document.getElementById('thermo-mercury-fill');

    if (!slider || !display) return;

    const updateThermo = () => {
      const val = parseInt(slider.value, 10);
      const sign = val > 0 ? `+${val}°C` : `${val}°C`;
      display.innerText = sign;

      if (mercury) {
        const pct = ((val + 15) / 50) * 100;
        mercury.style.height = `${pct}%`;
        if (val < 0) {
          mercury.style.backgroundColor = '#6B9AC4';
        } else {
          mercury.style.backgroundColor = '#DE6B6B';
        }
      }

      if (val < 0) {
        note.innerHTML = `Suhu <strong>${sign}</strong> berada di <strong>bawah titik beku (0°C)</strong>. Merupakan <strong>bilangan bulat negatif</strong>. Air membeku menjadi es.`;
      } else if (val === 0) {
        note.innerHTML = `Suhu <strong>0°C</strong> adalah titik beku air normal. Bilangan netral acuan.`;
      } else {
        note.innerHTML = `Suhu <strong>${sign}</strong> berada di <strong>atas nol derajat</strong>. Merupakan <strong>bilangan bulat positif</strong> yang hangat.`;
      }
    };

    slider.addEventListener('input', updateThermo);
    updateThermo();
  }

  /**
   * Konteks Kehidupan: Ketinggian Laut & Kapal Selam
   */
  static initAltitudeDemo() {
    const slider = document.getElementById('alt-slider');
    const display = document.getElementById('alt-value-display');
    const note = document.getElementById('alt-concept-note');

    if (!slider || !display) return;

    const updateAlt = () => {
      const val = parseInt(slider.value, 10);
      const sign = val > 0 ? `+${val} m` : `${val} m`;
      display.innerText = sign;

      if (val < 0) {
        note.innerHTML = `Posisi <strong>${sign}</strong> berada <strong>di bawah permukaan laut</strong> (kedalaman). Dilambangkan dengan <strong>tanda negatif (-)</strong> seperti kapal selam.`;
      } else if (val === 0) {
        note.innerHTML = `Posisi <strong>0 meter</strong> adalah <strong>permukaan air laut</strong> sebagai titik acuan standar.`;
      } else {
        note.innerHTML = `Posisi <strong>${sign}</strong> berada <strong>di atas permukaan laut</strong> (ketinggian). Dilambangkan dengan <strong>tanda positif (+)</strong> seperti bukit atau pesawat.`;
      }
    };

    slider.addEventListener('input', updateAlt);
    updateAlt();
  }

  /**
   * Konteks Kehidupan: Keuangan Untung vs Rugi
   */
  static initFinanceDemo() {
    const inPendapatan = document.getElementById('fin-income');
    const inPengeluaran = document.getElementById('fin-expense');
    const outResult = document.getElementById('fin-result-display');
    const outNote = document.getElementById('fin-concept-note');

    if (!inPendapatan || !inPengeluaran) return;

    const calcFinance = () => {
      const income = parseInt(inPendapatan.value, 10) || 0;
      const expense = parseInt(inPengeluaran.value, 10) || 0;
      const selisih = income - expense;

      if (selisih > 0) {
        outResult.className = 'fin-badge profit';
        outResult.innerText = `+Rp ${selisih.toLocaleString('id-ID')} (UNTUNG)`;
        outNote.innerHTML = `Pendapatan lebih besar dari pengeluaran. Keadaan untung adalah <strong>bilangan positif (+)</strong>.`;
      } else if (selisih < 0) {
        outResult.className = 'fin-badge loss';
        outResult.innerText = `-Rp ${Math.abs(selisih).toLocaleString('id-ID')} (RUGI)`;
        outNote.innerHTML = `Pengeluaran lebih besar dari pendapatan. Keadaan rugi adalah <strong>bilangan negatif (-)</strong>.`;
      } else {
        outResult.className = 'fin-badge neutral';
        outResult.innerText = `Rp 0 (IMPAS)`;
        outNote.innerHTML = `Pendapatan dan pengeluaran seimbang (nol).`;
      }
    };

    inPendapatan.addEventListener('input', calcFinance);
    inPengeluaran.addEventListener('input', calcFinance);
    calcFinance();
  }
}

window.MaterialsManager = MaterialsManager;
