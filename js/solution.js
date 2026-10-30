/**
 * KartuMath - Solution & Pedagogy Engine
 * Menghasilkan pembahasan langkah demi langkah dan visualisasi garis bilangan SVG interaktif.
 */

class SolutionEngine {
  /**
   * Menghitung hasil dan menghasilkan penjelasan langkah demi langkah
   * @param {number} a - Bilangan pertama
   * @param {string} op - Operator ('+', '-', '×', '÷')
   * @param {number} b - Bilangan kedua
   * @returns {Object} { result, steps: string[], ruleTitle, numberLineData }
   */
  static generateSolution(a, op, b) {
    let result = 0;
    const steps = [];
    let ruleTitle = '';
    const numLineType = (op === '+' || op === '-') ? 'add_sub' : 'mul_div';

    const fmtA = a > 0 ? `+${a}` : `${a}`;
    const fmtB = b > 0 ? `+${b}` : `${b}`;
    const absA = Math.abs(a);
    const absB = Math.abs(b);

    switch (op) {
      case '+':
        result = a + b;
        ruleTitle = 'Penjumlahan Bilangan Bulat';
        steps.push(`**Identifikasi Bilangan**: Bilangan pertama adalah **${fmtA}** dan bilangan kedua adalah **${fmtB}**.`);

        if (a >= 0 && b >= 0) {
          steps.push(`**Aturan Tanda Sama (Positif + Positif)**: Karena kedua bilangan bernilai positif, jumlahkan langsung kedua nilainya.`);
          steps.push(`**Perhitungan**: ${absA} + ${absB} = **${result}**.`);
          steps.push(`**Kesimpulan**: Hasilnya bernilai positif, yaitu **+${result}**.`);
        } else if (a < 0 && b < 0) {
          steps.push(`**Aturan Tanda Sama (Negatif + Negatif)**: Karena kedua bilangan bertanda negatif, jumlahkan nilai mutlaknya, lalu beri tanda minus.`);
          steps.push(`**Perhitungan**: -(${absA} + ${absB}) = -(${absA + absB}) = **${result}**.`);
          steps.push(`**Kesimpulan**: Hasil akhirnya adalah **${result}**.`);
        } else {
          // Beda tanda
          steps.push(`**Aturan Tanda Berbeda**: Bandingkan nilai mutlak kedua bilangan: |${fmtA}| = ${absA} dan |${fmtB}| = ${absB}.`);
          if (absA === absB) {
            steps.push(`Kedua bilangan memiliki nilai mutlak yang sama namun berlawanan tanda, sehingga saling menghilangkan.`);
            steps.push(`**Perhitungan**: ${absA} - ${absB} = **0**.`);
            steps.push(`**Kesimpulan**: Hasil akhirnya adalah **0**.`);
          } else {
            const larger = absA > absB ? a : b;
            const largerAbs = Math.max(absA, absB);
            const smallerAbs = Math.min(absA, absB);
            const selisih = largerAbs - smallerAbs;
            const tanda = larger > 0 ? 'positif (+)' : 'negatif (-)';

            steps.push(`Kurangkan nilai yang lebih besar dengan yang lebih kecil: ${largerAbs} - ${smallerAbs} = ${selisih}.`);
            steps.push(`Tanda hasil mengikuti bilangan dengan nilai mutlak lebih besar, yaitu **${larger > 0 ? '+' + larger : larger}** bertanda **${tanda}**.`);
            steps.push(`**Kesimpulan**: Jadi, ${fmtA} + (${fmtB}) = **${result > 0 ? '+' + result : result}**.`);
          }
        }
        break;

      case '-':
        result = a - b;
        ruleTitle = 'Pengurangan Bilangan Bulat (Konsep Penjumlahan Lawan)';
        steps.push(`**Identifikasi Soal**: Pengurangan bilangan bulat dapat diubah menjadi **penjumlahan dengan lawan dari bilangan pengurang**.`);
        const lawanB = -b;
        const fmtLawanB = lawanB > 0 ? `+${lawanB}` : `${lawanB}`;
        steps.push(`**Mengubah Bentuk**: Lawan dari (${fmtB}) adalah (${fmtLawanB}).`);
        steps.push(`Sehingga soal diubah menjadi: **(${fmtA}) + (${fmtLawanB})**.`);

        // Jelaskan penjumlahan hasil perubahan
        if (a >= 0 && lawanB >= 0) {
          steps.push(`Kedua bilangan sekarang sama-sama positif: ${absA} + ${Math.abs(lawanB)} = **${result}**.`);
        } else if (a < 0 && lawanB < 0) {
          steps.push(`Kedua bilangan sama-sama negatif: -(${absA} + ${Math.abs(lawanB)}) = **${result}**.`);
        } else {
          const larger = Math.abs(a) >= Math.abs(lawanB) ? a : lawanB;
          const largerAbs = Math.max(Math.abs(a), Math.abs(lawanB));
          const smallerAbs = Math.min(Math.abs(a), Math.abs(lawanB));
          const selisih = largerAbs - smallerAbs;
          steps.push(`Karena berbeda tanda, kurangkan nilainya: ${largerAbs} - ${smallerAbs} = ${selisih}.`);
          steps.push(`Tanda mengikuti bilangan dengan nilai mutlak terbesar (${larger > 0 ? '+' + larger : larger}).`);
        }
        steps.push(`**Kesimpulan**: Hasil akhir dari (${fmtA}) - (${fmtB}) adalah **${result > 0 ? '+' + result : result}**.`);
        break;

      case '×':
        result = a * b;
        ruleTitle = 'Perkalian Bilangan Bulat';
        steps.push(`**Nilai Pengali**: Hitung perkalian nilai mutlaknya terlebih dahulu: ${absA} × ${absB} = **${Math.abs(result)}**.`);
        
        if ((a > 0 && b > 0) || (a < 0 && b < 0)) {
          steps.push(`**Aturan Tanda Sama**: Perkalian dua bilangan bertanda **sama** (keduanya positif atau keduanya negatif) **selalu menghasilkan bilangan POSITIF (+)**.`);
          steps.push(`Catatan: (+) × (+) = (+) dan (-) × (-) = (+).`);
          steps.push(`**Kesimpulan**: Jadi, (${fmtA}) × (${fmtB}) = **+${result}**.`);
        } else {
          steps.push(`**Aturan Tanda Berbeda**: Perkalian dua bilangan bertanda **berbeda** (satu positif, satu negatif) **selalu menghasilkan bilangan NEGATIF (-)**.`);
          steps.push(`Catatan: (+) × (-) = (-) dan (-) × (+) = (-).`);
          steps.push(`**Kesimpulan**: Jadi, (${fmtA}) × (${fmtB}) = **${result}**.`);
        }
        break;

      case '÷':
        result = Math.round(a / b);
        ruleTitle = 'Pembagian Bilangan Bulat';
        steps.push(`**Nilai Pembagi**: Hitung pembagian nilai mutlaknya terlebih dahulu: ${absA} ÷ ${absB} = **${Math.abs(result)}**.`);

        if ((a > 0 && b > 0) || (a < 0 && b < 0)) {
          steps.push(`**Aturan Tanda Sama**: Pembagian dua bilangan bertanda **sama** **selalu menghasilkan bilangan POSITIF (+)**.`);
          steps.push(`Catatan: (+) ÷ (+) = (+) dan (-) ÷ (-) = (+).`);
          steps.push(`**Kesimpulan**: Jadi, (${fmtA}) ÷ (${fmtB}) = **+${result}**.`);
        } else {
          steps.push(`**Aturan Tanda Berbeda**: Pembagian dua bilangan bertanda **berbeda** **selalu menghasilkan bilangan NEGATIF (-)**.`);
          steps.push(`Catatan: (+) ÷ (-) = (-) dan (-) ÷ (+) = (-).`);
          steps.push(`**Kesimpulan**: Jadi, (${fmtA}) ÷ (${fmtB}) = **${result}**.`);
        }
        break;
    }

    return {
      result,
      steps,
      ruleTitle,
      a,
      op,
      b,
      numLineType
    };
  }

