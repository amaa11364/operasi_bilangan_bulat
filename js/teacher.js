/**
 * KartuMath - Teacher Dashboard & Classroom Portal
 * Analisis miskonsepsi siswa, mode proyektor TV/layar lebar, dan format cetak kartu fisik realistis beranimasi 3D.
 */

class TeacherDashboard {
  static init() {
    this.sessionRecords = JSON.parse(localStorage.getItem('kartumath_teacher_history') || '[]');
    this.cardsFlipped = false;
    this.currentPrintFilter = 'all';

    this.refreshDashboardView();

    // Event listener reset
    const btnReset = document.getElementById('btn-reset-teacher-data');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        if (confirm('Apakah Bapak/Ibu Guru yakin ingin menghapus seluruh riwayat sesi kelas saat ini?')) {
          localStorage.removeItem('kartumath_teacher_history');
          this.sessionRecords = [];
          this.refreshDashboardView();
        }
      });
    }

    // Event listener export CSV
    const btnExport = document.getElementById('btn-export-teacher-csv');
    if (btnExport) {
      btnExport.addEventListener('click', () => this.exportCsv());
    }

    // Event listener mode presentasi
    this.initProjectorMode();

    // Event listener modal cetak kartu fisik
    this.initPrintCardsModal();
  }

  static recordSessionQuestion(record) {
    this.sessionRecords.unshift(record);
    if (this.sessionRecords.length > 100) {
      this.sessionRecords = this.sessionRecords.slice(0, 100);
    }
    localStorage.setItem('kartumath_teacher_history', JSON.stringify(this.sessionRecords));
    this.refreshDashboardView();
  }

  static refreshDashboardView() {
    const totalEl = document.getElementById('teacher-total-questions');
    const accuracyEl = document.getElementById('teacher-accuracy-rate');
    const avgTimeEl = document.getElementById('teacher-avg-time');
    const tableBody = document.getElementById('teacher-history-tbody');
    const misconceptionContainer = document.getElementById('teacher-misconceptions-list');

    if (!totalEl) return;

    const total = this.sessionRecords.length;
    if (total === 0) {
      totalEl.innerText = '0';
      accuracyEl.innerText = '0%';
      avgTimeEl.innerText = '0 dtk';
      if (tableBody) {
        tableBody.innerHTML = `<tr><td colspan="7" class="empty-table-msg">Belum ada aktivitas permainan yang tercatat pada sesi ini. Mulailah kuis duel di menu Permainan Kartu!</td></tr>`;
      }
      if (misconceptionContainer) {
        misconceptionContainer.innerHTML = `<div class="empty-state-card">Belum ada data kesalahan pemahaman siswa yang terdeteksi.</div>`;
      }
      return;
    }

    const correctCount = this.sessionRecords.filter(r => r.isCorrect).length;
    const accuracy = Math.round((correctCount / total) * 100);
    const totalTime = this.sessionRecords.reduce((acc, r) => acc + (r.timeSpent || 0), 0);
    const avgTime = Math.round(totalTime / total);

    totalEl.innerText = `${total} Soal`;
    accuracyEl.innerText = `${accuracy}% (${correctCount} Benar)`;
    avgTimeEl.innerText = `${avgTime} dtk`;

    // Render Riwayat Tabel
    if (tableBody) {
      let rowsHtml = '';
      this.sessionRecords.slice(0, 20).forEach((rec) => {
        const statusBadge = rec.isCorrect 
          ? `<span class="badge-status-correct">Benar</span>`
          : `<span class="badge-status-wrong">Salah</span>`;

        rowsHtml += `
          <tr>
            <td>${rec.timestamp || '-'}</td>
            <td><strong>${rec.team}</strong></td>
            <td><span class="math-expr">${rec.questionStr}</span></td>
            <td>${rec.userAns}</td>
            <td><strong>${rec.correctAns > 0 ? '+' + rec.correctAns : rec.correctAns}</strong></td>
            <td>${rec.timeSpent}s</td>
            <td>${statusBadge}</td>
          </tr>
        `;
      });
      tableBody.innerHTML = rowsHtml;
    }

    // Analisis Kesalahan (Miskonsepsi) Berformat Header Kolom
    if (misconceptionContainer) {
      const wrongRecords = this.sessionRecords.filter(r => !r.isCorrect);
      if (wrongRecords.length === 0) {
        misconceptionContainer.innerHTML = `
          <div class="empty-state-card success">
            <div class="empty-state-icon">
              <svg class="svg-icon" style="width: 28px; height: 28px; color: #3E8A63;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            </div>
            <div>
              <h4 style="font-size: 15px; font-weight: 700; color: #1E293B; margin-bottom: 4px;">Belum Terdeteksi Miskonsepsi yang Signifikan</h4>
              <p style="font-size: 13.5px; color: #475569;">Seluruh kelompok menjawab soal dengan benar atau belum ada sesi duel aktif. Mulailah permainan untuk melihat pemetaan analisis otomatis!</p>
            </div>
          </div>
        `;
        return;
      }

      const counts = { '+': 0, '-': 0, '×': 0, '÷': 0 };
      wrongRecords.forEach(r => {
        if (counts[r.op] !== undefined) counts[r.op]++;
      });

      let misHtml = `
        <div class="misconception-table-wrap">
          <table class="app-table misconception-col-table">
            <thead>
              <tr>
                <th style="width: 220px;">Topik & Jenis Operasi</th>
                <th style="width: 140px; text-align: center;">Frekuensi</th>
                <th>Pola Miskonsepsi Siswa</th>
                <th>Rekomendasi Tindak Lanjut Guru</th>
              </tr>
            </thead>
            <tbody>
      `;

      if (counts['-'] > 0) {
        const pct = Math.round((counts['-'] / wrongRecords.length) * 100);
        misHtml += `
          <tr>
            <td>
              <span class="mis-tag tag-sub">Pengurangan Bilangan Bulat</span>
              <div class="mis-pattern-code">Bentuk: a - (-b)</div>
            </td>
            <td style="text-align: center;">
              <span class="freq-badge freq-high">${counts['-']} Kali</span>
              <div class="freq-bar-wrap"><div class="freq-bar-fill" style="width: ${pct}%;"></div></div>
            </td>
            <td>
              <p class="mis-desc-text">Siswa kerap lupa bahwa mengurangkan bilangan negatif sama dengan <strong>menjumlahkan lawannya</strong>: <code>a - (-b) = a + b</code>. Contoh: <code>5 - (-3) = 8</code>, sering dijawab <code>2</code>.</p>
            </td>
            <td>
              <div class="mis-remedial-pill">
                <strong>Saran Penguatan:</strong> Gunakan analogi "mengambil beban hutang" atau perubahan tanda berturutan (- - menjadi +) pada suku aljabar.
              </div>
            </td>
          </tr>
        `;
      }

      if (counts['+'] > 0) {
        const pct = Math.round((counts['+'] / wrongRecords.length) * 100);
        misHtml += `
          <tr>
            <td>
              <span class="mis-tag tag-add">Penjumlahan Beda Tanda</span>
              <div class="mis-pattern-code">Bentuk: (+a) + (-b)</div>
            </td>
            <td style="text-align: center;">
              <span class="freq-badge freq-med">${counts['+']} Kali</span>
              <div class="freq-bar-wrap"><div class="freq-bar-fill" style="width: ${pct}%;"></div></div>
            </td>
            <td>
              <p class="mis-desc-text">Siswa keliru menentukan tanda hasil akhir. Lupa bahwa tanda mengikuti bilangan yang memiliki <strong>nilai mutlak lebih besar</strong>.</p>
            </td>
            <td>
              <div class="mis-remedial-pill">
                <strong>Saran Penguatan:</strong> Gunakan garis bilangan geser interaktif untuk mendemonstrasikan arah langkah dari titik nol.
              </div>
            </td>
          </tr>
        `;
      }

      if (counts['×'] > 0 || counts['÷'] > 0) {
        const totalMulDiv = (counts['×'] || 0) + (counts['÷'] || 0);
        const pct = Math.round((totalMulDiv / wrongRecords.length) * 100);
        misHtml += `
          <tr>
            <td>
              <span class="mis-tag tag-mul">Perkalian / Pembagian Tanda</span>
              <div class="mis-pattern-code">Bentuk: (+) × (-) / (-) × (-)</div>
            </td>
            <td style="text-align: center;">
              <span class="freq-badge freq-med">${totalMulDiv} Kali</span>
              <div class="freq-bar-wrap"><div class="freq-bar-fill" style="width: ${pct}%;"></div></div>
            </td>
            <td>
              <p class="mis-desc-text">Siswa tertukar antara aturan penjumlahan dengan aturan perkalian tanda minus pada penyederhanaan bentuk aljabar.</p>
            </td>
            <td>
              <div class="mis-remedial-pill">
                <strong>Saran Penguatan:</strong> Tekankan rumus cepat: <em>Tanda Sama = Positif (+), Tanda Berbeda = Negatif (-)</em>.
              </div>
            </td>
          </tr>
        `;
      }

      misHtml += `
            </tbody>
          </table>
        </div>
      `;

      misconceptionContainer.innerHTML = misHtml;
    }
  }

  /**
   * Mode Layar Proyektor TV / Layar Lebar Kelas
   */
  static initProjectorMode() {
    const btnLaunch = document.getElementById('btn-launch-projector');
    const modalProj = document.getElementById('modal-projector-mode');
    const btnCloseProj = document.getElementById('btn-close-projector');
    const btnDrawProj = document.getElementById('btn-projector-draw');
    const btnToggleAns = document.getElementById('btn-projector-toggle-answer');

    let currentProjQuestion = null;
    let isAnswerShown = false;

    if (!btnLaunch || !modalProj) return;

    btnLaunch.addEventListener('click', () => {
      modalProj.classList.remove('hidden');
      drawNewProjQuestion();
    });

    if (btnCloseProj) {
      btnCloseProj.addEventListener('click', () => {
        modalProj.classList.add('hidden');
      });
    }

    const drawNewProjQuestion = () => {
      currentProjQuestion = CardSystem.generateQuestion();
      currentProjQuestion.solution = SolutionEngine.generateSolution(
        currentProjQuestion.a,
        currentProjQuestion.op,
        currentProjQuestion.b
      );
      isAnswerShown = false;

      const displayEl = document.getElementById('projector-card-stage');
      const ansContainer = document.getElementById('projector-solution-box');

      if (displayEl) {
        const q = currentProjQuestion;
        displayEl.innerHTML = `
          <div class="proj-card-deck">
            ${CardSystem.renderCardHtml({ type: q.a > 0 ? 'positive' : 'negative', value: q.a }, true, 'pcard-1')}
            ${CardSystem.renderCardHtml({ type: 'op', value: q.op }, true, 'pcard-op')}
            ${CardSystem.renderCardHtml({ type: q.b > 0 ? 'positive' : 'negative', value: q.b }, true, 'pcard-2')}
          </div>
        `;
      }

      if (ansContainer) {
        ansContainer.classList.add('hidden');
        ansContainer.innerHTML = '';
      }

      if (btnToggleAns) {
        btnToggleAns.innerHTML = `<span>Buka Kunci Jawaban & Pembahasan</span>`;
      }

      if (window.soundManager) window.soundManager.playShuffle();
    };

    if (btnDrawProj) {
      btnDrawProj.addEventListener('click', drawNewProjQuestion);
    }

    if (btnToggleAns) {
      btnToggleAns.addEventListener('click', () => {
        const ansContainer = document.getElementById('projector-solution-box');
        if (!currentProjQuestion || !ansContainer) return;

        isAnswerShown = !isAnswerShown;
        if (isAnswerShown) {
          const sol = currentProjQuestion.solution;
          let stepsList = sol.steps.map(s => `<li>${s.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</li>`).join('');
          const svgNl = SolutionEngine.renderNumberLineSvg(sol.a, sol.op, sol.b, sol.result);

          ansContainer.innerHTML = `
            <div class="proj-sol-content">
              <h3>Hasil Akhir: <span class="proj-res-val">${sol.result > 0 ? '+' + sol.result : sol.result}</span></h3>
              <p class="proj-rule-title">${sol.ruleTitle}</p>
              <ol class="proj-step-list">${stepsList}</ol>
              <div class="proj-nl-box">${svgNl}</div>
            </div>
          `;
          ansContainer.classList.remove('hidden');
          btnToggleAns.innerHTML = `<span>Sembunyikan Pembahasan</span>`;
          if (window.soundManager) window.soundManager.playCorrect();
        } else {
          ansContainer.classList.add('hidden');
          btnToggleAns.innerHTML = `<span>Buka Kunci Jawaban & Pembahasan</span>`;
        }
      });
    }
  }

  /**
   * Modal Cetak Kartu Fisik Realistis & Beranimasi 3D
   */
  static initPrintCardsModal() {
    const btnOpenPrint = document.getElementById('btn-open-print-cards');
    const btnOpenPrintTeacher = document.getElementById('btn-open-print-cards-teacher');
    const modalPrint = document.getElementById('modal-print-cards');
    const btnClosePrint = document.getElementById('btn-close-print-cards');
    const btnBackPrint = document.getElementById('btn-back-print-cards');
    const btnCancelPrint = document.getElementById('btn-cancel-print-modal');
    const btnPrintNow = document.getElementById('btn-do-print');
    const btnFlipCards = document.getElementById('btn-flip-preview-cards');
    const printContainer = document.getElementById('printable-cards-sheet');
    const filterBtns = document.querySelectorAll('.print-filter-btn');

    if (!modalPrint) return;

    const closeModal = () => {
      modalPrint.classList.add('hidden');
    };

    const openModal = () => {
      this.cardsFlipped = false;
      this.currentPrintFilter = 'all';
      this.renderPrintableSheets(printContainer);
      modalPrint.classList.remove('hidden');
    };

    if (btnOpenPrint) btnOpenPrint.addEventListener('click', openModal);
    if (btnOpenPrintTeacher) btnOpenPrintTeacher.addEventListener('click', openModal);

    if (btnClosePrint) btnClosePrint.addEventListener('click', closeModal);
    if (btnBackPrint) btnBackPrint.addEventListener('click', closeModal);
    if (btnCancelPrint) btnCancelPrint.addEventListener('click', closeModal);

    // Tutup jika klik area latar hitam modal
    modalPrint.addEventListener('click', (e) => {
      if (e.target === modalPrint) closeModal();
    });

    // Tutup jika tekan tombol Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modalPrint.classList.contains('hidden')) {
        closeModal();
      }
    });

    if (btnFlipCards) {
      btnFlipCards.addEventListener('click', () => {
        this.cardsFlipped = !this.cardsFlipped;
        const allCardFlippers = printContainer.querySelectorAll('.realistic-card-wrapper');
        allCardFlippers.forEach(card => {
          if (this.cardsFlipped) {
            card.classList.add('is-flipped');
          } else {
            card.classList.remove('is-flipped');
          }
        });
        btnFlipCards.innerHTML = this.cardsFlipped 
          ? `<span>Tampilkan Sisi Depan</span>` 
          : `<span>Balik Sisi Belakang (3D Flip)</span>`;
        if (window.soundManager) window.soundManager.playCardFlip();
      });
    }

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentPrintFilter = btn.getAttribute('data-filter');
        this.renderPrintableSheets(printContainer);
        if (window.soundManager) window.soundManager.playClick();
      });
    });

    if (btnPrintNow) {
      btnPrintNow.addEventListener('click', () => {
        this.openDedicatedPrintWindow();
      });
    }
  }

  /**
   * Membuka Halaman Khusus Cetak A4 Mandiri di Tab/Window Baru
   * - Menghilangkan konflik CSS/3D modal yang merusak PDF
   * - Dilengkapi tombol "Tutup Halaman Ini" dan "Cetak / Simpan PDF" di bagian atas
   * - Format 9 kartu per lembar A4 (3 kolom x 3 baris) dengan angka besar (60px)
   */
  static openDedicatedPrintWindow() {
    let items = [];

    // 10 Kartu Positif
    if (this.currentPrintFilter === 'all' || this.currentPrintFilter === 'pos') {
      for (let i = 1; i <= 10; i++) {
        items.push({ type: 'pos', val: `+${i}`, title: 'BILANGAN POSITIF' });
      }
    }

    // 10 Kartu Negatif
    if (this.currentPrintFilter === 'all' || this.currentPrintFilter === 'neg') {
      for (let i = 1; i <= 10; i++) {
        items.push({ type: 'neg', val: `-${i}`, title: 'BILANGAN NEGATIF' });
      }
    }

    // 8 Kartu Operasi (2 set)
    if (this.currentPrintFilter === 'all' || this.currentPrintFilter === 'op') {
      ['+', '-', '×', '÷', '+', '-', '×', '÷'].forEach(op => {
        items.push({ type: 'op', val: op, title: 'OPERASI HITUNG' });
      });
    }

    // Bagi menjadi lembaran-lembaran A4 (masing-masing 9 kartu: 3 x 3)
    const CARDS_PER_PAGE = 9;
    const pages = [];
    for (let i = 0; i < items.length; i += CARDS_PER_PAGE) {
      pages.push(items.slice(i, i + CARDS_PER_PAGE));
    }

    let sheetsHtml = '';
    pages.forEach((pageCards, pageIdx) => {
      let cardsHtml = '';
      pageCards.forEach(c => {
        const themeClass = c.type === 'pos' ? 'card-pos' : (c.type === 'neg' ? 'card-neg' : 'card-op');
        cardsHtml += `
          <div class="p-card ${themeClass}">
            <div class="c-top">
              <span class="c-corner-val">${c.val}</span>
              <span class="c-badge">${c.title}</span>
              <span class="c-corner-val">${c.val}</span>
            </div>
            <div class="c-center">
              <div class="c-main-val">${c.val}</div>
              <div class="c-subtext">KartuMath</div>
            </div>
            <div class="c-bottom">
              <span class="c-corner-val">${c.val}</span>
              <span class="c-footer-tag">SMP Kelas VII</span>
              <span class="c-corner-val">${c.val}</span>
            </div>
          </div>
        `;
      });

      // Lengkapi grid jika kartu di halaman terakhir kurang dari 9 agar ukuran tetap konsisten
      const remaining = CARDS_PER_PAGE - pageCards.length;
      for (let r = 0; r < remaining; r++) {
        cardsHtml += `<div class="p-card p-card-empty"></div>`;
      }

      sheetsHtml += `
        <div class="a4-sheet">
          <div class="sheet-header">
            <span><strong>KartuMath – Petualangan Bilangan Bulat</strong> (SMP Kelas VII)</span>
            <span>Lembar ${pageIdx + 1} dari ${pages.length} • Gunting Sesuai Garis Putus-putus</span>
          </div>
          <div class="cards-grid-3x3">
            ${cardsHtml}
          </div>
        </div>
      `;
    });

    const fullPrintHtml = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Cetak Kartu Bilangan Bulat - KartuMath SMP Kelas VII</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
            background: #F1F5F9;
            color: #0F172A;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* Toolbar Atas (Otomatis Disembunyikan Saat Cetak / Simpan PDF) */
          .print-toolbar {
            position: sticky;
            top: 0;
            left: 0;
            right: 0;
            background: #FFFFFF;
            border-bottom: 2px solid #CBD5E1;
            padding: 12px 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
            z-index: 9999;
          }
          .toolbar-info h2 {
            font-size: 16px;
            font-weight: 800;
            color: #0F172A;
            margin-bottom: 2px;
          }
          .toolbar-info p {
            font-size: 12.5px;
            color: #64748B;
          }
          .toolbar-actions {
            display: flex;
            gap: 10px;
          }
          .btn-tool {
            border: none;
            padding: 9px 18px;
            border-radius: 8px;
            font-size: 13.5px;
            font-weight: 700;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            transition: all 0.2s;
          }
          .btn-print-action {
            background: #2563EB;
            color: #FFFFFF;
          }
          .btn-print-action:hover {
            background: #1D4ED8;
            transform: translateY(-1px);
          }
          .btn-close-action {
            background: #FFFFFF;
            color: #334155;
            border: 1.5px solid #CBD5E1;
          }
          .btn-close-action:hover {
            background: #F8FAFC;
            color: #0F172A;
            border-color: #94A3B8;
          }

          /* Dokumen Cetak Format Kertas A4 */
          .print-container {
            max-width: 210mm;
            margin: 24px auto;
            padding-bottom: 40px;
          }
          .a4-sheet {
            width: 210mm;
            min-height: 297mm;
            background: #FFFFFF;
            padding: 10mm;
            margin-bottom: 24px;
            box-shadow: 0 4px 16px rgba(15, 23, 42, 0.1);
            border-radius: 4px;
            page-break-after: always;
            break-after: page;
            display: flex;
            flex-direction: column;
            box-sizing: border-box;
          }
          .sheet-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 11px;
            font-weight: 700;
            color: #64748B;
            padding-bottom: 3.5mm;
            margin-bottom: 3.5mm;
            border-bottom: 1px dashed #CBD5E1;
          }
          .cards-grid-3x3 {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: repeat(3, 1fr);
            gap: 4mm;
            flex: 1;
          }

          /* Desain Setiap Kartu (Besar, Jelas, Rapi) */
          .p-card {
            border: 1.5px dashed #94A3B8;
            border-radius: 10px;
            padding: 10px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            box-sizing: border-box;
            background: #FFFFFF;
            position: relative;
            min-height: 78mm;
          }
          .p-card-empty {
            border-style: dotted;
            opacity: 0.15;
            background: transparent;
          }

          /* Tema Warna Lembut Berkontras Tinggi */
          .card-pos {
            background: #EDF7F1 !important;
            border: 2px solid #52A070 !important;
            color: #166534 !important;
          }
          .card-neg {
            background: #FDF2F2 !important;
            border: 2px solid #DE6B6B !important;
            color: #991B1B !important;
          }
          .card-op {
            background: #EFF5FA !important;
            border: 2px solid #5C87B2 !important;
            color: #1E40AF !important;
          }

          .c-top, .c-bottom {
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 13px;
            font-weight: 800;
          }
          .c-corner-val {
            font-size: 16px;
            font-weight: 800;
            line-height: 1;
          }
          .c-badge {
            font-size: 9px;
            font-weight: 800;
            letter-spacing: 0.6px;
            text-transform: uppercase;
            padding: 2px 7px;
            border-radius: 4px;
            background: rgba(0, 0, 0, 0.08);
          }
          .c-center {
            text-align: center;
            margin: auto 0;
            padding: 4px 0;
          }
          .c-main-val {
            font-size: 60px;
            font-weight: 800;
            line-height: 1;
            letter-spacing: -1.5px;
          }
          .card-op .c-main-val {
            font-size: 68px;
          }
          .c-subtext {
            font-size: 9px;
            font-weight: 800;
            letter-spacing: 1px;
            opacity: 0.5;
            margin-top: 4px;
            text-transform: uppercase;
          }
          .c-footer-tag {
            font-size: 9px;
            font-weight: 700;
            opacity: 0.55;
          }

          /* Aturan Print Otomatis: Hilangkan Toolbar & Shadow */
          @page {
            size: A4 portrait;
            margin: 6mm;
          }
          @media print {
            body {
              background: #FFFFFF !important;
              margin: 0 !important;
              padding: 0 !important;
            }
            .print-toolbar {
              display: none !important;
            }
            .print-container {
              max-width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
            }
            .a4-sheet {
              width: 100% !important;
              height: 100% !important;
              min-height: 0 !important;
              margin: 0 !important;
              padding: 4mm !important;
              box-shadow: none !important;
              border-radius: 0 !important;
              page-break-after: always !important;
              break-after: page !important;
            }
          }
        </style>
      </head>
      <body>
        <div class="print-toolbar">
          <div class="toolbar-info">
            <h2>Halaman Siap Cetak – Kartu Bilangan Bulat</h2>
            <p>Total ${items.length} Kartu (${pages.length} Lembar A4) • Format 9 Kartu per Lembar (Siap Gunting)</p>
          </div>
          <div class="toolbar-actions">
            <button class="btn-tool btn-close-action" onclick="window.close()">
              ❌ Tutup Halaman Ini & Kembali
            </button>
            <button class="btn-tool btn-print-action" onclick="window.print()">
              🖨️ Cetak Sekarang / Simpan sebagai PDF
            </button>
          </div>
        </div>

        <div class="print-container">
          ${sheetsHtml}
        </div>
      </body>
      </html>
    `;

    // Buka jendela baru mandiri
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(fullPrintHtml);
      printWindow.document.close();
    } else {
      // Jika diblokir oleh popup blocker, gunakan pencetakan langsung pada halaman aktif
      window.print();
    }
  }

  static renderPrintableSheets(container) {
    if (!container) return;

    let items = [];

    // 10 Kartu Positif
    if (this.currentPrintFilter === 'all' || this.currentPrintFilter === 'pos') {
      for (let i = 1; i <= 10; i++) {
        items.push({ type: 'pos', val: `+${i}`, title: 'BILANGAN POSITIF' });
      }
    }

    // 10 Kartu Negatif
    if (this.currentPrintFilter === 'all' || this.currentPrintFilter === 'neg') {
      for (let i = 1; i <= 10; i++) {
        items.push({ type: 'neg', val: `-${i}`, title: 'BILANGAN NEGATIF' });
      }
    }

    // 8 Kartu Operasi (2 set)
    if (this.currentPrintFilter === 'all' || this.currentPrintFilter === 'op') {
      ['+', '-', '×', '÷', '+', '-', '×', '÷'].forEach(op => {
        items.push({ type: 'op', val: op, title: 'OPERASI HITUNG' });
      });
    }

    let html = `
      <div class="print-realistic-grid">
    `;

    items.forEach((c) => {
      const typeClass = c.type === 'pos' ? 'card-pos-theme' : (c.type === 'neg' ? 'card-neg-theme' : 'card-op-theme');
      const flippedClass = this.cardsFlipped ? 'is-flipped' : '';

      html += `
        <div class="realistic-card-wrapper ${flippedClass}">
          <div class="realistic-card-inner">
            <!-- Sisi Depan Kartu Realistis -->
            <div class="realistic-card-face realistic-card-front ${typeClass}">
              <div class="p-card-header">
                <span class="p-mini-val">${c.val}</span>
                <span class="p-badge-pill">${c.title}</span>
                <span class="p-mini-val">${c.val}</span>
              </div>
              <div class="p-card-center">
                <div class="p-main-val">${c.val}</div>
                <div class="p-brand-watermark">KartuMath</div>
              </div>
              <div class="p-card-footer">
                <span class="p-mini-val">${c.val}</span>
                <span class="p-curriculum-tag">SMP Kelas VII</span>
                <span class="p-mini-val">${c.val}</span>
              </div>
            </div>

            <!-- Sisi Belakang Kartu Realistis (Back Pattern) -->
            <div class="realistic-card-face realistic-card-back">
              <div class="back-inner-frame">
                <div class="back-geometric-diamond">
                  <div class="back-math-icon">±</div>
                </div>
                <div class="back-brand-text">KartuMath</div>
                <div class="back-brand-sub">Petualangan Bilangan Bulat</div>
              </div>
            </div>
          </div>
        </div>
      `;
    });

    html += `</div>`;
    container.innerHTML = html;

    // Klik kartu individual untuk flip satu per satu
    container.querySelectorAll('.realistic-card-wrapper').forEach(card => {
      card.addEventListener('click', () => {
        card.classList.toggle('is-flipped');
        if (window.soundManager) window.soundManager.playCardFlip();
      });
    });
  }

  static exportCsv() {
    if (this.sessionRecords.length === 0) {
      alert('Belum ada data riwayat yang dapat diekspor.');
      return;
    }

    let csv = 'Waktu,Nama Tim/Siswa,Soal,Jawaban Siswa,Kunci Jawaban,Waktu (detik),Status\n';
    this.sessionRecords.forEach(r => {
      const status = r.isCorrect ? 'Benar' : 'Salah';
      csv += `"${r.timestamp}","${r.team}","${r.questionStr}","${r.userAns}","${r.correctAns}","${r.timeSpent}","${status}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Rekap_Sesi_KartuMath_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

window.TeacherDashboard = TeacherDashboard;
