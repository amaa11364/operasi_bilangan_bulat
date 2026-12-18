/**
 * KartuMath - Rahasia Aturan Tanda (Sign Rules Center)
 * Mengelola tampilan interaktif aturan tanda untuk Penjumlahan, Pengurangan, Perkalian, dan Pembagian
 * lengkap dengan ilustrasi visual SVG, contoh soal, penjelasan sederhana, dan Lab Uji Tanda.
 */

class SignRulesManager {
  static init() {
    this.container = document.getElementById('signrules-cards-container');
    if (!this.container) return;

    this.activeCategory = 'all';
    this.renderRules();
    this.bindCategoryTabs();
    this.initSignTesterLab();
  }

  static getRulesData() {
    return [
      {
        category: 'add',
        sectionLabel: 'A. Penjumlahan Bilangan Bulat',
        sectionColor: 'green',
        sectionIntro: 'Pada penjumlahan, bayangkan bilangan positif (+) sebagai langkah ke kanan atau keping positif, dan bilangan negatif (-) sebagai langkah ke kiri atau keping negatif.',
        rules: [
          {
            id: 'add-pos-pos',
            formula: 'Positif (+) + Positif (+) = Positif (+)',
            badge: 'Tanda Sama',
            example: '(+4) + (+3) = +7',
            sim: { a: 4, op: '+', b: 3 },
            explain: 'Dua bilangan sama-sama positif berarti melangkah ke kanan terus. Cukup jumlahkan angkanya, dan hasilnya tetap positif (+).',
            visualHtml: this.svgCounters(4, 3, 'add_same_pos')
          },
          {
            id: 'add-neg-neg',
            formula: 'Negatif (-) + Negatif (-) = Negatif (-)',
            badge: 'Tanda Sama',
            example: '(-4) + (-3) = -7',
            sim: { a: -4, op: '+', b: -3 },
            explain: 'Dua bilangan sama-sama negatif berarti bergerak ke kiri lalu ke kiri lagi. Jumlahkan nilainya (4 + 3 = 7), lalu beri tanda negatif (-).',
            visualHtml: this.svgCounters(-4, -3, 'add_same_neg')
          },
          {
            id: 'add-pos-neg',
            formula: 'Positif (+) + Negatif (-) = Selisih Nilai Mutlak',
            badge: 'Tanda Berbeda',
            example: '(-8) + 3 = -5   |   6 + (-2) = +4',
            sim: { a: -8, op: '+', b: 3 },
            explain: 'Jika tanda berbeda, cari selisih nilai mutlaknya (besar dikurangi kecil). Tanda hasil akhir mengikuti bilangan yang nilai mutlaknya paling besar!',
            visualHtml: this.svgZeroPairs(-5, 3)
          }
        ]
      },
      {
        category: 'sub',
        sectionLabel: 'B. Pengurangan Bilangan Bulat',
        sectionColor: 'blue',
        sectionIntro: 'Rahasia utama pengurangan: Mengurangi suatu bilangan sama dengan menjumlahkan dengan lawannya. Khususnya, mengurangi bilangan negatif sama dengan menambahkan bilangan positif: a - (-b) = a + b.',
        highlightBanner: {
          title: 'Aturan Emas Pengurangan Bilangan Negatif',
          text: 'Mengurangi bilangan negatif (-) selalu sama dengan menambahkan bilangan positif (+). Contoh: 5 - (-3) berubah menjadi 5 + 3 = 8!'
        },
        rules: [
          {
            id: 'sub-pos-pos',
            formula: 'Positif (+) - Positif (+)',
            badge: 'Bergerak ke Kiri',
            example: '7 - 4 = 3   |   3 - 7 = -4',
            sim: { a: 3, op: '-', b: 7 },
            explain: 'Mengurangi bilangan positif berarti bergerak ke kiri pada garis bilangan. Jika pengurangnya lebih besar (3 - 7), posisi melewati 0 sehingga hasilnya negatif (-4).',
            visualHtml: this.svgMiniNumberLine(3, -4, '3 - 7 = -4 (ke kiri 7)')
          },
          {
            id: 'sub-neg-pos',
            formula: 'Negatif (-) - Positif (+)',
            badge: 'Makin ke Kiri',
            example: '(-4) - 3 = -7',
            sim: { a: -4, op: '-', b: 3 },
            explain: 'Sudah berada di daerah negatif (-4), lalu dikurangi 3 artinya melangkah 3 satuan lagi ke kiri. Sama dengan (-4) + (-3) = -7.',
            visualHtml: this.svgMiniNumberLine(-4, -7, '-4 - 3 = -7 (ke kiri 3)')
          },
          {
            id: 'sub-pos-neg',
            formula: 'Positif (+) - Negatif (-) = Positif + Positif',
            badge: 'Ubah Jadi Tambah!',
            example: '5 - (-3) = 5 + 3 = 8',
            sim: { a: 5, op: '-', b: -3 },
            explain: 'Mengurangi bilangan negatif sama dengan menambahkan bilangan positif! Dua tanda minus berdekatan (- -) berubah menjadi tambah (+), sehingga bergerak ke kanan.',
            visualHtml: this.svgDoubleMinusTransform(5, 3, 8)
          },
          {
            id: 'sub-neg-neg',
            formula: 'Negatif (-) - Negatif (-) = Negatif + Positif',
            badge: 'Ubah Jadi Tambah!',
            example: '(-6) - (-4) = (-6) + 4 = -2',
            sim: { a: -6, op: '-', b: -4 },
            explain: 'Mengurangi (-4) sama dengan menambah (+4). Dari posisi -6, bergerak ke kanan sebanyak 4 langkah sehingga berhenti di -2.',
            visualHtml: this.svgDoubleMinusTransform(-6, 4, -2)
          }
        ]
      },
      {
        category: 'mul',
        sectionLabel: 'C. Perkalian Bilangan Bulat',
        sectionColor: 'purple',
        sectionIntro: 'Untuk perkalian, hitung hasil kali angkanya terlebih dahulu, lalu tentukan tanda hasilnya: Tanda SAMA menghasilkan POSITIF (+), Tanda BERBEDA menghasilkan NEGATIF (-).',
        rules: [
          {
            id: 'mul-pos-pos',
            formula: 'Positif (+) × Positif (+) = Positif (+)',
            badge: 'Tanda Sama ➔ +',
            example: '(+4) × (+3) = +12',
            sim: { a: 4, op: '×', b: 3 },
            explain: '4 kelompok yang masing-masing bernilai +3 menghasilkan +12. Kedua tanda sama-sama positif sehingga hasilnya positif.',
            visualHtml: this.svgMulGroups(4, 3, 12, 'Positif × Positif')
          },
          {
            id: 'mul-pos-neg',
            formula: 'Positif (+) × Negatif (-) = Negatif (-)',
            badge: 'Tanda Beda ➔ -',
            example: '(+4) × (-3) = -12',
            sim: { a: 4, op: '×', b: -3 },
            explain: '4 kelompok yang masing-masing bernilai -3 (seperti utang 3 sebanyak 4 kali) menghasilkan -12. Tanda berbeda menghasilkan negatif.',
            visualHtml: this.svgMulGroups(4, -3, -12, 'Positif × Negatif')
          },
          {
            id: 'mul-neg-pos',
            formula: 'Negatif (-) × Positif (+) = Negatif (-)',
            badge: 'Tanda Beda ➔ -',
            example: '(-4) × (+3) = -12',
            sim: { a: -4, op: '×', b: 3 },
            explain: 'Tanda negatif di depan membalik arah lompatan +3 sebanyak 4 kali ke arah kiri, sehingga berakhir di -12.',
            visualHtml: this.svgMulGroups(-4, 3, -12, 'Negatif × Positif')
          },
          {
            id: 'mul-neg-neg',
            formula: 'Negatif (-) × Negatif (-) = Positif (+)',
            badge: 'Tanda Sama ➔ +',
            example: '(-4) × (-3) = +12',
            sim: { a: -4, op: '×', b: -3 },
            explain: 'Lawan dari arah negatif adalah arah positif! Dua tanda negatif saling meniadakan (balik arah dua kali), sehingga hasilnya positif +12.',
            visualHtml: this.svgMulGroups(-4, -3, 12, 'Negatif × Negatif')
          }
        ]
      },
      {
        category: 'div',
        sectionLabel: 'D. Pembagian Bilangan Bulat',
        sectionColor: 'coral',
        sectionIntro: 'Kabar baik! Pembagian menggunakan ATURAN TANDA YANG SAMA PERSIS dengan perkalian: Tanda SAMA = Positif (+), Tanda BERBEDA = Negatif (-).',
        rules: [
          {
            id: 'div-pos-pos',
            formula: 'Positif (+) ÷ Positif (+) = Positif (+)',
            badge: 'Tanda Sama ➔ +',
            example: '(+12) ÷ (+3) = +4',
            sim: { a: 12, op: '÷', b: 3 },
            explain: 'Bagilah 12 ÷ 3 = 4. Karena pembilang dan penyebut sama-sama positif (tanda sama), hasilnya positif +4.',
            visualHtml: this.svgDivDiagram('+12', '+3', '+4', true)
          },
          {
            id: 'div-pos-neg',
            formula: 'Positif (+) ÷ Negatif (-) = Negatif (-)',
            badge: 'Tanda Beda ➔ -',
            example: '(+12) ÷ (-3) = -4',
            sim: { a: 12, op: '÷', b: -3 },
            explain: 'Hitung 12 ÷ 3 = 4. Karena satu positif dan satu negatif (tanda berbeda), hasilnya negatif -4.',
            visualHtml: this.svgDivDiagram('+12', '-3', '-4', false)
          },
          {
            id: 'div-neg-pos',
            formula: 'Negatif (-) ÷ Positif (+) = Negatif (-)',
            badge: 'Tanda Beda ➔ -',
            example: '(-12) ÷ (+3) = -4',
            sim: { a: -12, op: '÷', b: 3 },
            explain: 'Utang 12 dibagi rata ke 3 bagian, masing-masing bernilai -4. Tanda berbeda menghasilkan negatif.',
            visualHtml: this.svgDivDiagram('-12', '+3', '-4', false)
          },
          {
            id: 'div-neg-neg',
            formula: 'Negatif (-) ÷ Negatif (-) = Positif (+)',
            badge: 'Tanda Sama ➔ +',
            example: '(-12) ÷ (-3) = +4',
            sim: { a: -12, op: '÷', b: -3 },
            explain: 'Hitung 12 ÷ 3 = 4. Karena keduanya bertanda negatif (tanda sama), hasilnya menjadi positif +4.',
            visualHtml: this.svgDivDiagram('-12', '-3', '+4', true)
          }
        ]
      }
    ];
  }

