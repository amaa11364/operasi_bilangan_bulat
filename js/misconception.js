/**
 * KartuMath - Misconception Detector Engine
 * Menganalisis jawaban salah siswa untuk mendeteksi miskonsepsi umum operasi bilangan bulat
 * dan memberikan penjelasan konseptual yang edukatif.
 */

class MisconceptionDetector {
  static fmtNum(n) {
    return n > 0 ? `${n}` : `${n}`;
  }

  static fmtSigned(n) {
    return n > 0 ? `+${n}` : `${n}`;
  }

  /**
   * Menganalisis kesalahan jawaban siswa
   * @param {Object} q - { a, op, b, result, isMixed, expression, parts }
   * @param {number|string} rawUserAns
   * @returns {Object} { detected: boolean, category: string, title: string, message: string, tip: string }
   */
  static analyze(q, rawUserAns) {
    const userAns = typeof rawUserAns === 'number' ? rawUserAns : parseInt(String(rawUserAns).trim(), 10);
    const expected = q.result !== undefined ? q.result : this.computeResult(q.a, q.op, q.b);

    if (isNaN(userAns)) {
      return {
        detected: true,
        category: 'invalid',
        title: 'Jawaban Belum Berupa Angka',
        message: `Pastikan jawaban ditulis sebagai bilangan bulat (contoh: -5 atau 8). Jawaban yang benar adalah ${expected}.`,
        tip: 'Periksa kembali tanda negatif (-) jika hasilnya berada di sebelah kiri nol.'
      };
    }

    if (userAns === expected) {
      return {
        detected: false,
        category: 'correct',
        title: 'Jawaban Tepat!',
        message: `Hebat! Jawabanmu (${expected}) sudah benar.`,
        tip: ''
      };
    }

    // Jika soal campuran (3 bilangan, level Sulit)
    if (q.isMixed) {
      return this.analyzeMixed(q, userAns, expected);
    }

    const { a, op, b } = q;
    const absA = Math.abs(a);
    const absB = Math.abs(b);

    // =========================================================
    // 1. PENJUMLAHAN (a + b)
    // =========================================================
    if (op === '+') {
      // Beda tanda: satu positif, satu negatif
      if ((a > 0 && b < 0) || (a < 0 && b > 0)) {
        const largerAbs = Math.max(absA, absB);
        const smallerAbs = Math.min(absA, absB);
        const largerVal = absA >= absB ? a : b;
        const largerSignWord = largerVal > 0 ? 'positif' : 'negatif';
        const diff = largerAbs - smallerAbs;

        // Kasus 1a: Siswa menjumlahkan nilai mutlaknya (misal -8 + 3 = 11 atau -11)
        if (userAns === absA + absB || userAns === -(absA + absB)) {
          const negTerm = a < 0 ? 'negatif' : 'positif';
          const posTerm = b > 0 ? 'positif' : 'negatif';
          return {
            detected: true,
            category: 'add_abs_sum',
            title: 'Miskonsepsi Penjumlahan Beda Tanda',
            message: `Belum tepat! Ketika menjumlahkan bilangan ${negTerm} dan ${posTerm}, kita harus mengurangkan nilai mutlaknya. Karena ${largerAbs} lebih besar daripada ${smallerAbs}, hasilnya mengikuti tanda ${largerSignWord}. Jadi, jawabannya adalah ${expected}.`,
            tip: `Bayangkan garis bilangan: dari ${a}, kamu bergerak ${b > 0 ? 'ke kanan' : 'ke kiri'} sebanyak ${absB} langkah.`
          };
        }

        // Kasus 1b: Selisih nilai mutlak benar, tetapi TANDA terbalik (misal -8 + 3 = 5)
        if (userAns === -expected && diff !== 0) {
          return {
            detected: true,
            category: 'add_wrong_sign',
            title: 'Tanda Hasil Terbalik',
            message: `Angkanya sudah tepat (selisih ${largerAbs} dan ${smallerAbs} adalah ${diff}), tetapi tandanya masih keliru! Karena nilai mutlak ${largerAbs} lebih besar daripada ${smallerAbs}, tanda hasil harus mengikuti bilangan ${largerSignWord}. Jadi, jawabannya adalah ${expected}.`,
            tip: `Selalu cek mana yang lebih besar antara |${a}| = ${absA} dan |${b}| = ${absB}.`
          };
        }
      }

      // Sama-sama negatif: a < 0 && b < 0
      if (a < 0 && b < 0) {
        // Menjawab positif (mengira (-) + (-) = (+))
        if (userAns === absA + absB) {
          return {
            detected: true,
            category: 'add_neg_pos_confusion',
            title: 'Tertukar Aturan Perkalian',
            message: `Hati-hati! Kamu menggabungkan dua tanda negatif seolah-olah seperti perkalian (-) × (-) = (+). Pada penjumlahan, bilangan negatif ditambah negatif bergerak makin jauh ke kiri sehingga hasilnya tetap negatif: ${a} + (${b}) = ${expected}.`,
            tip: 'Aturan (-) dan (-) jadi (+) hanya berlaku pada perkalian/pembagian atau tanda pengurangan berdekatan (- -).'
          };
        }
        // Mengurangkan nilai mutlaknya
        if (Math.abs(userAns) === Math.abs(absA - absB)) {
          return {
            detected: true,
            category: 'add_neg_subtracted',
            title: 'Keliru Arah Penjumlahan Negatif',
            message: `Pada ${a} + (${b}), kedua bilangan sama-sama negatif. Nilai mutlaknya harus dijumlahkan (${absA} + ${absB} = ${absA + absB}) dan hasilnya tetap bertanda negatif, yaitu ${expected}.`,
            tip: 'Negatif + Negatif = semakin ke kiri (negatif lebih besar).'
          };
        }
      }
    }

    // =========================================================
    // 2. PENGURANGAN (a - b)
    // =========================================================
    if (op === '-') {
      // Kasus 2a: Mengurangi bilangan negatif: a - (-b) = a + |b|
      if (b < 0) {
        // Misal 5 - (-3) dijawab 2 (5 - 3) atau -2
        if (userAns === a - absB || userAns === -(a - absB) || userAns === -a - absB) {
          return {
            detected: true,
            category: 'sub_double_neg',
            title: 'Lupa Mengubah Pengurangan Bilangan Negatif',
            message: `Ingat! Mengurangi bilangan negatif sama dengan menambahkan bilangan positif. Jadi, ${a} - (${b}) = ${a} + ${absB} = ${expected}.`,
            tip: 'Setiap melihat tanda kurang bertemu negatif seperti - (-3), ubah langsung menjadi + 3!'
          };
        }

        // Menjawab lawan tanda dari hasil benar (misal -6 - (-4) = -2 dijawab 2)
        if (userAns === -expected && expected !== 0) {
          return {
            detected: true,
            category: 'sub_wrong_sign',
            title: 'Kekeliruan Tanda Akhir',
            message: `Langkah mengubah ${a} - (${b}) menjadi ${a} + ${absB} sudah tepat, namun periksa lagi tanda akhirnya! Dari ${a} bergerak ke kanan ${absB} langkah berhenti di ${expected}.`,
            tip: 'Bandingkan |' + a + '| = ' + absA + ' dan |+' + absB + '| = ' + absB + ' untuk menentukan tanda.'
          };
        }
      }

      // Kasus 2b: Bilangan negatif dikurangi positif: (-a) - b, misalnya -6 - 2 dijawab -4 atau 4
      if (a < 0 && b > 0) {
        if (userAns === -(absA - absB) || userAns === Math.abs(absA - absB) || userAns === absA + absB) {
          return {
            detected: true,
            category: 'sub_neg_pos',
            title: 'Arah Pengurangan Keliru',
            message: `Perhatikan posisi pada garis bilangan! Dari ${a}, dikurangi ${b} berarti bergerak ke KIRI lagi sebanyak ${b} langkah (bukan ke kanan). Jadi, ${a} - ${b} = ${a} + (-${b}) = ${expected}.`,
            tip: 'Mengurangi bilangan positif selalu menggeser posisi ke arah kiri.'
          };
        }
      }

      // Kasus 2c: Pengurangan dua positif di mana b > a (misal 3 - 8 dijawab 5)
      if (a >= 0 && b > a && userAns === b - a) {
        return {
          detected: true,
          category: 'sub_reversed',
          title: 'Membalik Urutan Pengurangan',
          message: `Hati-hati! Pengurangan tidak bersifat komutatif (${a} - ${b} tidak sama dengan ${b} - ${a}). Karena ${b} lebih besar dari ${a}, bergerak ke kiri dari ${a} sejauh ${b} langkah akan melewati 0 menuju ${expected}.`,
          tip: 'Bilangan yang dikurangi lebih kecil daripada pengurangnya menghasilkan bilangan negatif.'
        };
      }
    }

    // =========================================================
    // 3. PERKALIAN (a × b) & PEMBAGIAN (a ÷ b)
    // =========================================================
    if (op === '×' || op === '÷') {
      const absRes = Math.abs(expected);
      const sameSign = (a > 0 && b > 0) || (a < 0 && b < 0);
      const opWord = op === '×' ? 'perkalian' : 'pembagian';

      // Kasus 3a: Nilai mutlak benar, tetapi tanda salah!
      if (userAns === -expected && expected !== 0) {
        if (sameSign) {
          return {
            detected: true,
            category: 'muldiv_same_sign_neg',
            title: `Lupa Aturan Tanda ${op === '×' ? 'Perkalian' : 'Pembagian'}`,
            message: `Angka hitungannya sudah benar (${absRes}), tetapi tandanya masih keliru! Pada ${opWord}, dua bilangan bertanda SAMA (negatif dengan negatif) selalu menghasilkan bilangan POSITIF (+). Jadi, ${a} ${op} (${b}) = ${expected}.`,
            tip: 'Aturan cepat: Tanda Sama = Positif (+), Tanda Berbeda = Negatif (-).'
          };
        } else {
          return {
            detected: true,
            category: 'muldiv_diff_sign_pos',
            title: `Lupa Aturan Tanda ${op === '×' ? 'Perkalian' : 'Pembagian'}`,
            message: `Angka hitungannya sudah benar (${absRes}), tetapi tandanya masih keliru! Pada ${opWord}, dua bilangan bertanda BERBEDA (positif dengan negatif) selalu menghasilkan bilangan NEGATIF (-). Jadi, (${a}) ${op} (${b}) = ${expected}.`,
            tip: 'Aturan cepat: (+) dengan (-) atau (-) dengan (+) hasilnya selalu NEGATIF (-).'
          };
        }
      }

      // Kasus 3b: Tertukar operasi menjadi penjumlahan atau pengurangan
      if (userAns === a + b || userAns === a - b) {
        return {
          detected: true,
          category: 'muldiv_wrong_op',
          title: 'Tertukar Jenis Operasi',
          message: `Perhatikan simbol operasinya adalah ${op} (${opWord}), bukan penjumlahan atau pengurangan! Hitung ${absA} ${op} ${absB} = ${absRes}, lalu tentukan tandanya sehingga hasilnya adalah ${expected}.`,
          tip: `Cek simbol tengah dengan teliti sebelum menghitung.`
        };
      }
    }

    // =========================================================
    // 4. FALLBACK EDUKATIF UMUM
    // =========================================================
    return {
      detected: true,
      category: 'general',
      title: 'Periksa Kembali Langkah Perhitungan',
      message: this.buildGeneralExplanation(a, op, b, expected),
      tip: 'Coba bayangkan pergerakan pada garis bilangan atau gunakan simulasi langkah demi langkah untuk memverifikasi.'
    };
  }

