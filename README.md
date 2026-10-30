# KartuMath – Petualangan Bilangan Bulat (SMP Kelas VII)

Website media pembelajaran matematika interaktif berbasis permainan (*game-based learning*) yang dirancang khusus untuk siswa SMP kelas VII dalam memahami konsep bilangan positif, bilangan negatif, dan operasi hitung bilangan bulat.

---

## 🌟 Keunggulan & Konsep Desain
1. **Palet Warna Soft Pastel yang Menenangkan**:
   - Menghindari warna-warna neon yang mencolok agar mata siswa dan guru tetap nyaman selama sesi belajar di kelas.
   - Kartu Positif: Sage Green lembut (`#EDF7F1`).
   - Kartu Negatif: Warm Blush / Coral lembut (`#FDF2F2`).
   - Kartu Operasi: Periwinkle / Slate Blue lembut (`#EFF5FA`).
2. **Efek Kartu 3D Flip & Desain Realistis**:
   - Kartu digital memiliki tampilan depan dan belakang dengan animasi flip 3D menyerupai kartu fisik sungguhan.
3. **Garis Bilangan Interaktif**:
   - Garis bilangan interaktif yang dapat digerakkan secara visual untuk memahami arah penambahan (+) ke kanan dan pengurangan (-) ke kiri.
4. **Simulator Konteks Kehidupan Nyata**:
   - Termometer suhu (di atas dan di bawah 0°C).
   - Ketinggian pesawat vs kedalaman kapal selam di bawah permukaan air laut.
   - Keuangan untung (+) dan rugi (-).
5. **Pembahasan Langkah demi Langkah Otomatis**:
   - Setiap selesai menjawab, sistem menyajikan penjelasan terstruktur berdasarkan aturan tanda bilangan bulat serta animasi garis bilangan yang menunjukkan lompatan nilai.
6. **Portal Khusus Guru (Teacher Dashboard)**:
   - Rekap nilai kelompok dan akurasi kelas.
   - Analisis otomatis kesalahan umum siswa (*miskonsepsi*).
   - Mode presentasi proyektor LCD untuk diskusi bersama seluruh kelas.
   - Fasilitas cetak lembar kartu fisik siap pakai di kelas.

---

## 🚀 Cara Menjalankan Website
Website ini dibuat murni menggunakan teknologi standar web modern (**HTML5, CSS3, dan Vanilla JavaScript**) tanpa dependensi eksternal yang rumit:
1. Buka folder: `C:\Users\Lenovo X13\.gemini\antigravity\scratch\kartumath`
2. Klik ganda berkas `index.html` untuk membukanya langsung di peramban apa pun (Google Chrome, Microsoft Edge, Mozilla Firefox, Safari).
3. Anda juga dapat menjalankannya melalui server lokal sederhana jika diperlukan:
   ```powershell
   cd "C:\Users\Lenovo X13\.gemini\antigravity\scratch\kartumath"
   python -m http.server 8000
   ```
   Lalu buka `http://localhost:8000` di browser.

---

## 🎴 Aturan Permainan Kartu di Kelas
1. **Pembagian Tim**: Siswa dibagi menjadi dua kelompok atau lebih (misal Tim A vs Tim B).
2. **Batas Waktu**: Setiap soal memiliki waktu maksimal 2 menit (120 detik) untuk mengasah ketangkasan berpikir.
3. **Tanpa Kalkulator**: Melatih kemampuan berhitung mental siswa.
4. **Skor**: Jawaban benar mendapatkan poin dasar + bonus kecepatan waktu + bonus streak jawaban beruntun.
5. **Pembahasan**: Guru bersama siswa dapat langsung meninjau langkah penyelesaian di layar setelah kartu dijawab.