  static renderRules() {
    const sections = this.getRulesData().filter(sec =>
      this.activeCategory === 'all' || sec.category === this.activeCategory
    );

    let html = '';
    sections.forEach(sec => {
      html += `
        <div class="signrule-section-block theme-${sec.sectionColor}">
          <div class="signrule-section-head">
            <h3>${sec.sectionLabel}</h3>
            <p>${sec.sectionIntro}</p>
          </div>
      `;

      if (sec.highlightBanner) {
        html += `
          <div class="signrule-golden-banner">
            <div class="golden-icon">💡</div>
            <div>
              <strong>${sec.highlightBanner.title}:</strong> ${sec.highlightBanner.text}
            </div>
          </div>
        `;
      }

      html += `<div class="signrule-cards-grid">`;
      sec.rules.forEach(r => {
        html += `
          <div class="signrule-card">
            <div class="signrule-card-top">
              <span class="signrule-badge">${r.badge}</span>
              <button class="btn-try-sim" data-a="${r.sim.a}" data-op="${r.sim.op}" data-b="${r.sim.b}" title="Lihat animasi langkahnya di Simulasi">
                Simulasikan ➔
              </button>
            </div>
            <h4 class="signrule-formula">${r.formula}</h4>
            <div class="signrule-example-pill">Contoh: <strong>${r.example}</strong></div>
            <p class="signrule-explain">${r.explain}</p>
            <div class="signrule-visual-box">${r.visualHtml}</div>
          </div>
        `;
      });
      html += `</div></div>`;
    });

    this.container.innerHTML = html;

    // Bind tombol "Simulasikan"
    this.container.querySelectorAll('.btn-try-sim').forEach(btn => {
      btn.addEventListener('click', () => {
        const a = parseInt(btn.getAttribute('data-a'), 10);
        const op = btn.getAttribute('data-op');
        const b = parseInt(btn.getAttribute('data-b'), 10);
        if (window.app) window.app.navigate('simulasi');
        if (window.StepSimulator) window.StepSimulator.loadOperation(a, op, b, true);
        if (window.soundManager) window.soundManager.playClick();
      });
    });
  }