  static analyzeMixed(q, userAns, expected) {
    if (q.leftToRightAns !== undefined && userAns === q.leftToRightAns) {
      return {
        detected: true,
        category: 'order_of_ops',
        title: 'Lupa Urutan Operasi Hitung',
        message: `Hati-hati pada operasi campuran! Perkalian (×) dan pembagian (÷) harus dikerjakan terlebih dahulu sebelum penjumlahan (+) dan pengurangan (-). Hasil yang benar untuk ${q.expression} adalah ${expected}.`,
        tip: 'Ingat urutan prioritas: Dalam kurung ➔ Kali/Bagi ➔ Tambah/Kurang.'
      };
    }

    if (userAns === -expected && expected !== 0) {
      return {
        detected: true,
        category: 'mixed_wrong_sign',
        title: 'Tanda Hasil Akhir Keliru',
        message: `Nilaimu sudah mendekati benar, tetapi periksa lagi tanda positif/negatif pada tiap tahap perhitungan ${q.expression}. Jawaban yang tepat adalah ${expected}.`,
        tip: 'Kerjakan satu per satu secara berurutan dan tuliskan tanda kurung agar tidak tertukar.'
      };
    }

    return {
      detected: true,
      category: 'mixed_general',
      title: 'Periksa Urutan & Aturan Tanda',
      message: `Untuk menyelesaikan ${q.expression}, kerjakan operasi perkalian/pembagian atau tanda kurung terlebih dahulu, baru lanjutkan penjumlahan/pengurangan. Jawaban yang benar adalah ${expected}.`,
      tip: 'Gunakan aturan tanda dengan teliti di setiap langkah.'
    };
  }

