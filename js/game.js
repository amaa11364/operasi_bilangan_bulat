/**
 * KartuMath - Game Mechanics Engine (Dual Arena & Buzzer Steal System)
 * Mengatur mode duel 2 kelompok bersisian, sistem bel rebutan, lemparan kesempatan (steal),
 * dan dukungan keyboard shortcut (A untuk Tim A, L untuk Tim B) serta sentuhan layar/klik.
 */

class GameEngine {
  constructor() {
    this.teams = [
      { id: 'team1', name: 'Kelompok A', score: 0, correct: 0, wrong: 0, streak: 0 },
      { id: 'team2', name: 'Kelompok B', score: 0, correct: 0, wrong: 0, streak: 0 }
    ];

    this.currentRound = 0;
    this.maxRounds = 10;
    this.timeLimit = 120; // 2 menit sesuai aturan standar
    this.timeLeft = 120;
    this.timerInterval = null;

    // Status Bel & Menjawab
    // 'IDLE' | 'ANSWERING_A' | 'ANSWERING_B' | 'STEAL_A' | 'STEAL_B' | 'RESOLVED'
    this.buzzerState = 'IDLE';
    this.answeringTimeLeft = 20; // 20 detik untuk mengetik jawaban setelah bel ditekan
    this.answeringInterval = null;

    this.currentQuestion = null;
    this.sessionHistory = [];
    this.isPlaying = false;
  }

  startNewGame(config = {}) {
    this.isPlaying = true;
    this.maxRounds = config.rounds || 10;
    this.timeLimit = config.timeLimit !== undefined ? config.timeLimit : 120;

    this.teams = [
      { id: 'team1', name: config.team1 || 'Kelompok A', score: 0, correct: 0, wrong: 0, streak: 0 },
      { id: 'team2', name: config.team2 || 'Kelompok B', score: 0, correct: 0, wrong: 0, streak: 0 }
    ];

    this.currentRound = 0;
    this.sessionHistory = [];
    this.updateTeamNameHeaders();
    this.updateScoreboardDisplay();
    this.nextRound();
  }

  updateTeamNameHeaders() {
    const t1Names = document.querySelectorAll('.t1-name-slot');
    const t2Names = document.querySelectorAll('.t2-name-slot');
    t1Names.forEach(el => el.innerText = this.teams[0].name);
    t2Names.forEach(el => el.innerText = this.teams[1].name);
  }

  nextRound() {
    this.currentRound++;
    if (this.currentRound > this.maxRounds) {
      this.endGame();
      return;
    }

    this.clearAllTimers();
    this.buzzerState = 'IDLE';

    // Buat soal baru seimbang untuk tingkat SMP
    const rawQ = CardSystem.generateQuestion();
    const sol = SolutionEngine.generateSolution(rawQ.a, rawQ.op, rawQ.b);
    this.currentQuestion = { ...rawQ, solution: sol };

    this.renderRoundCards();
  }

  renderRoundCards() {
    const q = this.currentQuestion;
    const arenaEl = document.getElementById('card-arena-container');
    const questionTextEl = document.getElementById('question-display-text');
    const roundIndicator = document.getElementById('round-counter-text');

    if (roundIndicator) {
      roundIndicator.innerText = `Soal ${this.currentRound} dari ${this.maxRounds}`;
    }

    // Reset status panel kedua tim
    this.resetTeamPanelsUI();

    if (questionTextEl) {
      questionTextEl.innerHTML = `<span class="waiting-prompt">Mengocok kartu matematika...</span>`;
    }

    // Render 3 kartu posisi tertutup
    const card1Data = { type: q.a > 0 ? 'positive' : 'negative', value: q.a };
    const cardOpData = { type: 'op', value: q.op };
    const card2Data = { type: q.b > 0 ? 'positive' : 'negative', value: q.b };

    arenaEl.innerHTML = `
      <div class="card-slot" id="slot-card-1">
        ${CardSystem.renderCardHtml(card1Data, false, 'flipper-1')}
      </div>
      <div class="card-slot" id="slot-card-op">
        ${CardSystem.renderCardHtml(cardOpData, false, 'flipper-op')}
      </div>
      <div class="card-slot" id="slot-card-2">
        ${CardSystem.renderCardHtml(card2Data, false, 'flipper-2')}
      </div>
    `;

    if (window.soundManager) window.soundManager.playShuffle();

    // Buka kartu secara berurutan dengan 3D flip
    setTimeout(() => {
      const f1 = document.getElementById('flipper-1');
      if (f1) f1.classList.add('flipped');
      if (window.soundManager) window.soundManager.playCardFlip();
    }, 400);

    setTimeout(() => {
      const fOp = document.getElementById('flipper-op');
      if (fOp) fOp.classList.add('flipped');
      if (window.soundManager) window.soundManager.playCardFlip();
    }, 800);

    setTimeout(() => {
      const f2 = document.getElementById('flipper-2');
      if (f2) f2.classList.add('flipped');
      if (window.soundManager) window.soundManager.playCardFlip();

      this.activateQuestionAndBuzzers();
    }, 1200);
  }

