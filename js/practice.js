/**
 * KartuMath - Interactive Individual Practice & Misconception Feedback
 * Menyediakan latihan soal mandiri dengan variasi tingkat kesulitan (Mudah, Sedang, Sulit),
 * format Pilihan Ganda & Isian Jawaban, pengacakan soal (32+ bank soal),
 * deteksi miskonsepsi edukatif, dan pembahasan langkah demi langkah.
 */

class PracticeManager {
  static init() {
    this.viewEl = document.getElementById('view-latihan');
    if (!this.viewEl) return;

    this.setupPanel = document.getElementById('practice-setup-panel');
    this.quizPanel = document.getElementById('practice-quiz-panel');
    this.resultPanel = document.getElementById('practice-result-panel');

    this.difficulty = 'all';
    this.questionCount = 10;
    this.questions = [];
    this.currentIndex = 0;
    this.answers = []; // { question, userAns, isCorrect, misconception }
    this.hasAnsweredCurrent = false;
    this.startTime = null;

    this.bindEvents();
  }

  static getQuestionBank() {
    return [
      // === TINGKAT MUDAH (10 Soal) ===
      { id: 'm1', level: 'mudah', type: 'mc', a: 4, op: '+', b: 7, result: 11, choices: [11, 3, -11, 10], expression: '4 + 7' },
      { id: 'm2', level: 'mudah', type: 'mc', a: -3, op: '+', b: -5, result: -8, choices: [-8, 8, -2, 2], expression: '(-3) + (-5)' },
      { id: 'm3', level: 'mudah', type: 'input', a: -8, op: '+', b: 3, result: -5, expression: '-8 + 3' },
      { id: 'm4', level: 'mudah', type: 'mc', a: 9, op: '-', b: 14, result: -5, choices: [-5, 5, -23, 23], expression: '9 - 14' },
      { id: 'm5', level: 'mudah', type: 'input', a: -6, op: '-', b: 2, result: -8, expression: '-6 - 2' },
      { id: 'm6', level: 'mudah', type: 'mc', a: 5, op: '-', b: -3, result: 8, choices: [8, 2, -2, -8], expression: '5 - (-3)' },
      { id: 'm7', level: 'mudah', type: 'mc', a: 6, op: '×', b: -3, result: -18, choices: [-18, 18, -9, 3], expression: '6 × (-3)' },
      { id: 'm8', level: 'mudah', type: 'input', a: -4, op: '×', b: 5, result: -20, expression: '(-4) × 5' },
      { id: 'm9', level: 'mudah', type: 'mc', a: 15, op: '÷', b: -3, result: -5, choices: [-5, 5, -12, 12], expression: '15 ÷ (-3)' },
      { id: 'm10', level: 'mudah', type: 'input', a: -24, op: '÷', b: 6, result: -4, expression: '(-24) ÷ 6' },

      // === TINGKAT SEDANG (12 Soal) ===
      { id: 's1', level: 'sedang', type: 'mc', a: -12, op: '+', b: 7, result: -5, choices: [-5, 5, -19, 19], expression: '-12 + 7' },
      { id: 's2', level: 'sedang', type: 'input', a: 14, op: '+', b: -20, result: -6, expression: '14 + (-20)' },
      { id: 's3', level: 'sedang', type: 'mc', a: -9, op: '+', b: -11, result: -20, choices: [-20, 20, -2, 2], expression: '(-9) + (-11)' },
      { id: 's4', level: 'sedang', type: 'mc', a: -7, op: '-', b: -10, result: 3, choices: [3, -17, -3, 17], expression: '(-7) - (-10)' },
      { id: 's5', level: 'sedang', type: 'input', a: 8, op: '-', b: -6, result: 14, expression: '8 - (-6)' },
      { id: 's6', level: 'sedang', type: 'mc', a: -11, op: '-', b: -4, result: -7, choices: [-7, -15, 7, 15], expression: '(-11) - (-4)' },
      { id: 's7', level: 'sedang', type: 'mc', a: -6, op: '×', b: -4, result: 24, choices: [24, -24, -10, 10], expression: '(-6) × (-4)' },
      { id: 's8', level: 'sedang', type: 'input', a: -7, op: '×', b: -5, result: 35, expression: '(-7) × (-5)' },
      { id: 's9', level: 'sedang', type: 'mc', a: -36, op: '÷', b: -9, result: 4, choices: [4, -4, -27, 27], expression: '(-36) ÷ (-9)' },
      { id: 's10', level: 'sedang', type: 'input', a: -42, op: '÷', b: -7, result: 6, expression: '(-42) ÷ (-7)' },
      { id: 's11', level: 'sedang', type: 'mc', a: -15, op: '-', b: 8, result: -23, choices: [-23, -7, 7, 23], expression: '-15 - 8' },
      { id: 's12', level: 'sedang', type: 'input', a: 18, op: '÷', b: -6, result: -3, expression: '18 ÷ (-6)' },

      // === TINGKAT SULIT (10 Soal Campuran & Tantangan) ===
      {
        id: 'h1', level: 'sulit', type: 'mc', op: '+', isMixed: true,
        expression: '(-14) + 25 + (-6)', result: 5, choices: [5, -5, 45, -33],
        steps: [
          'Kerjakan penjumlahan dari kiri: (-14) + 25 = 11 (25 - 14 = 11, bertanda positif).',
          'Lanjutkan: 11 + (-6) = 11 - 6 = 5.',
          'Kesimpulan: (-14) + 25 + (-6) = 5.'
        ]
      },
      {
        id: 'h2', level: 'sulit', type: 'input', op: '-', isMixed: true,
        expression: '12 - (-8) + (-15)', result: 5,
        steps: [
          'Ubah pengurangan negatif: 12 - (-8) = 12 + 8 = 20.',
          'Tambahkan bilangan berikutnya: 20 + (-15) = 20 - 15 = 5.',
          'Kesimpulan: Hasil akhirnya adalah 5.'
        ]
      },
      {
        id: 'h3', level: 'sulit', type: 'mc', op: '×', isMixed: true, leftToRightAns: 5,
        expression: '4 + (-3) × 5', result: -11, choices: [-11, 5, 19, -19],
        steps: [
          'Ingat urutan operasi: kerjakan PERKALIAN terlebih dahulu!',
          'Hitung (-3) × 5 = -15 (negatif × positif = negatif).',
          'Lanjutkan penjumlahan: 4 + (-15) = -11 (selisih 15 dan 4 adalah 11, ikuti tanda negatif).'
        ]
      },
      {
        id: 'h4', level: 'sulit', type: 'input', op: '÷', isMixed: true,
        expression: '(-20) ÷ 4 - (-7)', result: 2,
        steps: [
          'Kerjakan pembagian terlebih dahulu: (-20) ÷ 4 = -5.',
          'Ubah pengurangan negatif: -5 - (-7) = -5 + 7 = 2.',
          'Kesimpulan: Hasil akhirnya adalah 2.'
        ]
      },
      {
        id: 'h5', level: 'sulit', type: 'mc', op: '×', isMixed: true,
        expression: '(-6) × (-2) - 15', result: -3, choices: [-3, 3, -27, 27],
        steps: [
          'Hitung perkalian terlebih dahulu: (-6) × (-2) = +12 (negatif × negatif = positif).',
          'Kurangkan: 12 - 15 = -3.',
          'Kesimpulan: Hasil akhirnya adalah -3.'
        ]
      },
      {
        id: 'h6', level: 'sulit', type: 'input', op: '×', isMixed: true, leftToRightAns: 28,
        expression: '10 - (-4) × 2', result: 18,
        steps: [
          'Kerjakan perkalian terlebih dahulu: (-4) × 2 = -8.',
          'Lalu kurangkan: 10 - (-8) = 10 + 8 = 18.',
          'Kesimpulan: Hasil akhirnya adalah 18.'
        ]
      },
      {
        id: 'h7', level: 'sulit', type: 'mc', op: '÷', isMixed: true,
        expression: '(-36) ÷ (-6) + (-9)', result: -3, choices: [-3, 3, -15, 15],
        steps: [
          'Kerjakan pembagian terlebih dahulu: (-36) ÷ (-6) = +6 (tanda sama = positif).',
          'Lanjutkan penjumlahan: 6 + (-9) = -3.',
          'Kesimpulan: Hasil akhirnya adalah -3.'
        ]
      },
      {
        id: 'h8', level: 'sulit', type: 'input', op: '÷', isMixed: true,
        expression: '(-5) × (-3) + (-24) ÷ 4', result: 9,
        steps: [
          'Kerjakan perkalian dan pembagian dulu: (-5) × (-3) = 15, dan (-24) ÷ 4 = -6.',
          'Jumlahkan kedua hasilnya: 15 + (-6) = 9.',
          'Kesimpulan: Hasil akhirnya adalah 9.'
        ]
      },
      {
        id: 'h9', level: 'sulit', type: 'mc', op: '÷', isMixed: true, leftToRightAns: -2,
        expression: '(-18) - (-12) ÷ 3', result: -14, choices: [-14, -2, -22, 2],
        steps: [
          'Kerjakan pembagian lebih dulu: (-12) ÷ 3 = -4.',
          'Ubah pengurangan negatif: (-18) - (-4) = -18 + 4 = -14.',
          'Kesimpulan: Hasil akhirnya adalah -14.'
        ]
      },
      {
        id: 'h10', level: 'sulit', type: 'input', op: '×', isMixed: true,
        expression: '(-8) × 3 - (-10)', result: -14,
        steps: [
          'Hitung perkalian terlebih dahulu: (-8) × 3 = -24.',
          'Ubah pengurangan negatif: -24 - (-10) = -24 + 10 = -14.',
          'Kesimpulan: Hasil akhirnya adalah -14.'
        ]
      }
    ];
  }

