/**
 * KartuMath - Card System & Generator
 * Mengelola kartu positif, negatif, dan operasi hitung dengan render visual 3D & tema soft pastel.
 */

class CardSystem {
  static get POSITIVE_CARDS() {
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  }

  static get NEGATIVE_CARDS() {
    return [-1, -2, -3, -4, -5, -6, -7, -8, -9, -10];
  }

  static get OPERATION_CARDS() {
    return ['+', '-', '×', '÷'];
  }

  /**
   * Mengambil bilangan bulat acak bertanda positif atau negatif
   */
  static getRandomIntegerCard(forceType = null) {
    let isPositive = Math.random() >= 0.5;
    if (forceType === 'positive') isPositive = true;
    if (forceType === 'negative') isPositive = false;

    const val = Math.floor(Math.random() * 10) + 1; // 1 s.d 10
    return isPositive ? val : -val;
  }

  /**
   * Mengambil kartu operasi hitung acak
   */
  static getRandomOperationCard(allowedOps = ['+', '-', '×', '÷']) {
    const idx = Math.floor(Math.random() * allowedOps.length);
    return allowedOps[idx];
  }

  /**
   * Membuat satu paket soal operasi bilangan bulat yang valid untuk SMP Kelas VII
   * Memastikan operasi pembagian selalu menghasilkan bilangan bulat (tidak pecahan).
   */
  static generateQuestion(allowedOps = ['+', '-', '×', '÷']) {
    const op = this.getRandomOperationCard(allowedOps);
    let a, b;

    if (op === '÷') {
      // Untuk pembagian: pilih hasil bagi (quotient) dan pembagi (divisor) dulu
      // agar terjamin hasil bulat yang proporsional untuk siswa SMP
      const divisors = [2, 3, 4, 5];
      const divIdx = Math.floor(Math.random() * divisors.length);
      const absB = divisors[divIdx];
      const absQuotient = Math.floor(Math.random() * 5) + 1; // 1 s.d 5
      const absA = absB * absQuotient;

      const signA = Math.random() >= 0.5 ? 1 : -1;
      const signB = Math.random() >= 0.5 ? 1 : -1;

      a = absA * signA;
      b = absB * signB;
    } else if (op === '×') {
      // Batasi faktor perkalian dalam rentang -8 s.d +8 agar tidak terlalu rumit
      const absA = Math.floor(Math.random() * 8) + 1;
      const absB = Math.floor(Math.random() * 7) + 1;
      const signA = Math.random() >= 0.5 ? 1 : -1;
      const signB = Math.random() >= 0.5 ? 1 : -1;
      a = absA * signA;
      b = absB * signB;
    } else {
      // Penjumlahan atau Pengurangan: gunakan angka 1 s.d 10
      a = this.getRandomIntegerCard();
      b = this.getRandomIntegerCard();
    }

    return { a, op, b };
  }

  /**
   * Render kartu HTML dengan struktur 3D Flip
   * @param {Object} cardData - { type: 'positive'|'negative'|'op', value: number|string }
   * @param {boolean} isFlipped - Apakah bagian depan menghadap atas
   * @param {string} slotId - Identifikasi slot kartu
   */
  static renderCardHtml(cardData, isFlipped = false, slotId = '') {
    const { type, value } = cardData;
    let cardClass = '';
    let displayVal = '';
    let badgeText = '';
    let iconSymbol = '';

    if (type === 'positive') {
      cardClass = 'card-positive';
      displayVal = `+${Math.abs(value)}`;
      badgeText = 'POSITIF';
      iconSymbol = '✦';
    } else if (type === 'negative') {
      cardClass = 'card-negative';
      displayVal = `-${Math.abs(value)}`;
      badgeText = 'NEGATIF';
      iconSymbol = '◆';
    } else if (type === 'op') {
      cardClass = 'card-op';
      displayVal = value;
      badgeText = 'OPERASI';
      iconSymbol = '⚙';
    }

    const flippedClass = isFlipped ? 'flipped' : '';

    return `
      <div class="card-flipper ${flippedClass}" id="${slotId}" data-type="${type}" data-val="${value}">
        <div class="card-inner">
          <!-- Sisi Belakang Kartu (Default Tertutup) -->
          <div class="card-face card-back">
            <div class="card-back-pattern">
              <div class="back-logo">
                <span class="logo-icon">🎴</span>
                <span class="logo-text">KartuMath</span>
              </div>
              <div class="back-decor-dots"></div>
            </div>
          </div>
          <!-- Sisi Depan Kartu (Terbuka) -->
          <div class="card-face card-front ${cardClass}">
            <div class="card-corner top-left">
              <span class="corner-val">${displayVal}</span>
              <span class="corner-icon">${iconSymbol}</span>
            </div>
            <div class="card-body-center">
              <div class="card-badge">${badgeText}</div>
              <div class="card-main-symbol">${displayVal}</div>
              <div class="card-sub-decor">${iconSymbol} ${iconSymbol} ${iconSymbol}</div>
            </div>
            <div class="card-corner bottom-right">
              <span class="corner-val">${displayVal}</span>
              <span class="corner-icon">${iconSymbol}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

window.CardSystem = CardSystem;