  /**
   * Menghasilkan SVG Garis Bilangan yang Dinamis, Indah, dan Berwarna Lembut
   * @param {number} a 
   * @param {string} op 
   * @param {number} b 
   * @param {number} result 
   * @returns {string} SVG HTML String
   */
  static renderNumberLineSvg(a, op, b, result) {
    // Tentukan jangkauan garis bilangan (min & max)
    const points = [0, a, result];
    if (op === '+' || op === '-') {
      points.push(a);
    }
    let minVal = Math.min(...points) - 2;
    let maxVal = Math.max(...points) + 2;

    // Pastikan batas minimal nyaman dipandang (setidaknya -7 s.d +7)
    minVal = Math.min(minVal, -6);
    maxVal = Math.max(maxVal, 6);

    const totalUnits = maxVal - minVal;
    const svgWidth = 640;
    const svgHeight = 160;
    const paddingX = 45;
    const axisY = 95;
    const usableWidth = svgWidth - (paddingX * 2);

    const getX = (val) => paddingX + ((val - minVal) / totalUnits) * usableWidth;

    let svg = `<svg viewBox="0 0 ${svgWidth} ${svgHeight}" class="number-line-svg" xmlns="http://www.w3.org/2000/svg">`;

    // Latar belakang lembut transparan
    svg += `<defs>
      <linearGradient id="sageGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#5FA777" />
        <stop offset="100%" stop-color="#489060" />
      </linearGradient>
      <linearGradient id="coralGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#E27D73" />
        <stop offset="100%" stop-color="#CE655B" />
      </linearGradient>
      <linearGradient id="blueGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#5C82A6" />
        <stop offset="100%" stop-color="#476C8E" />
      </linearGradient>
      <marker id="arrowHead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <path d="M0,0 L0,6 L6,3 z" fill="#4A5568" />
      </marker>
      <marker id="arrowSage" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <path d="M0,0 L0,6 L6,3 z" fill="#489060" />
      </marker>
      <marker id="arrowCoral" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <path d="M0,0 L0,6 L6,3 z" fill="#CE655B" />
      </marker>
      <marker id="arrowBlue" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <path d="M0,0 L0,6 L6,3 z" fill="#476C8E" />
      </marker>
    </defs>`;

    // Garis sumbu utama dengan panah di kedua ujung
    svg += `<line x1="${paddingX - 15}" y1="${axisY}" x2="${svgWidth - paddingX + 15}" y2="${axisY}" stroke="#94A3B8" stroke-width="3" stroke-linecap="round" />`;
    svg += `<polygon points="${paddingX - 18},${axisY} ${paddingX - 8},${axisY - 5} ${paddingX - 8},${axisY + 5}" fill="#94A3B8" />`;
    svg += `<polygon points="${svgWidth - paddingX + 18},${axisY} ${svgWidth - paddingX + 8},${axisY - 5} ${svgWidth - paddingX + 8},${axisY + 5}" fill="#94A3B8" />`;

    // Titik-titik angka (Ticks)
    for (let i = minVal; i <= maxVal; i++) {
      const x = getX(i);
      const isZero = i === 0;
      const isResult = i === result;
      const isFirst = i === a;

      // Garis tick
      const tickH = isZero ? 12 : 7;
      const tickStroke = isZero ? '#1E293B' : '#94A3B8';
      const tickWidth = isZero ? 2.5 : 1.5;
      svg += `<line x1="${x}" y1="${axisY - tickH}" x2="${x}" y2="${axisY + tickH}" stroke="${tickStroke}" stroke-width="${tickWidth}" />`;

      // Label angka
      const labelColor = isZero ? '#1E293B' : (i > 0 ? '#4A5568' : '#64748B');
      const fontWeight = (isZero || isResult) ? '700' : '500';
      const prefix = i > 0 ? `+${i}` : `${i}`;
      const displayText = isZero ? '0' : prefix;

      svg += `<text x="${x}" y="${axisY + 24}" text-anchor="middle" font-size="11" font-weight="${fontWeight}" fill="${labelColor}" font-family="Plus Jakarta Sans, sans-serif">${displayText}</text>`;
    }

    // Busur lompatan visual
    if (op === '+' || op === '-') {
      // 1. Lompatan pertama: dari 0 ke a
      const x0 = getX(0);
      const xa = getX(a);
      if (a !== 0) {
        const mid1X = (x0 + xa) / 2;
        const arc1H = 35;
        const color1 = a > 0 ? 'url(#sageGrad)' : 'url(#coralGrad)';
        const marker1 = a > 0 ? 'url(#arrowSage)' : 'url(#arrowCoral)';
        const path1 = `M ${x0} ${axisY - 5} Q ${mid1X} ${axisY - arc1H} ${xa} ${axisY - 5}`;
        svg += `<path d="${path1}" fill="none" stroke="${color1}" stroke-width="2.5" stroke-dasharray="4,2" marker-end="${marker1}" />`;
        svg += `<text x="${mid1X}" y="${axisY - arc1H - 4}" text-anchor="middle" font-size="10" font-weight="600" fill="#475569">Mulai: ${a > 0 ? '+' + a : a}</text>`;
      }

      // 2. Lompatan kedua: dari a ke result
      const xr = getX(result);
      if (xa !== xr) {
        const mid2X = (xa + xr) / 2;
        const arc2H = 55;
        const color2 = 'url(#blueGrad)';
        const marker2 = 'url(#arrowBlue)';
        const path2 = `M ${xa} ${axisY - 5} Q ${mid2X} ${axisY - arc2H} ${xr} ${axisY - 5}`;
        const opLabel = `${op} (${b > 0 ? '+' + b : b})`;
        svg += `<path d="${path2}" fill="none" stroke="${color2}" stroke-width="3" marker-end="${marker2}" />`;
        svg += `<text x="${mid2X}" y="${axisY - arc2H - 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2C5282">${opLabel}</text>`;
      }
    } else {
      // Untuk perkalian/pembagian: tunjukkan panah langsung dari 0 ke hasil akhir
      const x0 = getX(0);
      const xr = getX(result);
      const midX = (x0 + xr) / 2;
      const arcH = 45;
      const col = result >= 0 ? 'url(#sageGrad)' : 'url(#coralGrad)';
      const marker = result >= 0 ? 'url(#arrowSage)' : 'url(#arrowCoral)';
      if (result !== 0) {
        const path = `M ${x0} ${axisY - 5} Q ${midX} ${axisY - arcH} ${xr} ${axisY - 5}`;
        svg += `<path d="${path}" fill="none" stroke="${col}" stroke-width="3" marker-end="${marker}" />`;
        svg += `<text x="${midX}" y="${axisY - arcH - 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">${op === '×' ? 'Hasil Perkalian' : 'Hasil Pembagian'}: ${result > 0 ? '+' + result : result}</text>`;
      }
    }

    // Sorotan titik hasil akhir (Target Dot with cute pulse ring)
    const resX = getX(result);
    svg += `<circle cx="${resX}" cy="${axisY}" r="7" fill="#FBBF24" stroke="#D97706" stroke-width="2" />`;
    svg += `<circle cx="${resX}" cy="${axisY}" r="3" fill="#FFFFFF" />`;

    svg += `</svg>`;
    return svg;
  }
}

window.SolutionEngine = SolutionEngine;