  activateQuestionAndBuzzers() {
    const q = this.currentQuestion;
    const questionTextEl = document.getElementById('question-display-text');
    const fmtA = q.a > 0 ? `+${q.a}` : `${q.a}`;
    const fmtB = q.b > 0 ? `+${q.b}` : `${q.b}`;

    if (questionTextEl) {
      questionTextEl.innerHTML = `
        <span class="q-part q-num1">${fmtA}</span>
        <span class="q-part q-op">${q.op}</span>
        <span class="q-part q-num2">(${fmtB})</span>
        <span class="q-part q-eq">=</span>
        <span class="q-part q-blank">?</span>
      `;
    }

    this.buzzerState = 'IDLE';
    this.enableBuzzers();
    this.startRoundTimer();
  }

  enableBuzzers() {
    const b1 = document.getElementById('btn-buzzer-team1');
    const b2 = document.getElementById('btn-buzzer-team2');
    const prompt1 = document.getElementById('team1-buzzer-prompt');
    const prompt2 = document.getElementById('team2-buzzer-prompt');

    if (b1) {
      b1.disabled = false;
      b1.classList.remove('locked', 'active-turn');
    }
    if (b2) {
      b2.disabled = false;
      b2.classList.remove('locked', 'active-turn');
    }
    if (prompt1) prompt1.innerText = 'Tekan Bel / Tombol A jika sudah tahu jawaban!';
    if (prompt2) prompt2.innerText = 'Tekan Bel / Tombol L jika sudah tahu jawaban!';
  }

  /**
   * Pemicu Bel / Buzzer oleh Tim 1 (Kelompok A) atau Tim 2 (Kelompok B)
   * Bisa dipanggil lewat klik layar atau shortcut keyboard (A / L)
   */
  handleBuzzerPress(teamIdx) {
    if (this.buzzerState !== 'IDLE') return;

    if (window.soundManager) window.soundManager.playBuzzer();

    const team = this.teams[teamIdx];
    this.buzzerState = teamIdx === 0 ? 'ANSWERING_A' : 'ANSWERING_B';

    const b1 = document.getElementById('btn-buzzer-team1');
    const b2 = document.getElementById('btn-buzzer-team2');
    const input1 = document.getElementById('input-answer-team1');
    const input2 = document.getElementById('input-answer-team2');
    const btnSubmit1 = document.getElementById('btn-submit-team1');
    const btnSubmit2 = document.getElementById('btn-submit-team2');
    const prompt1 = document.getElementById('team1-buzzer-prompt');
    const prompt2 = document.getElementById('team2-buzzer-prompt');

    if (b1) b1.disabled = true;
    if (b2) b2.disabled = true;

    if (teamIdx === 0) {
      // Tim 1 menekan bel duluan!
      if (b1) b1.classList.add('active-turn');
      if (b2) b2.classList.add('locked');
      if (prompt1) prompt1.innerText = 'BEL TERKUNCI! Silakan ketik jawaban:';
      if (prompt2) prompt2.innerText = 'Kelompok A lebih cepat menekan bel!';

      if (input1) {
        input1.disabled = false;
        input1.focus();
      }
      if (btnSubmit1) btnSubmit1.disabled = false;
    } else {
      // Tim 2 menekan bel duluan!
      if (b2) b2.classList.add('active-turn');
      if (b1) b1.classList.add('locked');
      if (prompt2) prompt2.innerText = 'BEL TERKUNCI! Silakan ketik jawaban:';
      if (prompt1) prompt1.innerText = 'Kelompok B lebih cepat menekan bel!';

      if (input2) {
        input2.disabled = false;
        input2.focus();
      }
      if (btnSubmit2) btnSubmit2.disabled = false;
    }

    this.startAnsweringTimer(teamIdx);
  }

