/**
 * KartuMath - Interactive Step-by-Step Operation Simulator
 * Visualisasi operasi hitung bilangan bulat langkah demi langkah dengan animasi panah pada garis bilangan.
 */

class StepSimulator {
  static init() {
    this.a = 3;
    this.op = '+';
    this.b = -5;
    this.currentStep = 0; // 0 = belum dimulai, 1..steps.length = langkah aktif
    this.steps = [];
    this.autoPlayTimer = null;
    this.isAutoPlaying = false;
    this.pinAnimFrame = null;

    this.cacheDom();
    if (!this.svgContainer) return;

    this.bindEvents();
    this.buildSimulationData();
    this.render();
  }

  static cacheDom() {
    this.inputA = document.getElementById('sim-input-a');
    this.inputOp = document.getElementById('sim-input-op');
    this.inputB = document.getElementById('sim-input-b');
    this.inputExpr = document.getElementById('sim-expr-input');
    this.btnApplyExpr = document.getElementById('btn-sim-parse-expr');
    this.exprErrorEl = document.getElementById('sim-expr-error');

    this.equationPreviewEl = document.getElementById('sim-equation-preview');
    this.svgContainer = document.getElementById('sim-numberline-canvas');
    this.stepBadgeEl = document.getElementById('sim-step-badge');
    this.activeStepCardEl = document.getElementById('sim-active-step-card');
    this.stepsListEl = document.getElementById('sim-steps-list');

    this.btnStart = document.getElementById('btn-sim-start');
    this.btnPrev = document.getElementById('btn-sim-prev');
    this.btnNext = document.getElementById('btn-sim-next');
    this.btnReset = document.getElementById('btn-sim-reset');
  }