  static bindCategoryTabs() {
    const tabs = document.querySelectorAll('.signrule-tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.activeCategory = tab.getAttribute('data-cat');
        this.renderRules();
        if (window.soundManager) window.soundManager.playClick();
      });
    });
  }

  /**
   * Laboratorium Interaktif Penguji Kombinasi Tanda
   */
  static initSignTesterLab() {
    const selS1 = document.getElementById('lab-sign-1');
    const selOp = document.getElementById('lab-sign-op');
    const selS2 = document.getElementById('lab-sign-2');
    const outBox = document.getElementById('lab-sign-output');

    if (!selS1 || !selOp || !selS2 || !outBox) return;

    const updateLab = () => {
      const s1 = selS1.value; // '+' or '-'
      const op = selOp.value; // '+', '-', '×', '÷'
      const s2 = selS2.value;

      let resultSign = '';
      let summary = '';
      let example = '';

      if (op === '+' || op === '-') {
        const effectiveS2 = op === '-' ? (s2 === '+' ? '-' : '+') : s2;
        if (op === '-' && s2 === '-') {
          summary = `Mengurangi bilangan negatif sama dengan menambahkan positif! Bentuk (${s1}) - (-) berubah menjadi (${s1}) + (+).`;
        }

        if (s1 === '+' && effectiveS2 === '+') {
          resultSign = 'POSITIF (+)';
          example = op === '+' ? '(+5) + (+3) = +8' : '(+5) - (-3) = 5 + 3 = +8';
          if (!summary) summary = 'Keduanya bergerak ke arah kanan, hasilnya pasti positif (+).';
        } else if (s1 === '-' && effectiveS2 === '-') {
          resultSign = 'NEGATIF (-)';
          example = op === '+' ? '(-5) + (-3) = -8' : '(-5) - (+3) = -8';
          if (!summary) summary = 'Keduanya bergerak ke arah kiri, hasilnya pasti negatif (-).';
        } else {
          resultSign = 'BERGANTUNG NILAI MUTLAK TERBESAR';
          example = op === '+'
            ? (s1 === '+' ? '(+7) + (-4) = +3  atau  (+3) + (-8) = -5' : '(-8) + (+3) = -5  atau  (-2) + (+6) = +4')
            : (s1 === '+' ? '(+7) - (+4) = +3  atau  (+3) - (+8) = -5' : '(-8) - (-3) = -5  atau  (-2) - (-6) = +4');
          if (!summary) {
            summary = 'Karena arah berlawanan, kurangkan nilai mutlaknya dan ikuti tanda bilangan dengan nilai mutlak paling besar.';
          } else {
            summary += ' Karena tanda menjadi berlawanan, hasil mengikuti nilai mutlak terbesar.';
          }
        }
      } else {
        const same = s1 === s2;
        resultSign = same ? 'SELALU POSITIF (+)' : 'SELALU NEGATIF (-)';
        if (op === '×') {
          example = `(${s1}4) × (${s2}3) = ${same ? '+12' : '-12'}`;
        } else {
          example = `(${s1}12) ÷ (${s2}3) = ${same ? '+4' : '-4'}`;
        }
        summary = same
          ? `Tanda SAMA (${s1} dan ${s2}) pada ${op === '×' ? 'perkalian' : 'pembagian'} selalu menghasilkan POSITIF (+).`
          : `Tanda BERBEDA (${s1} dan ${s2}) pada ${op === '×' ? 'perkalian' : 'pembagian'} selalu menghasilkan NEGATIF (-).`;
      }

      const badgeClass = resultSign.includes('POSITIF')
        ? 'pos'
        : (resultSign.includes('NEGATIF') ? 'neg' : 'neutral');

      outBox.innerHTML = `
        <div class="lab-result-badge ${badgeClass}">Hasil Tanda: <strong>${resultSign}</strong></div>
        <p class="lab-result-explain">${summary}</p>
        <div class="lab-result-example">Contoh: <strong>${example}</strong></div>
      `;
    };

    selS1.addEventListener('change', updateLab);
    selOp.addEventListener('change', updateLab);
    selS2.addEventListener('change', updateLab);
    updateLab();
  }

  /* =========================================================
     HELPER ILUSTRASI VISUAL SVG UNTUK SETIAP ATURAN TANDA
     ========================================================= */

  static svgCounters(n1, n2, mode) {
    const isPos = n1 > 0;
    const count1 = Math.abs(n1);
    const count2 = Math.abs(n2);
    const color = isPos ? '#3E8A63' : '#D25C5C';
    const bg = isPos ? '#EDF7F1' : '#FDF2F2';
    const sym = isPos ? '+' : '-';

    let tokens = '';
    for (let i = 0; i < count1; i++) {
      tokens += `<span class="v-token ${isPos ? 'pos' : 'neg'}">${sym}</span>`;
    }
    tokens += `<span class="v-op">+</span>`;
    for (let i = 0; i < count2; i++) {
      tokens += `<span class="v-token ${isPos ? 'pos' : 'neg'}">${sym}</span>`;
    }
    tokens += `<span class="v-op">=</span>`;
    tokens += `<span class="v-res-pill" style="background:${bg}; color:${color}; border-color:${color};">${n1 + n2 > 0 ? '+' + (n1 + n2) : (n1 + n2)} (${count1 + count2} keping ${sym})</span>`;
    return `<div class="visual-tokens-row">${tokens}</div>`;
  }

  static svgZeroPairs(negCount, posCount) {
    let html = `<div class="visual-tokens-row zero-pairs-wrap">`;
    html += `<div class="zp-group">`;
    for (let i = 0; i < Math.abs(negCount); i++) {
      const isCancelled = i < posCount;
      html += `<span class="v-token neg ${isCancelled ? 'paired' : ''}">-</span>`;
    }
    html += `</div>`;
    html += `<div class="zp-group">`;
    for (let i = 0; i < posCount; i++) {
      html += `<span class="v-token pos paired">+</span>`;
    }
    html += `</div>`;
    html += `<div class="zp-caption">3 pasang (+ &amp; -) saling menetralkan (= 0), tersisa <strong>2 keping (-)</strong> ➔ <strong>-2</strong></div>`;
    html += `</div>`;
    return html;
  }

  static svgMiniNumberLine(start, end, caption) {
    const min = Math.min(start, end, 0) - 1;
    const max = Math.max(start, end, 0) + 1;
    const w = 320;
    const h = 76;
    const pad = 22;
    const axisY = 48;
    const getX = (v) => pad + ((v - min) / (max - min)) * (w - pad * 2);
    const xS = getX(start);
    const xE = getX(end);
    const mid = (xS + xE) / 2;
    const isRight = end > start;
    const col = isRight ? '#3E8A63' : '#D25C5C';

    let svg = `<svg viewBox="0 0 ${w} ${h}" class="mini-nl-svg">`;
    svg += `<line x1="${pad - 6}" y1="${axisY}" x2="${w - pad + 6}" y2="${axisY}" stroke="#94A3B8" stroke-width="2"/>`;
    [min + 1, 0, start, end].filter((v, idx, arr) => arr.indexOf(v) === idx).forEach(v => {
      const vx = getX(v);
      svg += `<line x1="${vx}" y1="${axisY - 4}" x2="${vx}" y2="${axisY + 4}" stroke="#475569" stroke-width="1.5"/>`;
      svg += `<text x="${vx}" y="${axisY + 16}" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">${v}</text>`;
    });
    svg += `<path d="M ${xS} ${axisY - 3} Q ${mid} ${axisY - 34} ${xE} ${axisY - 3}" fill="none" stroke="${col}" stroke-width="2.5"/>`;
    svg += `<circle cx="${xE}" cy="${axisY}" r="4.5" fill="#FBBF24" stroke="#B45309" stroke-width="1.5"/>`;
    svg += `<text x="${w / 2}" y="14" text-anchor="middle" font-size="10.5" font-weight="700" fill="${col}">${caption}</text>`;
    svg += `</svg>`;
    return svg;
  }

  static svgDoubleMinusTransform(a, addVal, res) {
    return `
      <div class="transform-visual-flow">
        <span class="tv-chip">${a}</span>
        <span class="tv-flip-box" title="Minus bertemu negatif berubah menjadi tambah">- (-${addVal}) ➔ +${addVal}</span>
        <span class="tv-eq">=</span>
        <span class="tv-res ${res >= 0 ? 'pos' : 'neg'}">${res > 0 ? '+' + res : res}</span>
      </div>
    `;
  }

  static svgMulGroups(a, b, res, label) {
    const sA = a > 0 ? '+' : '-';
    const sB = b > 0 ? '+' : '-';
    const sR = res >= 0 ? '+' : '-';
    return `
      <div class="muldiv-visual-box">
        <div class="md-sign-pill ${sA === '+' ? 'pos' : 'neg'}">${sA}</div>
        <span class="md-op">×</span>
        <div class="md-sign-pill ${sB === '+' ? 'pos' : 'neg'}">${sB}</div>
        <span class="md-op">=</span>
        <div class="md-sign-pill ${sR === '+' ? 'pos' : 'neg'} md-res">${sR}</div>
        <div class="md-caption">${label} ➔ Hasil ${res > 0 ? '+' + res : res}</div>
      </div>
    `;
  }

  static svgDivDiagram(aStr, bStr, resStr, isPos) {
    const sA = aStr.startsWith('+') ? '+' : '-';
    const sB = bStr.startsWith('+') ? '+' : '-';
    return `
      <div class="muldiv-visual-box">
        <div class="md-sign-pill ${sA === '+' ? 'pos' : 'neg'}">${aStr}</div>
        <span class="md-op">÷</span>
        <div class="md-sign-pill ${sB === '+' ? 'pos' : 'neg'}">${bStr}</div>
        <span class="md-op">=</span>
        <div class="md-sign-pill ${isPos ? 'pos' : 'neg'} md-res">${resStr}</div>
        <div class="md-caption">${isPos ? 'Tanda Sama ➔ Positif (+)' : 'Tanda Berbeda ➔ Negatif (-)'}</div>
      </div>
    `;
  }
}

window.SignRulesManager = SignRulesManager;