  startAnsweringTimer(answeringTeamIdx) {
    if (this.answeringInterval) clearInterval(this.answeringInterval);
    this.answeringTimeLeft = 20;

    const timerBadge = document.getElementById('buzzer-active-timer-badge');
    if (timerBadge) {
      timerBadge.classList.remove('hidden');
      timerBadge.innerText = `Sisa Waktu Menjawab: ${this.answeringTimeLeft}s`;
    }

    this.answeringInterval = setInterval(() => {
      this.answeringTimeLeft--;
      if (timerBadge) {
        timerBadge.innerText = `Sisa Waktu Menjawab: ${this.answeringTimeLeft}s`;
      }
      if (this.answeringTimeLeft <= 5 && this.answeringTimeLeft > 0) {
        if (window.soundManager) window.soundManager.playTick();
      }

      if (this.answeringTimeLeft <= 0) {
        clearInterval(this.answeringInterval);
        this.handleAnsweringTimeout(answeringTeamIdx);
      }
    }, 1000);
  }

  handleAnsweringTimeout(teamIdx) {
    // Waktu mengetik habis dianggap salah
    this.submitAnswer(teamIdx, 'Waktu Habis');
  }

  submitAnswer(teamIdx, rawAns) {
    if (this.answeringInterval) clearInterval(this.answeringInterval);

    const timerBadge = document.getElementById('buzzer-active-timer-badge');
    if (timerBadge) timerBadge.classList.add('hidden');

    const team = this.teams[teamIdx];
    const opponentIdx = teamIdx === 0 ? 1 : 0;
    const opponentTeam = this.teams[opponentIdx];

    const parsedAns = parseInt(rawAns, 10);
    const isNumber = !isNaN(parsedAns);
    const expected = this.currentQuestion.solution.result;
    const isCorrect = isNumber && parsedAns === expected;

    const timeSpent = this.timeLimit > 0 ? (this.timeLimit - this.timeLeft) : 0;

    const isStealRound = (this.buzzerState === 'STEAL_A' || this.buzzerState === 'STEAL_B');

    const record = {
      round: this.currentRound,
      team: team.name,
      questionStr: `(${this.currentQuestion.a > 0 ? '+' + this.currentQuestion.a : this.currentQuestion.a}) ${this.currentQuestion.op} (${this.currentQuestion.b > 0 ? '+' + this.currentQuestion.b : this.currentQuestion.b})`,
      op: this.currentQuestion.op,
      userAns: isNumber ? parsedAns : rawAns,
      correctAns: expected,
      isCorrect,
      timeSpent,
      timestamp: new Date().toLocaleTimeString('id-ID')
    };

    this.sessionHistory.push(record);
    if (window.TeacherDashboard) {
      window.TeacherDashboard.recordSessionQuestion(record);
    }

    if (isCorrect) {
      // JAWABAN BENAR!
      this.buzzerState = 'RESOLVED';
      this.clearAllTimers();

      const timeBonus = Math.floor(this.timeLeft / 10) * 5;
      const streakBonus = team.streak * 15;
      const basePoints = isStealRound ? 75 : 100; // Poin rebutan 75, poin pertama 100
      const totalPoints = basePoints + timeBonus + streakBonus;

      team.score += totalPoints;
      team.correct++;
      team.streak++;

      if (window.soundManager) window.soundManager.playCorrect();
      if (window.app && window.app.triggerConfetti) window.app.triggerConfetti();

      this.updateScoreboardDisplay();
      this.showFeedbackModal({
        isCorrect: true,
        winningTeam: team.name,
        points: totalPoints,
        isSteal: isStealRound,
        userAns: parsedAns,
        solution: this.currentQuestion.solution
      });
    } else {
      // JAWABAN SALAH!
      team.wrong++;
      team.streak = 0;
      this.updateScoreboardDisplay();

      if (!isStealRound) {
        // Kesempatan pertama salah: BUKA KESEMPATAN LEMPARAN (STEAL) UNTUK TIM LAWAN!
        if (window.soundManager) {
          window.soundManager.playWrong();
          setTimeout(() => window.soundManager.playSteal(), 350);
        }

        this.triggerStealOpportunity(opponentIdx, team.name);
      } else {
        // Tim kedua pada kesempatan steal juga salah: Tampilkan pembahasan lengkap
        this.buzzerState = 'RESOLVED';
        this.clearAllTimers();

        if (window.soundManager) window.soundManager.playWrong();

        this.showFeedbackModal({
          isCorrect: false,
          userAns: `${team.name}: ${isNumber ? parsedAns : rawAns}`,
          rawUserAns: isNumber ? parsedAns : null,
          question: this.currentQuestion,
          solution: this.currentQuestion.solution
        });
      }
    }
  }