  static buildGeneralExplanation(a, op, b, expected) {
    const absA = Math.abs(a);
    const absB = Math.abs(b);
    if (op === '+') {
      if ((a >= 0 && b < 0) || (a < 0 && b >= 0)) {
        return `Belum tepat! Untuk menghitung ${a} + (${b}), kurangkan nilai mutlaknya (${Math.max(absA, absB)} - ${Math.min(absA, absB)} = ${Math.abs(expected)}), lalu ikuti tanda bilangan yang nilai mutlaknya lebih besar. Jadi, jawabannya adalah ${expected}.`;
      }
      return `Belum tepat! Pada ${a} + (${b}), kedua bilangan bertanda sama sehingga nilai mutlaknya dijumlahkan dan tandanya dipertahankan. Jadi, jawabannya adalah ${expected}.`;
    }
    if (op === '-') {
      if (b < 0) {
        return `Ingat! Mengurangi bilangan negatif sama dengan menambahkan bilangan positif: ${a} - (${b}) = ${a} + ${absB} = ${expected}.`;
      }
      return `Dari posisi ${a}, bergerak ke kiri sebanyak ${absB} langkah akan menghasilkan ${expected}.`;
    }
    if (op === '×' || op === '÷') {
      const same = (a > 0 && b > 0) || (a < 0 && b < 0);
      return `Hitung ${absA} ${op} ${absB} = ${Math.abs(expected)}. Karena kedua bilangan bertanda ${same ? 'sama' : 'berbeda'}, hasilnya bernilai ${same ? 'positif (+)' : 'negatif (-)'}, yaitu ${expected}.`;
    }
    return `Jawaban yang benar adalah ${expected}.`;
  }

  static computeResult(a, op, b) {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '×': return a * b;
      case '÷': return b !== 0 ? a / b : 0;
      default: return 0;
    }
  }
}

window.MisconceptionDetector = MisconceptionDetector;