  static bindEvents() {
    const syncFromStructured = () => {
      this.stopAutoPlay();
      let valA = parseInt(this.inputA.value, 10);
      let valB = parseInt(this.inputB.value, 10);
      if (isNaN(valA)) valA = 0;
      if (isNaN(valB)) valB = 0;
      // Batasi rentang agar tetap nyaman divisualisasikan pada garis bilangan
      valA = Math.max(-25, Math.min(25, valA));
      valB = Math.max(-25, Math.min(25, valB));

      this.a = valA;
      this.op = this.inputOp.value;
      this.b = valB;
      this.syncExpressionInput();
      this.currentStep = 0;
      this.buildSimulationData();
      this.render();
    };

    if (this.inputA) this.inputA.addEventListener('change', syncFromStructured);
    if (this.inputOp) this.inputOp.addEventListener('change', syncFromStructured);
    if (this.inputB) this.inputB.addEventListener('change', syncFromStructured);

    // Stepper +/- cepat untuk input A dan B
    document.querySelectorAll('.sim-nudge-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const delta = parseInt(btn.getAttribute('data-delta'), 10);
        const targetEl = document.getElementById(targetId);
        if (!targetEl) return;
        const curr = parseInt(targetEl.value, 10) || 0;
        targetEl.value = Math.max(-25, Math.min(25, curr + delta));
        syncFromStructured();
        if (window.soundManager) window.soundManager.playClick();
      });
    });

    // Parser ekspresi teks bebas
    const handleParseExpr = () => {
      if (!this.inputExpr) return;
      const parsed = this.parseExpression(this.inputExpr.value);
      if (!parsed.valid) {
        if (this.exprErrorEl) {
          this.exprErrorEl.textContent = parsed.error;
          this.exprErrorEl.classList.remove('hidden');
        }
        return;
      }
      if (this.exprErrorEl) this.exprErrorEl.classList.add('hidden');
      this.loadOperation(parsed.a, parsed.op, parsed.b, false);
      if (window.soundManager) window.soundManager.playClick();
    };

    if (this.btnApplyExpr) {
      this.btnApplyExpr.addEventListener('click', handleParseExpr);
    }
    if (this.inputExpr) {
      this.inputExpr.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleParseExpr();
        }
      });
    }

    // Contoh Preset Cepat
    document.querySelectorAll('.sim-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const a = parseInt(btn.getAttribute('data-a'), 10);
        const op = btn.getAttribute('data-op');
        const b = parseInt(btn.getAttribute('data-b'), 10);
        this.loadOperation(a, op, b, true);
        if (window.soundManager) window.soundManager.playClick();
      });
    });

    // Tombol Kontrol Simulasi
    if (this.btnStart) {
      this.btnStart.addEventListener('click', () => {
        if (this.isAutoPlaying) {
          this.stopAutoPlay();
          this.updateButtonsState();
          return;
        }
        if (this.currentStep >= this.steps.length) {
          this.currentStep = 0;
        }
        this.startAutoPlay();
        if (window.soundManager) window.soundManager.playClick();
      });
    }

    if (this.btnNext) {
      this.btnNext.addEventListener('click', () => {
        this.stopAutoPlay();
        if (this.currentStep < this.steps.length) {
          this.currentStep++;
          this.render(true);
          if (window.soundManager) window.soundManager.playCardFlip();
        }
      });
    }

    if (this.btnPrev) {
      this.btnPrev.addEventListener('click', () => {
        this.stopAutoPlay();
        if (this.currentStep > 0) {
          this.currentStep--;
          this.render(false);
          if (window.soundManager) window.soundManager.playClick();
        }
      });
    }

    if (this.btnReset) {
      this.btnReset.addEventListener('click', () => {
        this.stopAutoPlay();
        this.currentStep = 0;
        this.render(false);
        if (window.soundManager) window.soundManager.playClick();
      });
    }
  }

  /**
   * Memuat operasi tertentu ke simulator (juga bisa dipanggil dari halaman Aturan Tanda)
   */
  static loadOperation(a, op, b, autoStart = false) {
    this.stopAutoPlay();
    this.a = Math.max(-25, Math.min(25, a));
    this.op = op;
    this.b = Math.max(-25, Math.min(25, b));

    if (this.inputA) this.inputA.value = this.a;
    if (this.inputOp) this.inputOp.value = this.op;
    if (this.inputB) this.inputB.value = this.b;
    if (this.exprErrorEl) this.exprErrorEl.classList.add('hidden');

    this.syncExpressionInput();
    this.currentStep = 0;
    this.buildSimulationData();
    this.render(false);

    if (autoStart) {
      this.startAutoPlay();
    }
  }

  static syncExpressionInput() {
    if (!this.inputExpr) return;
    const bStr = this.b < 0 ? `(${this.b})` : `${this.b}`;
    this.inputExpr.value = `${this.a} ${this.op} ${bStr}`;
  }

  static parseExpression(raw) {
    if (!raw || !raw.trim()) {
      return { valid: false, error: 'Masukkan operasi matematika, misalnya: 3 + (-5) atau 5 - (-3).' };
    }
    // Bersihkan spasi dan normalisasi simbol
    let cleaned = raw.trim()
      .replace(/\s+/g, '')
      .replace(/[xX*]/g, '×')
      .replace(/[/:]/g, '÷')
      .replace(/−/g, '-');

    // Cocokkan pola: (angka1) (operator) (angka2) dengan kurung opsional
    const match = cleaned.match(/^\(?([+-]?\d+)\)?([+\-×÷])\(?([+-]?\d+)\)?$/);
    if (!match) {
      return {
        valid: false,
        error: 'Format belum dikenali. Gunakan format dua bilangan, contoh: 3 + (-5), -8 + 3, 5 - (-3), -4 × 2, atau -12 ÷ 3.'
      };
    }

    const a = parseInt(match[1], 10);
    const op = match[2];
    const b = parseInt(match[3], 10);

    if (Math.abs(a) > 25 || Math.abs(b) > 25) {
      return { valid: false, error: 'Gunakan bilangan antara -25 hingga 25 agar garis bilangan tetap jelas.' };
    }
    if (op === '÷' && b === 0) {
      return { valid: false, error: 'Pembagian dengan 0 tidak terdefinisi dalam matematika. Ubah pembagi menjadi bilangan selain 0.' };
    }

    return { valid: true, a, op, b };
  }

  static startAutoPlay() {
    this.stopAutoPlay();
    this.isAutoPlaying = true;

    // Jika di step 0, langsung lompat ke step 1
    if (this.currentStep === 0) {
      this.currentStep = 1;
      this.render(true);
      if (window.soundManager) window.soundManager.playCardFlip();
    }

    this.updateButtonsState();

    this.autoPlayTimer = setInterval(() => {
      if (this.currentStep < this.steps.length) {
        this.currentStep++;
        this.render(true);
        if (this.currentStep === this.steps.length) {
          if (window.soundManager) window.soundManager.playCorrect();
          this.stopAutoPlay();
        } else {
          if (window.soundManager) window.soundManager.playCardFlip();
        }
      } else {
        this.stopAutoPlay();
      }
    }, 1500);
  }

  static stopAutoPlay() {
    if (this.autoPlayTimer) {
      clearInterval(this.autoPlayTimer);
      this.autoPlayTimer = null;
    }
    this.isAutoPlaying = false;
    this.updateButtonsState();
  }

  static formatSigned(n) {
    return n < 0 ? `(${n})` : `${n}`;
  }

  static formatEqResult(n) {
    if (Number.isInteger(n)) return `${n}`;
    return n.toFixed(2).replace(/\.?0+$/, '');
  }

  /**
   * Menyusun langkah-langkah pedagogis dan metadata visual garis bilangan
   */
  static buildSimulationData() {
    const a = this.a;
    const op = this.op;
    const b = this.b;
    const absA = Math.abs(a);
    const absB = Math.abs(b);
    const bDisplay = b < 0 ? `(${b})` : `${b}`;

    if (op === '÷' && b === 0) {
      this.result = null;
      this.steps = [
        {
          title: 'Pembagian dengan Nol Tidak Terdefinisi',
          desc: `Kita tidak dapat membagi bilangan ${a} dengan 0 karena tidak ada bilangan yang jika dikalikan 0 menghasilkan ${a !== 0 ? a : 'nilai unik'}.`,
          pinPos: a,
          showStartArc: false,
          directionHint: null,
          showMoveArc: false,
          highlightResult: false
        }
      ];
      return;
    }

    if (op === '+') {
      const res = a + b;
      this.result = res;
      const dirWord = b > 0 ? 'kanan' : (b < 0 ? 'kiri' : 'tetap di tempat');
      const signMeaning = b > 0
        ? `Karena menambahkan bilangan positif (${b}), bergerak ke kanan.`
        : (b < 0
          ? `Karena menambahkan bilangan negatif (${b}), bergerak ke kiri.`
          : `Karena menambahkan 0, posisi tidak berpindah.`);

      this.steps = [
        {
          title: 'Posisi Awal',
          desc: `Posisi awal berada di angka <strong>${a}</strong>.`,
          pinPos: a,
          showStartArc: a !== 0,
          directionHint: null,
          showMoveArc: false,
          highlightResult: false
        },
        {
          title: 'Tentukan Arah Pergerakan',
          desc: signMeaning,
          pinPos: a,
          showStartArc: a !== 0,
          directionHint: b === 0 ? 'stay' : (b > 0 ? 'right' : 'left'),
          directionText: b === 0 ? 'Diam (0 langkah)' : (b > 0 ? 'Arah: KE KANAN (+)' : 'Arah: KE KIRI (-)'),
          showMoveArc: false,
          highlightResult: false
        },
        {
          title: 'Bergerak pada Garis Bilangan',
          desc: b === 0
            ? `Bergerak sebanyak 0 langkah (tetap di angka ${a}).`
            : `Bergerak ke ${dirWord} sebanyak <strong>${absB} langkah</strong> dari ${a} menuju ${res}.`,
          pinPos: res,
          showStartArc: a !== 0,
          directionHint: b === 0 ? 'stay' : (b > 0 ? 'right' : 'left'),
          showMoveArc: true,
          animateMove: true,
          moveFrom: a,
          moveTo: res,
          stepCount: absB,
          highlightResult: false
        },
        {
          title: 'Posisi Akhir',
          desc: `Posisi akhir berada di angka <strong>${res}</strong>.`,
          pinPos: res,
          showStartArc: a !== 0,
          showMoveArc: true,
          moveFrom: a,
          moveTo: res,
          stepCount: absB,
          highlightResult: true
        },
        {
          title: 'Kesimpulan',
          desc: `Kesimpulan: <strong>${a} + ${bDisplay} = ${res}</strong>.`,
          pinPos: res,
          showStartArc: a !== 0,
          showMoveArc: true,
          moveFrom: a,
          moveTo: res,
          stepCount: absB,
          highlightResult: true,
          isConclusion: true
        }
      ];
    } else if (op === '-') {
      const res = a - b;
      this.result = res;
      const effectiveDelta = -b;
      const dirWord = effectiveDelta > 0 ? 'kanan' : (effectiveDelta < 0 ? 'kiri' : 'tetap');

      let dirDesc = '';
      if (b < 0) {
        dirDesc = `Karena mengurangi bilangan negatif (${b}) sama dengan menambahkan bilangan positif (+${absB}), bergerak ke <strong>kanan</strong>.`;
      } else if (b > 0) {
        dirDesc = `Karena mengurangi bilangan positif (${b}), bergerak ke <strong>kiri</strong>.`;
      } else {
        dirDesc = `Karena mengurangi 0, posisi tetap di tempat.`;
      }

      this.steps = [
        {
          title: 'Posisi Awal',
          desc: `Posisi awal berada di angka <strong>${a}</strong>.`,
          pinPos: a,
          showStartArc: a !== 0,
          directionHint: null,
          showMoveArc: false,
          highlightResult: false
        },
        {
          title: b < 0 ? 'Ubah Tanda & Tentukan Arah' : 'Tentukan Arah Pergerakan',
          desc: dirDesc,
          pinPos: a,
          showStartArc: a !== 0,
          directionHint: effectiveDelta === 0 ? 'stay' : (effectiveDelta > 0 ? 'right' : 'left'),
          directionText: b < 0 ? `- (${b}) = +${absB} ➔ KE KANAN` : (b > 0 ? `Kurang ${b} ➔ KE KIRI` : 'Diam (0 langkah)'),
          showMoveArc: false,
          highlightResult: false
        },
        {
          title: 'Bergerak pada Garis Bilangan',
          desc: effectiveDelta === 0
            ? `Bergerak 0 langkah (tetap di ${a}).`
            : `Bergerak ke ${dirWord} sebanyak <strong>${absB} langkah</strong> dari ${a} menuju ${res}.`,
          pinPos: res,
          showStartArc: a !== 0,
          directionHint: effectiveDelta === 0 ? 'stay' : (effectiveDelta > 0 ? 'right' : 'left'),
          showMoveArc: true,
          animateMove: true,
          moveFrom: a,
          moveTo: res,
          stepCount: absB,
          highlightResult: false
        },
        {
          title: 'Posisi Akhir',
          desc: `Posisi akhir berada di angka <strong>${res}</strong>.`,
          pinPos: res,
          showStartArc: a !== 0,
          showMoveArc: true,
          moveFrom: a,
          moveTo: res,
          stepCount: absB,
          highlightResult: true
        },
        {
          title: 'Kesimpulan',
          desc: b < 0
            ? `Kesimpulan: <strong>${a} - (${b}) = ${a} + ${absB} = ${res}</strong>.`
            : `Kesimpulan: <strong>${a} - ${b} = ${res}</strong>.`,
          pinPos: res,
          showStartArc: a !== 0,
          showMoveArc: true,
          moveFrom: a,
          moveTo: res,
          stepCount: absB,
          highlightResult: true,
          isConclusion: true
        }
      ];
    } else if (op === '×') {
      const res = a * b;
      this.result = res;
      const sameSign = (a > 0 && b > 0) || (a < 0 && b < 0);
      const zeroCase = a === 0 || b === 0;
      const repeatCount = absA;
      const jumpSize = zeroCase ? 0 : (res >= 0 ? absB : -absB);

      let signExplain = '';
      if (zeroCase) {
        signExplain = 'Bilangan berapa pun jika dikalikan 0 hasilnya selalu 0.';
      } else if (a > 0 && b > 0) {
        signExplain = `Positif × Positif = <strong>Positif</strong>. Lompatan ke kanan sebesar ${absB} dilakukan ${absA} kali.`;
      } else if (a > 0 && b < 0) {
        signExplain = `Positif × Negatif = <strong>Negatif</strong>. Lompatan ke kiri sebesar ${absB} dilakukan ${absA} kali.`;
      } else if (a < 0 && b > 0) {
        signExplain = `Negatif × Positif = <strong>Negatif</strong>. Tanda negatif di depan membalik arah lompatan ke kiri sebesar ${absB} sebanyak ${absA} kali.`;
      } else {
        signExplain = `Negatif × Negatif = <strong>Positif</strong>. Dua tanda negatif saling membalik arah sehingga bergerak ke kanan sebesar ${absB} sebanyak ${absA} kali.`;
      }

      this.steps = [
        {
          title: 'Mulai dari Titik Pusat (0)',
          desc: `Untuk perkalian <strong>${a} × ${bDisplay}</strong>, kita mulai dari titik <strong>0</strong> pada garis bilangan.`,
          pinPos: 0,
          showStartArc: false,
          directionHint: null,
          showMultiArcs: false,
          highlightResult: false
        },
        {
          title: 'Aturan Tanda & Arah Lompatan',
          desc: signExplain,
          pinPos: 0,
          showStartArc: false,
          directionHint: zeroCase ? 'stay' : (res > 0 ? 'right' : 'left'),
          directionText: zeroCase ? 'Hasil = 0' : (res > 0 ? 'Arah: KE KANAN (+)' : 'Arah: KE KIRI (-)'),
          showMultiArcs: false,
          highlightResult: false
        },
        {
          title: 'Lakukan Lompatan Berulang',
          desc: zeroCase
            ? `Tidak ada perpindahan karena faktor pengali 0.`
            : `Melompat sebanyak <strong>${repeatCount} kali</strong>, masing-masing sejauh <strong>${absB} satuan</strong> ke ${res >= 0 ? 'kanan' : 'kiri'}.`,
          pinPos: res,
          showMultiArcs: true,
          animateMove: true,
          repeatCount,
          jumpSize,
          moveFrom: 0,
          moveTo: res,
          highlightResult: false
        },
        {
          title: 'Posisi Akhir',
          desc: `Posisi akhir berada di angka <strong>${res}</strong>.`,
          pinPos: res,
          showMultiArcs: true,
          repeatCount,
          jumpSize,
          moveFrom: 0,
          moveTo: res,
          highlightResult: true
        },
        {
          title: 'Kesimpulan',
          desc: `Kesimpulan: <strong>${a} × ${bDisplay} = ${res}</strong>.`,
          pinPos: res,
          showMultiArcs: true,
          repeatCount,
          jumpSize,
          moveFrom: 0,
          moveTo: res,
          highlightResult: true,
          isConclusion: true
        }
      ];
    } else if (op === '÷') {
      const rawRes = a / b;
      const isExact = Number.isInteger(rawRes);
      const res = isExact ? rawRes : Number(rawRes.toFixed(2));
      this.result = res;
      const sameSign = (a > 0 && b > 0) || (a < 0 && b < 0);
      const absRes = Math.abs(res);

      let signExplain = '';
      if (a === 0) {
        signExplain = 'Nol dibagi bilangan selain nol hasilnya selalu 0.';
      } else if (sameSign) {
        signExplain = `Dua bilangan bertanda <strong>sama</strong> (${a > 0 ? 'positif ÷ positif' : 'negatif ÷ negatif'}) menghasilkan bilangan <strong>positif (+)</strong>.`;
      } else {
        signExplain = `Dua bilangan bertanda <strong>berbeda</strong> (${a > 0 ? 'positif ÷ negatif' : 'negatif ÷ positif'}) menghasilkan bilangan <strong>negatif (-)</strong>.`;
      }

      this.steps = [
        {
          title: 'Identifikasi Bilangan yang Dibagi',
          desc: `Nilai yang akan dibagi adalah <strong>${a}</strong> (berjarak ${absA} satuan dari 0).`,
          pinPos: a,
          showStartArc: a !== 0,
          directionHint: null,
          highlightResult: false
        },
        {
          title: 'Aturan Tanda Pembagian',
          desc: signExplain,
          pinPos: a,
          showStartArc: a !== 0,
          directionHint: a === 0 ? 'stay' : (res > 0 ? 'right' : 'left'),
          directionText: a === 0 ? 'Hasil = 0' : (res > 0 ? 'Tanda Hasil: POSITIF (+)' : 'Tanda Hasil: NEGATIF (-)'),
          highlightResult: false
        },
        {
          title: 'Hitung Besar Pembagian',
          desc: isExact
            ? `Membagi ${absA} menjadi kelompok berukuran ${absB} menghasilkan <strong>${absRes} kelompok</strong> (${absA} ÷ ${absB} = ${absRes}).`
            : `${absA} ÷ ${absB} = ${absRes}. Dengan aturan tanda, nilainya menjadi ${res}.`,
          pinPos: res,
          showStartArc: false,
          showDivArc: true,
          animateMove: true,
          moveFrom: 0,
          moveTo: res,
          highlightResult: false
        },
        {
          title: 'Posisi Hasil Bagi',
          desc: `Nilai hasil pembagian terletak di angka <strong>${res}</strong> pada garis bilangan.`,
          pinPos: res,
          showDivArc: true,
          moveFrom: 0,
          moveTo: res,
          highlightResult: true
        },
        {
          title: 'Kesimpulan',
          desc: `Kesimpulan: <strong>${a} ÷ ${bDisplay} = ${res}</strong>.`,
          pinPos: res,
          showDivArc: true,
          moveFrom: 0,
          moveTo: res,
          highlightResult: true,
          isConclusion: true
        }
      ];
    }
  }

  static render(animate = false) {
    this.renderEquationHeader();
    this.renderStepsList();
    this.renderStepLine(animate);
    this.updateButtonsState();
  }

  static renderEquationHeader() {
    if (!this.equationPreviewEl) return;
    const bStr = this.b < 0 ? `(${this.b})` : `${this.b}`;
    const showAns = this.currentStep >= this.steps.length && this.result !== null;
    const resStr = this.result === null ? 'Tak Terdefinisi' : this.formatEqResult(this.result);

    this.equationPreviewEl.innerHTML = `
      <span class="sim-eq-num ${this.a >= 0 ? 'pos' : 'neg'}">${this.a}</span>
      <span class="sim-eq-op">${this.op}</span>
      <span class="sim-eq-num ${this.b >= 0 ? 'pos' : 'neg'}">${bStr}</span>
      <span class="sim-eq-eq">=</span>
      <span class="sim-eq-res ${showAns ? 'revealed' : ''}">${showAns ? resStr : '?'}</span>
    `;
  }

  static renderStepsList() {
    if (!this.stepsListEl || !this.activeStepCardEl || !this.stepBadgeEl) return;

    const total = this.steps.length;
    if (this.currentStep === 0) {
      this.stepBadgeEl.textContent = `Siap Simulasi (0 / ${total})`;
      this.activeStepCardEl.innerHTML = `
        <div class="sim-active-badge">Siap Dimulai</div>
        <h4>Tekan "Mulai Simulasi" atau "Langkah Berikutnya"</h4>
        <p>Kamu juga bisa mengganti angka positif atau negatif di atas untuk melihat bagaimana panah bergerak di garis bilangan.</p>
      `;
    } else {
      const stepObj = this.steps[this.currentStep - 1];
      this.stepBadgeEl.textContent = `Langkah ${this.currentStep} dari ${total}`;
      this.activeStepCardEl.innerHTML = `
        <div class="sim-active-badge ${stepObj.isConclusion ? 'conclusion' : ''}">Langkah ${this.currentStep}: ${stepObj.title}</div>
        <h4>${stepObj.title}</h4>
        <p>${stepObj.desc}</p>
      `;
    }

    let listHtml = '';
    this.steps.forEach((st, idx) => {
      const stepNum = idx + 1;
      let statusClass = 'pending';
      if (stepNum < this.currentStep) statusClass = 'done';
      else if (stepNum === this.currentStep) statusClass = 'active';

      listHtml += `
        <div class="sim-step-item ${statusClass}" data-step-jump="${stepNum}">
          <div class="sim-step-num">${stepNum < this.currentStep ? '✓' : stepNum}</div>
          <div class="sim-step-text">
            <div class="sim-step-title">${st.title}</div>
            <div class="sim-step-desc">${st.desc}</div>
          </div>
        </div>
      `;
    });

    this.stepsListEl.innerHTML = listHtml;

    // Izinkan klik langsung pada daftar langkah untuk lompat ke langkah tersebut
    this.stepsListEl.querySelectorAll('.sim-step-item').forEach(item => {
      item.addEventListener('click', () => {
        this.stopAutoPlay();
        this.currentStep = parseInt(item.getAttribute('data-step-jump'), 10);
        this.render(true);
        if (window.soundManager) window.soundManager.playClick();
      });
    });
  }

  static updateButtonsState() {
    const total = this.steps.length;
    if (this.btnPrev) this.btnPrev.disabled = this.currentStep <= 0;
    if (this.btnNext) this.btnNext.disabled = this.currentStep >= total;
    if (this.btnStart) {
      if (this.isAutoPlaying) {
        this.btnStart.innerHTML = `
          <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
          <span>Jeda Simulasi</span>
        `;
      } else if (this.currentStep >= total) {
        this.btnStart.innerHTML = `
          <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
          <span>Putar Ulang Otomatis</span>
        `;
      } else {
        this.btnStart.innerHTML = `
          <svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
          <span>Mulai Simulasi</span>
        `;
      }
    }
  }

  /**
   * Render SVG Garis Bilangan Simulasi dengan animasi panah & pin
   */
  static renderStepLine(animate = false) {
    if (!this.svgContainer) return;

    const stepObj = this.currentStep > 0 ? this.steps[this.currentStep - 1] : {
      pinPos: 0,
      showStartArc: false,
      showMoveArc: false,
      highlightResult: false
    };

    const resVal = this.result !== null ? this.result : 0;
    const points = [0, this.a, resVal];
    let minVal = Math.min(...points) - 2;
    let maxVal = Math.max(...points) + 2;
    minVal = Math.min(minVal, -8);
    maxVal = Math.max(maxVal, 8);

    const totalUnits = maxVal - minVal;
    const svgWidth = 760;
    const svgHeight = 205;
    const paddingX = 48;
    const axisY = 128;
    const usableWidth = svgWidth - paddingX * 2;
    const getX = (v) => paddingX + ((v - minVal) / totalUnits) * usableWidth;

    let svg = `<svg viewBox="0 0 ${svgWidth} ${svgHeight}" class="sim-nl-svg" xmlns="http://www.w3.org/2000/svg">`;
    svg += `
      <defs>
        <marker id="simArrowGreen" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
          <path d="M0,0 L0,7 L7,3.5 z" fill="#3E8A63" />
        </marker>
        <marker id="simArrowRed" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
          <path d="M0,0 L0,7 L7,3.5 z" fill="#D25C5C" />
        </marker>
        <marker id="simArrowBlue" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
          <path d="M0,0 L0,7 L7,3.5 z" fill="#4F7B9E" />
        </marker>
      </defs>
    `;

    // Sumbu utama
    svg += `<line x1="${paddingX - 18}" y1="${axisY}" x2="${svgWidth - paddingX + 18}" y2="${axisY}" stroke="#94A3B8" stroke-width="3.2" stroke-linecap="round"/>`;
    svg += `<polygon points="${paddingX - 22},${axisY} ${paddingX - 10},${axisY - 5} ${paddingX - 10},${axisY + 5}" fill="#94A3B8"/>`;
    svg += `<polygon points="${svgWidth - paddingX + 22},${axisY} ${svgWidth - paddingX + 10},${axisY - 5} ${svgWidth - paddingX + 10},${axisY + 5}" fill="#94A3B8"/>`;

    // Zona warna lembut di bawah garis
    const zeroX = getX(0);
    svg += `<rect x="${paddingX}" y="${axisY + 2}" width="${Math.max(0, zeroX - paddingX)}" height="4" fill="#FCE8E8" rx="2"/>`;
    svg += `<rect x="${zeroX}" y="${axisY + 2}" width="${Math.max(0, svgWidth - paddingX - zeroX)}" height="4" fill="#E3F5EB" rx="2"/>`;

    // Ticks & angka (atur interval label jika rentang lebar)
    const labelStep = totalUnits > 26 ? 2 : 1;
    for (let i = minVal; i <= maxVal; i++) {
      const x = getX(i);
      const isZero = i === 0;
      const isStart = this.currentStep >= 1 && i === this.a;
      const isRes = stepObj.highlightResult && i === resVal;

      const tickH = isZero ? 13 : 7;
      svg += `<line x1="${x}" y1="${axisY - tickH}" x2="${x}" y2="${axisY + tickH}" stroke="${isZero ? '#0F172A' : '#94A3B8'}" stroke-width="${isZero ? 2.5 : 1.5}"/>`;

      if (i % labelStep === 0 || isZero || isStart || isRes) {
        const txtColor = isRes ? '#B45309' : (isZero ? '#0F172A' : (i > 0 ? '#23693F' : '#A13430'));
        const fontSize = (isZero || isRes) ? 12.5 : 11;
        const fontWeight = (isZero || isRes || isStart) ? 800 : 600;
        svg += `<text x="${x}" y="${axisY + 28}" text-anchor="middle" font-size="${fontSize}" font-weight="${fontWeight}" fill="${txtColor}" font-family="Plus Jakarta Sans, sans-serif">${i}</text>`;
      }
    }

    // 1. Busur posisi awal (0 -> a)
    if (stepObj.showStartArc && this.a !== 0) {
      const x0 = getX(0);
      const xa = getX(this.a);
      const mid1 = (x0 + xa) / 2;
      const arc1Y = axisY - 38;
      const isPos = this.a > 0;
      const col = isPos ? '#3E8A63' : '#D25C5C';
      const marker = isPos ? 'url(#simArrowGreen)' : 'url(#simArrowRed)';
      const animClass = (animate && this.currentStep === 1) ? 'sim-arrow-animate' : '';

      svg += `<path d="M ${x0} ${axisY - 6} Q ${mid1} ${arc1Y} ${xa} ${axisY - 6}" fill="none" stroke="${col}" stroke-width="2.5" stroke-dasharray="5,3" marker-end="${marker}" class="${animClass}" />`;
      svg += `<rect x="${mid1 - 36}" y="${arc1Y - 12}" width="72" height="18" rx="6" fill="#FFFFFF" stroke="${col}" stroke-width="1"/>`;
      svg += `<text x="${mid1}" y="${arc1Y + 1}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${col}">Awal: ${this.a}</text>`;
    }

    // Titik posisi awal ditandai jelas
    if (this.currentStep >= 1) {
      const xa = getX(this.a);
      svg += `<circle cx="${xa}" cy="${axisY}" r="5" fill="#4F7B9E" stroke="#FFFFFF" stroke-width="2"/>`;
    }

    // 2. Petunjuk Arah (Step 2)
    if (stepObj.directionHint && stepObj.directionHint !== 'stay' && !stepObj.showMoveArc && !stepObj.showMultiArcs && !stepObj.showDivArc) {
      const basePos = (this.op === '×' || this.op === '÷') && this.op === '×' ? 0 : this.a;
      const bx = getX(basePos);
      const isRight = stepObj.directionHint === 'right';
      const dirX2 = isRight ? Math.min(svgWidth - paddingX, bx + 95) : Math.max(paddingX, bx - 95);
      const col = isRight ? '#3E8A63' : '#D25C5C';
      const marker = isRight ? 'url(#simArrowGreen)' : 'url(#simArrowRed)';

      svg += `<line x1="${bx}" y1="${axisY - 26}" x2="${dirX2}" y2="${axisY - 26}" stroke="${col}" stroke-width="3.5" marker-end="${marker}" class="sim-arrow-animate" />`;
      const labelX = (bx + dirX2) / 2;
      svg += `<rect x="${labelX - 75}" y="${axisY - 62}" width="150" height="22" rx="8" fill="${isRight ? '#EDF7F1' : '#FDF2F2'}" stroke="${col}" stroke-width="1.2"/>`;
      svg += `<text x="${labelX}" y="${axisY - 47}" text-anchor="middle" font-size="11" font-weight="800" fill="${col}">${stepObj.directionText}</text>`;
    }

    // 3a. Panah Pergerakan Penjumlahan / Pengurangan
    if (stepObj.showMoveArc && stepObj.moveFrom !== stepObj.moveTo) {
      const xFrom = getX(stepObj.moveFrom);
      const xTo = getX(stepObj.moveTo);
      const isRight = xTo > xFrom;
      const col = isRight ? '#3E8A63' : '#D25C5C';
      const marker = isRight ? 'url(#simArrowGreen)' : 'url(#simArrowRed)';

      // Gambar lompatan satuan kecil jika <= 10 langkah
      const stepsAbs = Math.abs(stepObj.moveTo - stepObj.moveFrom);
      if (stepsAbs <= 10) {
        const dir = isRight ? 1 : -1;
        for (let s = 0; s < stepsAbs; s++) {
          const sx1 = getX(stepObj.moveFrom + s * dir);
          const sx2 = getX(stepObj.moveFrom + (s + 1) * dir);
          const smid = (sx1 + sx2) / 2;
          svg += `<path d="M ${sx1} ${axisY - 4} Q ${smid} ${axisY - 22} ${sx2} ${axisY - 4}" fill="none" stroke="${col}" stroke-width="1.6" opacity="0.55" />`;
        }
      }

      // Panah busur utama besar
      const midMain = (xFrom + xTo) / 2;
      const arcTop = axisY - 76;
      const animClass = (animate && stepObj.animateMove) ? 'sim-arrow-animate' : '';
      svg += `<path d="M ${xFrom} ${axisY - 8} Q ${midMain} ${arcTop} ${xTo} ${axisY - 8}" fill="none" stroke="${col}" stroke-width="3.5" marker-end="${marker}" class="${animClass}" />`;

      const badgeTxt = `${isRight ? '→ Kanan' : '← Kiri'} ${stepsAbs} langkah`;
      svg += `<rect x="${midMain - 62}" y="${arcTop - 10}" width="124" height="22" rx="8" fill="${isRight ? '#EDF7F1' : '#FDF2F2'}" stroke="${col}" stroke-width="1.2"/>`;
      svg += `<text x="${midMain}" y="${arcTop + 5}" text-anchor="middle" font-size="11" font-weight="800" fill="${col}">${badgeTxt}</text>`;
    }

    // 3b. Panah Lompatan Berulang untuk Perkalian
    if (stepObj.showMultiArcs && stepObj.repeatCount > 0 && stepObj.jumpSize !== 0) {
      const isRight = stepObj.jumpSize > 0;
      const col = isRight ? '#3E8A63' : '#D25C5C';
      const marker = isRight ? 'url(#simArrowGreen)' : 'url(#simArrowRed)';
      const drawCount = Math.min(stepObj.repeatCount, 12);

      for (let i = 0; i < drawCount; i++) {
        const val1 = i * stepObj.jumpSize;
        const val2 = (i + 1) * stepObj.jumpSize;
        const x1 = getX(val1);
        const x2 = getX(val2);
        const mid = (x1 + x2) / 2;
        const animClass = (animate && stepObj.animateMove) ? 'sim-arrow-animate' : '';
        svg += `<path d="M ${x1} ${axisY - 5} Q ${mid} ${axisY - 46} ${x2} ${axisY - 5}" fill="none" stroke="${col}" stroke-width="2.6" marker-end="${marker}" class="${animClass}" />`;
      }
      if (stepObj.repeatCount > 12) {
        const x0 = getX(0);
        const xr = getX(resVal);
        const mid = (x0 + xr) / 2;
        svg += `<path d="M ${x0} ${axisY - 8} Q ${mid} ${axisY - 68} ${xr} ${axisY - 8}" fill="none" stroke="${col}" stroke-width="3.2" marker-end="${marker}" />`;
      }
      const xMidAll = (getX(0) + getX(resVal)) / 2;
      svg += `<rect x="${xMidAll - 70}" y="${axisY - 76}" width="140" height="22" rx="8" fill="#EFF5FA" stroke="#4F7B9E" stroke-width="1.2"/>`;
      svg += `<text x="${xMidAll}" y="${axisY - 61}" text-anchor="middle" font-size="11" font-weight="800" fill="#28547E">${stepObj.repeatCount} × lompatan (${Math.abs(stepObj.jumpSize)})</text>`;
    }

    // 3c. Panah Visual Pembagian
    if (stepObj.showDivArc && this.result !== null) {
      const x0 = getX(0);
      const xr = getX(resVal);
      const isRight = resVal >= 0;
      const col = isRight ? '#3E8A63' : '#D25C5C';
      const marker = isRight ? 'url(#simArrowGreen)' : 'url(#simArrowRed)';
      if (resVal !== 0) {
        const mid = (x0 + xr) / 2;
        const animClass = (animate && stepObj.animateMove) ? 'sim-arrow-animate' : '';
        svg += `<path d="M ${x0} ${axisY - 6} Q ${mid} ${axisY - 58} ${xr} ${axisY - 6}" fill="none" stroke="${col}" stroke-width="3.2" marker-end="${marker}" class="${animClass}" />`;
        svg += `<rect x="${mid - 64}" y="${axisY - 72}" width="128" height="22" rx="8" fill="#EFF5FA" stroke="#4F7B9E" stroke-width="1.2"/>`;
        svg += `<text x="${mid}" y="${axisY - 57}" text-anchor="middle" font-size="11" font-weight="800" fill="#28547E">Hasil Bagi = ${this.formatEqResult(resVal)}</text>`;
      }
    }

    // 4. Sorotan Posisi Akhir
    if (stepObj.highlightResult && this.result !== null) {
      const xr = getX(resVal);
      svg += `<circle cx="${xr}" cy="${axisY}" r="12" fill="rgba(251, 191, 36, 0.35)" />`;
      svg += `<circle cx="${xr}" cy="${axisY}" r="7" fill="#FBBF24" stroke="#D97706" stroke-width="2.2" />`;
    }

    // 5. Pin Penunjuk Aktif (Animated smoothly)
    const targetPinX = getX(stepObj.pinPos !== undefined ? stepObj.pinPos : 0);
    const pinLabel = stepObj.pinPos !== undefined ? this.formatEqResult(stepObj.pinPos) : '0';
    svg += `
      <g id="sim-active-pin" transform="translate(${targetPinX}, ${axisY + 46})">
        <polygon points="-6,0 6,0 0,-10" fill="#1E293B" />
        <rect x="-24" y="0" width="48" height="22" rx="7" fill="#1E293B" />
        <text x="0" y="15" text-anchor="middle" font-size="11.5" font-weight="800" fill="#FFFFFF">${pinLabel}</text>
      </g>
    `;

    svg += `</svg>`;
    this.svgContainer.innerHTML = svg;
  }
}

window.StepSimulator = StepSimulator;