  /**
   * Mengaktifkan hak jawab bagi tim lawan (Steal Chance)
   */
  triggerStealOpportunity(opponentIdx, failedTeamName) {
    this.buzzerState = opponentIdx === 0 ? 'STEAL_A' : 'STEAL_B';

    const inputOpponent = document.getElementById(opponentIdx === 0 ? 'input-answer-team1' : 'input-answer-team2');
    const btnSubmitOpponent = document.getElementById(opponentIdx === 0 ? 'btn-submit-team1' : 'btn-submit-team2');
    const promptOpponent = document.getElementById(opponentIdx === 0 ? 'team1-buzzer-prompt' : 'team2-buzzer-prompt');
    const promptFailed = document.getElementById(opponentIdx === 0 ? 'team2-buzzer-prompt' : 'team1-buzzer-prompt');

    // Kunci panel tim yang gagal
    const inputFailed = document.getElementById(opponentIdx === 0 ? 'input-answer-team2' : 'input-answer-team1');
    const btnSubmitFailed = document.getElementById(opponentIdx === 0 ? 'btn-submit-team2' : 'btn-submit-team1');
    if (inputFailed) inputFailed.disabled = true;
    if (btnSubmitFailed) btnSubmitFailed.disabled = true;

    if (promptFailed) promptFailed.innerText = 'Jawaban keliru! Hak jawab dilempar ke lawan.';
    if (promptOpponent) {
      promptOpponent.innerHTML = `<span class="steal-badge">⚡ KESEMPATAN MEREBUT POIN!</span> ${this.teams[opponentIdx].name}, silakan ketik jawabanmu:`;
    }

    if (inputOpponent) {
      inputOpponent.disabled = false;
      inputOpponent.focus();
    }
    if (btnSubmitOpponent) btnSubmitOpponent.disabled = false;

    // Berikan 20 detik untuk tim pencuri poin
    this.startAnsweringTimer(opponentIdx);
  }

  resetTeamPanelsUI() {
    ['team1', 'team2'].forEach(id => {
      const b = document.getElementById(`btn-buzzer-${id}`);
      const input = document.getElementById(`input-answer-${id}`);
      const submit = document.getElementById(`btn-submit-${id}`);
      const prompt = document.getElementById(`${id}-buzzer-prompt`);

      if (b) {
        b.disabled = true;
        b.classList.remove('locked', 'active-turn');
      }
      if (input) {
        input.value = '';
        input.disabled = true;
      }
      if (submit) submit.disabled = true;
      if (prompt) prompt.innerText = 'Menunggu kartu dibuka...';
    });

    const timerBadge = document.getElementById('buzzer-active-timer-badge');
    if (timerBadge) timerBadge.classList.add('hidden');
  }