  static bindEvents() {
    // Pilih level kesulitan
    document.querySelectorAll('.practice-diff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.practice-diff-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.difficulty = btn.getAttribute('data-diff');
        if (window.soundManager) window.soundManager.playClick();
      });
    });

    // Pilih jumlah soal
    document.querySelectorAll('.practice-count-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.practice-count-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.questionCount = parseInt(btn.getAttribute('data-count'), 10);
        if (window.soundManager) window.soundManager.playClick();
      });
    });

    const btnStart = document.getElementById('btn-start-practice');
    if (btnStart) {
      btnStart.addEventListener('click', () => {
        this.startSession();
        if (window.soundManager) window.soundManager.playClick();
      });
    }

    const btnNext = document.getElementById('btn-practice-next');
    if (btnNext) {
      btnNext.addEventListener('click', () => {
        this.nextQuestion();
        if (window.soundManager) window.soundManager.playClick();
      });
    }

    const btnRetryAll = document.getElementById('btn-practice-retry');
    if (btnRetryAll) {
      btnRetryAll.addEventListener('click', () => {
        this.showSetup();
        if (window.soundManager) window.soundManager.playClick();
      });
    }

    const btnRetryWrong = document.getElementById('btn-practice-retry-wrong');
    if (btnRetryWrong) {
      btnRetryWrong.addEventListener('click', () => {
        this.retryMissedQuestions();
        if (window.soundManager) window.soundManager.playClick();
      });
    }

    const btnQuit = document.getElementById('btn-practice-quit');
    if (btnQuit) {
      btnQuit.addEventListener('click', () => {
        this.showSetup();
        if (window.soundManager) window.soundManager.playClick();
      });
    }
  }

  static shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  static showSetup() {
    if (this.setupPanel) this.setupPanel.classList.remove('hidden');
    if (this.quizPanel) this.quizPanel.classList.add('hidden');
    if (this.resultPanel) this.resultPanel.classList.add('hidden');
  }

  static startSession(customQuestions = null) {
    if (customQuestions) {
      this.questions = this.shuffleArray(customQuestions);
    } else {
      const bank = this.getQuestionBank();
      let filtered = this.difficulty === 'all'
        ? bank
        : bank.filter(q => q.level === this.difficulty);

      let shuffled = this.shuffleArray(filtered);
      // Jika jumlah soal melebihi filter tingkat tertentu (misal 15 atau 20 pada 1 tingkat),
      // tambahkan soal dari generator acak yang valid agar jumlah soal selalu terpenuhi
      while (shuffled.length < this.questionCount) {
        shuffled.push(this.generateExtraQuestion(this.difficulty, shuffled.length));
      }
      this.questions = shuffled.slice(0, this.questionCount);
    }

    this.currentIndex = 0;
    this.answers = [];
    this.startTime = Date.now();

    if (this.setupPanel) this.setupPanel.classList.add('hidden');
    if (this.resultPanel) this.resultPanel.classList.add('hidden');
    if (this.quizPanel) this.quizPanel.classList.remove('hidden');

    this.renderCurrentQuestion();
  }

  static generateExtraQuestion(level, seedIdx) {
    const ops = ['+', '-', '×', '÷'];
    const op = ops[seedIdx % ops.length];
    const type = seedIdx % 2 === 0 ? 'mc' : 'input';
    let a, b, result;

    if (op === '÷') {
      const divisors = [2, 3, 4, 5, 6];
      const absB = divisors[Math.floor(Math.random() * divisors.length)];
      const absQ = Math.floor(Math.random() * 6) + 2;
      a = absB * absQ * (Math.random() > 0.4 ? -1 : 1);
      b = absB * (Math.random() > 0.4 ? -1 : 1);
      result = Math.round(a / b);
    } else if (op === '×') {
      a = (Math.floor(Math.random() * 8) + 2) * (Math.random() > 0.4 ? -1 : 1);
      b = (Math.floor(Math.random() * 7) + 2) * (Math.random() > 0.4 ? -1 : 1);
      result = a * b;
    } else if (op === '-') {
      a = (Math.floor(Math.random() * 12) + 1) * (Math.random() > 0.5 ? 1 : -1);
      b = (Math.floor(Math.random() * 10) + 1) * (Math.random() > 0.3 ? -1 : 1);
      result = a - b;
    } else {
      a = (Math.floor(Math.random() * 12) + 1) * (Math.random() > 0.4 ? -1 : 1);
      b = (Math.floor(Math.random() * 12) + 1) * (Math.random() > 0.4 ? -1 : 1);
      result = a + b;
    }

    const bDisp = b < 0 ? `(${b})` : `${b}`;
    const aDisp = a < 0 ? `(${a})` : `${a}`;
    const expression = `${aDisp} ${op} ${bDisp}`;

    // Buat pilihan pengecoh yang realistis (termasuk miskonsepsi tanda)
    const choiceSet = new Set([result]);
    choiceSet.add(-result === result ? result + 2 : -result);
    choiceSet.add(result + (op === '+' || op === '-' ? 4 : Math.abs(b)));
    choiceSet.add(op === '-' && b < 0 ? a - Math.abs(b) : result - 3);
    while (choiceSet.size < 4) {
      choiceSet.add(result + Math.floor(Math.random() * 9) - 4);
    }

    return {
      id: `dyn_${Date.now()}_${seedIdx}`,
      level: level === 'all' ? 'sedang' : level,
      type,
      a,
      op,
      b,
      result,
      expression,
      choices: Array.from(choiceSet).slice(0, 4)
    };
  }

  static renderCurrentQuestion() {
    this.hasAnsweredCurrent = false;
    const q = this.questions[this.currentIndex];
    const total = this.questions.length;

    const progressText = document.getElementById('practice-progress-text');
    const progressFill = document.getElementById('practice-progress-fill');
    const diffBadge = document.getElementById('practice-diff-badge');
    const typeBadge = document.getElementById('practice-type-badge');
    const exprEl = document.getElementById('practice-question-expr');
    const answerArea = document.getElementById('practice-answer-area');
    const feedbackBox = document.getElementById('practice-feedback-box');
    const btnNext = document.getElementById('btn-practice-next');

    if (progressText) progressText.textContent = `Soal ${this.currentIndex + 1} dari ${total}`;
    if (progressFill) progressFill.style.width = `${((this.currentIndex + 1) / total) * 100}%`;

    if (diffBadge) {
      const levelLabels = { mudah: 'Mudah', sedang: 'Sedang', sulit: 'Sulit' };
      diffBadge.textContent = `Tingkat: ${levelLabels[q.level] || 'Sedang'}`;
      diffBadge.className = `practice-level-pill level-${q.level}`;
    }

    if (typeBadge) {
      typeBadge.textContent = q.type === 'mc' ? 'Pilihan Ganda' : 'Isian Jawaban';
    }

    if (exprEl) {
      exprEl.innerHTML = `<span class="pq-math">${q.expression} = ?</span>`;
    }

    if (feedbackBox) {
      feedbackBox.classList.add('hidden');
      feedbackBox.innerHTML = '';
    }
    if (btnNext) {
      btnNext.classList.add('hidden');
      btnNext.textContent = this.currentIndex === total - 1 ? 'Lihat Hasil & Skor ➔' : 'Soal Berikutnya ➔';
    }

    if (!answerArea) return;

    if (q.type === 'mc') {
      const shuffledChoices = this.shuffleArray(q.choices);
      const letters = ['A', 'B', 'C', 'D'];
      let mcHtml = `<div class="practice-mc-grid">`;
      shuffledChoices.forEach((choiceVal, idx) => {
        mcHtml += `
          <button type="button" class="practice-mc-btn" data-val="${choiceVal}">
            <span class="mc-letter">${letters[idx]}</span>
            <span class="mc-value">${choiceVal}</span>
          </button>
        `;
      });
      mcHtml += `</div>`;
      answerArea.innerHTML = mcHtml;

      answerArea.querySelectorAll('.practice-mc-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          if (this.hasAnsweredCurrent) return;
          const selected = parseInt(btn.getAttribute('data-val'), 10);
          this.submitCurrentAnswer(selected, btn);
        });
      });
    } else {
      answerArea.innerHTML = `
        <form id="practice-input-form" class="practice-input-form">
          <div class="practice-input-wrap">
            <label for="practice-text-answer" class="sr-only">Masukkan jawaban angka bulat:</label>
            <input type="text" id="practice-text-answer" class="practice-text-input" placeholder="Ketik jawaban (contoh: -5 atau 8)" autocomplete="off" inputmode="text">
            <button type="submit" class="btn-primary-lg" id="btn-practice-submit-input">Periksa Jawaban</button>
          </div>
          <p class="practice-input-hint">Gunakan tanda minus (-) di depan angka untuk bilangan negatif, misalnya <strong>-5</strong>.</p>
        </form>
      `;

      const form = document.getElementById('practice-input-form');
      const inputEl = document.getElementById('practice-text-answer');
      if (inputEl) inputEl.focus();
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          if (this.hasAnsweredCurrent) return;
          const raw = inputEl.value.trim();
          if (!raw) return;
          const parsed = parseInt(raw, 10);
          if (isNaN(parsed)) {
            inputEl.classList.add('input-shake');
            setTimeout(() => inputEl.classList.remove('input-shake'), 350);
            return;
          }
          this.submitCurrentAnswer(parsed, null);
        });
      }
    }
  }

  static submitCurrentAnswer(userAns, clickedBtn) {
    this.hasAnsweredCurrent = true;
    const q = this.questions[this.currentIndex];
    const isCorrect = userAns === q.result;

    // Sorot tombol pilihan ganda jika tipe MC
    if (q.type === 'mc') {
      document.querySelectorAll('.practice-mc-btn').forEach(btn => {
        btn.disabled = true;
        const val = parseInt(btn.getAttribute('data-val'), 10);
        if (val === q.result) {
          btn.classList.add('mc-correct');
        } else if (btn === clickedBtn && !isCorrect) {
          btn.classList.add('mc-wrong');
        }
      });
    } else {
      const inputEl = document.getElementById('practice-text-answer');
      const submitBtn = document.getElementById('btn-practice-submit-input');
      if (inputEl) inputEl.disabled = true;
      if (submitBtn) submitBtn.disabled = true;
    }

    const misconception = isCorrect
      ? null
      : (window.MisconceptionDetector ? window.MisconceptionDetector.analyze(q, userAns) : null);

    this.answers.push({
      question: q,
      userAns,
      isCorrect,
      misconception
    });

    if (isCorrect) {
      if (window.soundManager) window.soundManager.playCorrect();
    } else {
      if (window.soundManager) window.soundManager.playWrong();
    }

    this.renderImmediateFeedback(q, userAns, isCorrect, misconception);

    const btnNext = document.getElementById('btn-practice-next');
    if (btnNext) btnNext.classList.remove('hidden');
  }

  static renderImmediateFeedback(q, userAns, isCorrect, misconception) {
    const feedbackBox = document.getElementById('practice-feedback-box');
    if (!feedbackBox) return;

    let stepsHtml = '';
    let nlSvg = '';

    if (!q.isMixed && window.SolutionEngine) {
      const sol = window.SolutionEngine.generateSolution(q.a, q.op, q.b);
      stepsHtml = sol.steps.map(s => `<li>${s.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</li>`).join('');
      nlSvg = window.SolutionEngine.renderNumberLineSvg(q.a, q.op, q.b, q.result);
    } else if (q.steps) {
      stepsHtml = q.steps.map(s => `<li>${s}</li>`).join('');
    }

    let html = '';
    if (isCorrect) {
      html += `
        <div class="pf-banner correct">
          <div class="pf-icon">✓</div>
          <div>
            <h4>Jawaban Benar!</h4>
            <p>Tepat sekali, <strong>${q.expression} = ${q.result}</strong>.</p>
          </div>
        </div>
      `;
    } else {
      html += `
        <div class="pf-banner wrong">
          <div class="pf-icon">!</div>
          <div>
            <h4>Jawabanmu: <strong>${userAns}</strong> (Kunci: <strong>${q.result}</strong>)</h4>
            <p>${misconception ? misconception.message : 'Perhatikan kembali langkah penyelesaian di bawah ini.'}</p>
          </div>
        </div>
      `;

      if (misconception) {
        html += `
          <div class="pf-misconception-card">
            <div class="pf-mis-header">🔍 Analisis Kesalahan Konsep: ${misconception.title}</div>
            <p class="pf-mis-tip"><strong>Tips Pengingat:</strong> ${misconception.tip}</p>
          </div>
        `;
      }
    }

    html += `
      <div class="pf-solution-wrap">
        <h5>Pembahasan Langkah demi Langkah:</h5>
        <ol class="pf-steps-list">${stepsHtml}</ol>
        ${nlSvg ? `<div class="pf-nl-wrap">${nlSvg}</div>` : ''}
      </div>
    `;

    feedbackBox.innerHTML = html;
    feedbackBox.classList.remove('hidden');
  }

  static nextQuestion() {
    if (this.currentIndex < this.questions.length - 1) {
      this.currentIndex++;
      this.renderCurrentQuestion();
    } else {
      this.showResults();
    }
  }

  static showResults() {
    if (this.quizPanel) this.quizPanel.classList.add('hidden');
    if (this.resultPanel) this.resultPanel.classList.remove('hidden');

    const total = this.answers.length;
    const correctCount = this.answers.filter(a => a.isCorrect).length;
    const wrongCount = total - correctCount;
    const scorePct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const elapsedSec = Math.max(1, Math.round((Date.now() - this.startTime) / 1000));

    let badgeTitle = 'Terus Berlatih!';
    if (scorePct >= 90) badgeTitle = 'Master Bilangan Bulat!';
    else if (scorePct >= 75) badgeTitle = 'Pemahaman Sangat Baik!';
    else if (scorePct >= 60) badgeTitle = 'Cukup Baik, Tingkatkan Lagi!';

    const scoreEl = document.getElementById('practice-final-score');
    const titleEl = document.getElementById('practice-result-title');
    const statsEl = document.getElementById('practice-result-stats');
    const reviewEl = document.getElementById('practice-review-list');
    const btnRetryWrong = document.getElementById('btn-practice-retry-wrong');

    if (scoreEl) scoreEl.textContent = `${scorePct}`;
    if (titleEl) titleEl.textContent = badgeTitle;
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="pr-stat-pill correct">Benar: <strong>${correctCount}</strong></div>
        <div class="pr-stat-pill wrong">Salah: <strong>${wrongCount}</strong></div>
        <div class="pr-stat-pill total">Total Soal: <strong>${total}</strong></div>
        <div class="pr-stat-pill time">Waktu: <strong>${elapsedSec} detik</strong></div>
      `;
    }

    if (btnRetryWrong) {
      if (wrongCount > 0) {
        btnRetryWrong.classList.remove('hidden');
        btnRetryWrong.textContent = `Ulangi ${wrongCount} Soal yang Salah`;
      } else {
        btnRetryWrong.classList.add('hidden');
      }
    }

    if (scorePct >= 75 && window.app && window.app.triggerConfetti) {
      window.app.triggerConfetti();
      if (window.soundManager) window.soundManager.playFanfare();
    }

    if (reviewEl) {
      let reviewHtml = '';
      this.answers.forEach((item, idx) => {
        const q = item.question;
        let solText = '';
        if (!q.isMixed && window.SolutionEngine) {
          const sol = window.SolutionEngine.generateSolution(q.a, q.op, q.b);
          solText = sol.steps.map(s => s.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')).join(' ');
        } else if (q.steps) {
          solText = q.steps.join(' ');
        }

        reviewHtml += `
          <div class="pr-review-item ${item.isCorrect ? 'is-correct' : 'is-wrong'}">
            <div class="pr-review-head">
              <span class="pr-q-num">Soal #${idx + 1} (${q.level})</span>
              <span class="pr-q-expr">${q.expression} = <strong>${q.result}</strong></span>
              <span class="pr-q-status ${item.isCorrect ? 'ok' : 'err'}">
                ${item.isCorrect ? '✓ Benar' : `✗ Jawabanmu: ${item.userAns}`}
              </span>
            </div>
            ${!item.isCorrect && item.misconception ? `
              <div class="pr-misconception-note">
                <strong>Deteksi Kesalahan:</strong> ${item.misconception.message}
              </div>
            ` : ''}
            <div class="pr-review-explain">
              <strong>Pembahasan:</strong> ${solText}
            </div>
          </div>
        `;
      });
      reviewEl.innerHTML = reviewHtml;
    }
  }

  static retryMissedQuestions() {
    const missed = this.answers.filter(a => !a.isCorrect).map(a => a.question);
    if (missed.length === 0) return;
    this.startSession(missed);
  }
}

window.PracticeManager = PracticeManager;