  startRoundTimer() {
    this.clearRoundTimer();
    this.timeLeft = this.timeLimit;
    this.updateTimerDisplay();

    if (this.timeLimit <= 0) {
      const timerEl = document.getElementById('timer-countdown-val');
      if (timerEl) timerEl.innerText = '∞';
      return;
    }

    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      this.updateTimerDisplay();

      if (this.timeLeft <= 10 && this.timeLeft > 0) {
        if (window.soundManager) window.soundManager.playTick();
      }

      if (this.timeLeft <= 0) {
        this.clearAllTimers();
        this.handleRoundTimeout();
      }
    }, 1000);
  }

  clearRoundTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  clearAllTimers() {
    this.clearRoundTimer();
    if (this.answeringInterval) {
      clearInterval(this.answeringInterval);
      this.answeringInterval = null;
    }
  }

  updateTimerDisplay() {
    const timerValEl = document.getElementById('timer-countdown-val');
    const timerProgressEl = document.getElementById('timer-progress-bar');
    if (!timerValEl) return;

    if (this.timeLimit <= 0) {
      timerValEl.innerText = '∞';
      return;
    }

    const minutes = Math.floor(this.timeLeft / 60);
    const seconds = this.timeLeft % 60;
    timerValEl.innerText = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

    if (timerProgressEl) {
      const pct = (this.timeLeft / this.timeLimit) * 100;
      timerProgressEl.style.width = `${pct}%`;
      if (this.timeLeft <= 20) {
        timerProgressEl.classList.add('urgent');
      } else {
        timerProgressEl.classList.remove('urgent');
      }
    }
  }

  handleRoundTimeout() {
    this.buzzerState = 'RESOLVED';
    if (window.soundManager) window.soundManager.playWrong();
    this.showFeedbackModal({
      isCorrect: false,
      userAns: 'Waktu 2 Menit Habis (Kedua tim tidak menjawab)',
      solution: this.currentQuestion.solution
    });
  }

  showFeedbackModal(data) {
    const modalEl = document.getElementById('modal-feedback');
    const titleEl = document.getElementById('feedback-title');
    const badgeEl = document.getElementById('feedback-badge');
    const detailsEl = document.getElementById('feedback-details');
    const explanationEl = document.getElementById('feedback-explanation');
    const numberLineContainer = document.getElementById('feedback-number-line');

    if (!modalEl) return;

    const sol = data.solution;

    if (data.isCorrect) {
      titleEl.innerText = `${data.winningTeam} Berhasil Menjawab Benar!`;
      badgeEl.className = 'feedback-badge correct';
      badgeEl.innerHTML = `+${data.points} Poin ${data.isSteal ? '(Mencuri Poin Lawan!)' : ''}`;
      detailsEl.innerHTML = `
        <div class="result-breakdown">
          <span>Poin Masuk: <strong>+${data.points}</strong></span>
          <span>Jawaban Benar: <strong>${sol.result > 0 ? '+' + sol.result : sol.result}</strong></span>
        </div>
      `;
    } else {
      titleEl.innerText = 'Soal Belum Terjawab dengan Tepat';
      badgeEl.className = 'feedback-badge wrong';
      badgeEl.innerHTML = `Kunci Jawaban Benar: <strong>${sol.result > 0 ? '+' + sol.result : sol.result}</strong>`;
      let misNote = '';
      if (data.rawUserAns !== null && data.rawUserAns !== undefined && data.question && window.MisconceptionDetector) {
        const analysis = window.MisconceptionDetector.analyze(
          { a: data.question.a, op: data.question.op, b: data.question.b, result: sol.result },
          data.rawUserAns
        );
        if (analysis && analysis.detected) {
          misNote = `<div class="pf-misconception-card" style="margin-top:10px;"><div class="pf-mis-header">🔍 Catatan Miskonsepsi: ${analysis.title}</div><p class="pf-mis-tip">${analysis.message}</p></div>`;
        }
      }
      detailsEl.innerHTML = `<p class="encouragement-text">${data.userAns}. Perhatikan pembahasan langkah demi langkah di bawah ini:</p>${misNote}`;
    }

    let stepsHtml = `<div class="solution-box"><h4 class="sol-title">Pembahasan: ${sol.ruleTitle}</h4><ol class="step-list">`;
    sol.steps.forEach(st => {
      const parsedText = st.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      stepsHtml += `<li>${parsedText}</li>`;
    });
    stepsHtml += `</ol></div>`;
    explanationEl.innerHTML = stepsHtml;

    const svgCode = SolutionEngine.renderNumberLineSvg(sol.a, sol.op, sol.b, sol.result);
    numberLineContainer.innerHTML = `
      <div class="number-line-wrapper">
        <div class="nl-label">Visualisasi Pergerakan Garis Bilangan:</div>
        ${svgCode}
      </div>
    `;

    modalEl.classList.remove('hidden');
  }

  continueToNext() {
    const modalEl = document.getElementById('modal-feedback');
    if (modalEl) modalEl.classList.add('hidden');
    this.nextRound();
  }

  updateScoreboardDisplay() {
    const s1 = document.getElementById('team1-score-val');
    const s2 = document.getElementById('team2-score-val');
    const liveS1 = document.getElementById('team1-live-score');
    const liveS2 = document.getElementById('team2-live-score');

    if (s1) s1.innerText = this.teams[0].score;
    if (s2) s2.innerText = this.teams[1].score;
    if (liveS1) liveS1.innerText = this.teams[0].score;
    if (liveS2) liveS2.innerText = this.teams[1].score;
  }

  endGame() {
    this.clearAllTimers();
    this.isPlaying = false;
    if (window.soundManager) window.soundManager.playFanfare();
    if (window.app && window.app.triggerConfetti) window.app.triggerConfetti();

    this.saveToLeaderboard();

    const gameOverModal = document.getElementById('modal-game-over');
    const winnerBanner = document.getElementById('game-over-winner');
    const statsList = document.getElementById('game-over-stats');

    if (gameOverModal) {
      const t1 = this.teams[0];
      const t2 = this.teams[1];
      let winText = '';

      if (t1.score > t2.score) {
        winText = `Selamat kepada <strong>${t1.name}</strong> sebagai Pemenang Duel!`;
      } else if (t2.score > t1.score) {
        winText = `Selamat kepada <strong>${t2.name}</strong> sebagai Pemenang Duel!`;
      } else {
        winText = `Hasil Seri Luar Biasa! Kedua kelompok sama tangguhnya!`;
      }
      winnerBanner.innerHTML = winText;

      statsList.innerHTML = `
        <div class="team-summary-box">
          <h4>${t1.name}</h4>
          <p>Total Skor: <strong>${t1.score}</strong></p>
          <p>Jawaban Tepat: ${t1.correct} | Salah: ${t1.wrong}</p>
        </div>
        <div class="team-summary-box">
          <h4>${t2.name}</h4>
          <p>Total Skor: <strong>${t2.score}</strong></p>
          <p>Jawaban Tepat: ${t2.correct} | Salah: ${t2.wrong}</p>
        </div>
      `;

      gameOverModal.classList.remove('hidden');
    }
  }

  saveToLeaderboard() {
    try {
      const saved = JSON.parse(localStorage.getItem('kartumath_leaderboard') || '[]');
      this.teams.forEach(t => {
        saved.push({
          name: t.name,
          score: t.score,
          correct: t.correct,
          wrong: t.wrong,
          date: new Date().toLocaleDateString('id-ID')
        });
      });
      saved.sort((a, b) => b.score - a.score);
      localStorage.setItem('kartumath_leaderboard', JSON.stringify(saved.slice(0, 25)));
    } catch (e) {
      console.warn('Gagal menyimpan leaderboard:', e);
    }
  }

  quitGame() {
    this.clearAllTimers();
    this.isPlaying = false;
    this.currentRound = 0;
    this.buzzerState = 'IDLE';
    this.resetTeamPanelsUI();

    const qText = document.getElementById('question-display-text');
    if (qText) {
      qText.innerHTML = `<span class="waiting-prompt">Pertandingan telah diakhiri. Tekan "Mulai Permainan" untuk memulai duel baru.</span>`;
    }

    const arenaEl = document.getElementById('card-arena-container');
    if (arenaEl) arenaEl.innerHTML = '';

    const timerBadge = document.getElementById('buzzer-active-timer-badge');
    if (timerBadge) timerBadge.classList.add('hidden');

    const timerValEl = document.getElementById('timer-countdown-val');
    if (timerValEl) timerValEl.innerText = '02:00';
  }
}

window.GameEngine = GameEngine;
