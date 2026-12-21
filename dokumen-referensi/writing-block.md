# DOKUMEN SPESIFIKASI PERBAIKAN UI/UX
## PORTAL REGISTRASI KEGIATAN
**Revisi: Penyempurnaan UI sebelum Audit Keamanan**  
**Basis frontend: Revisi 5.1.2**  
**Lingkungan pengerjaan: UJI**

---

## 1. TUJUAN

Dokumen ini menjadi acuan pelaksanaan penyempurnaan tampilan dan pengalaman pengguna Portal Registrasi Kegiatan.

Perbaikan bertujuan untuk:
1. Menyempurnakan navigasi mobile dan desktop.
2. Memperbaiki konsistensi tata letak dan tipografi.
3. Menambahkan pengelolaan arsip agenda.
4. Memastikan tampilan preview laporan konsisten dalam semua mode tema.
5. Mempertahankan seluruh fungsi aplikasi yang telah berjalan dan lolos pengujian.

## 2. DASAR PENGERJAAN

File frontend yang menjadi dasar pengerjaan adalah:

`index.html` Revisi 5.1.2.

Tidak menggunakan versi frontend sebelumnya sebagai basis pengganti.

Seluruh pekerjaan dilakukan pada lingkungan UJI. Tidak diperkenankan mengubah atau menerapkan perubahan langsung pada aplikasi produksi.

## 3. SPESIFIKASI PERBAIKAN

### 3.1. Bottom Navigation Mobile

#### A. Halaman Formulir

- Navigasi dibagi menjadi 2 kolom dengan lebar sama.
- Ikon dan label menu selalu ditampilkan.
- Tidak menggunakan efek transisi.
- Tetap mengikuti desain visual Glass Layered.
- Ukuran tombol dan area sentuh dibuat nyaman untuk perangkat mobile.

#### B. Halaman Pengguna setelah Login

- Desain dan efek transisi yang sudah disetujui tetap dipertahankan.
- Kondisi awal: seluruh menu hanya menampilkan ikon.
- Ketika aktif: ikon dan label tampil di dalam kapsul putih.
- Ikon aktif berwarna Navy Blue, ikon tidak aktif berwarna putih.
- Lebar kapsul setiap menu saat aktif harus sama, tidak mengikuti panjang atau jumlah huruf label.
- Gunakan lebar kapsul menu Beranda atau Agenda sebagai standar ukuran semua menu aktif.
- Menu dengan label lebih pendek maupun lebih panjang tetap menggunakan lebar kapsul yang sama.
- Menu lain menyesuaikan posisi secara proporsional ketika kapsul aktif muncul.
- Transisi tetap 300–400 ms.
- Tidak boleh terjadi overflow atau perubahan posisi yang mengganggu.
- Hak akses dan visibilitas menu berdasarkan peran tetap berlaku.

1. Ikon pada Bottom Menu
- Menu Kelola Akun ditambahkan ikon.
- Menu Pengaturan Laporan ditambahkan ikon.
- Posisi ikon rata kanan pada masing-masing item menu.
- Ikon menggunakan keluarga visual yang sama dengan ikon navigasi lainnya.
- Ukuran dan ketebalan garis dibuat konsisten.
- Fungsi dan hak akses menu tidak berubah.

### 3.2. Navigasi Desktop

- Navigasi menggunakan wadah berbentuk pill dengan efek glass yang halus.
- Semua menu yang diizinkan tampil langsung tanpa menu Lainnya.
- Menu aktif menggunakan Navy Blue.
- Menu tidak aktif menggunakan Slate.
- Profil ditampilkan di kanan atas menggunakan ikon.
- Tombol logout menggunakan ikon.
- Navigasi tetap terlihat saat halaman digulir ke bawah (*sticky navigation*).
- Posisi navigasi tetap berada di bagian atas dan tidak menghilang ketika konten digulir.
- Jarak antara header dan konten diperbaiki agar tidak terdapat ruang kosong berlebihan.
- Margin vertikal dibuat seimbang pada berbagai ukuran layar.

### 3.3. Dashboard / Beranda

Dashboard menjadi halaman awal setelah pengguna berhasil login.

Kartu ringkasan hanya ditampilkan pada halaman Beranda, meliputi:

1. Agenda Aktif/Selesai.
2. Tiket Terbit.
3. Hadir.
4. Belum Hadir.
5. Petugas Aktif (khusus Admin).
6. Scan Ganda/Tidak Valid (khusus Admin).

Ketentuan tampilan:

- Angka ringkasan menggunakan ukuran sekitar dua kali ukuran sebelumnya.
- Angka tidak menggunakan bold.
- Label ditempatkan di bagian bawah kanan.
- Ikon ditempatkan di bagian kanan atas.
- Untuk nilai berbentuk perbandingan, misalnya 12/20, hanya angka pertama yang diperbesar.
- Menghapus tulisan "Ringkasan Kegiatan" di atas kartu.
- Tampilan responsif pada perangkat mobile dan desktop.

Kartu	Perubahan
- Petugas Aktif			Tinggi kartu menjadi setengah dari tinggi normal pada desktop
- Scan Ganda/Tidak Valid	Tinggi kartu menjadi setengah dari tinggi normal pada desktop
- Keterangan scan		Diubah menjadi Scan Gagal

Ketentuan tambahan:
- Pengurangan tinggi hanya berlaku pada mode desktop.
- Pada mobile, tampilan kartu tetap mengikuti desain responsif yang sudah disepakati.
- Data dan logika perhitungan tidak berubah.

Ikon dan Angka Kartu Ringkasan
- Setiap kartu memiliki ikon di pojok kanan atas.
- Ikon menggunakan keluarga visual yang sama dengan ikon menu navigasi, Profil, dan pengaturan tema Dark/Light.
- Ukuran, ketebalan garis, dan gaya ikon konsisten.
- Ikon harus relevan dengan informasi kartu.
- Angka utama menggunakan semi-bold: sedikit lebih tebal dari normal, tetapi tidak terlalu tebal.
- Ukuran angka tetap mengikuti ketentuan sebelumnya, sekitar dua kali ukuran awal.
- Untuk angka perbandingan seperti 12/20, hanya angka pertama yang diperbesar.

### 3.4. Tipografi Sapaan dan Nama Pengguna

Sapaan dashboard menggunakan dua jenis font berbeda.

| Elemen | Font | Warna |
|---|---|---|
| Selamat Pagi/Siang/Sore/Malam | Arvo | Hitam default |
| Nama pengguna | Caveat | Oranye Claude `#D97757` |

Ketentuan:

- Sapaan berubah otomatis mengikuti waktu.
- Ukuran huruf sapaan dan nama pengguna sama.
- Ketebalan huruf keduanya sama.
- Tinggi visual dan baseline kedua teks diselaraskan.
- Warna sapaan mengikuti warna teks default tema agar tetap terbaca.
- Nama pengguna menggunakan warna oranye `#D97757`.

Fallback font:

- Jika Arvo gagal dimuat, gunakan font serif.
- Jika Caveat gagal dimuat, gunakan font kaligrafi/cursive sebagai alternatif.
- Kegagalan pemuatan font tidak boleh mengganggu tata letak dashboard.

### 3.5. Menu dan Pengelolaan Arsip Agenda

Ditambahkan menu **Arsip** untuk mengelola agenda lama maupun agenda yang sengaja diarsipkan.

#### A. Fungsi Arsipkan

Pengguna yang memiliki kewenangan dapat mengarsipkan agenda melalui tindakan Arsipkan.

Ketika agenda diarsipkan:

- Agenda tidak lagi muncul pada daftar agenda utama yang aktif.
- Agenda muncul pada menu Arsip.
- Status arsip disimpan di database.
- Data agenda tidak dihapus.
- Data peserta, tiket, dan riwayat check-in tetap dipertahankan.
- Agenda tetap dapat dibuka dan ditelusuri.

#### B. Fungsi Keluarkan dari Arsip

Pengguna yang memiliki kewenangan dapat mengeluarkan agenda dari arsip.

Ketika tindakan dilakukan:

- Status arsip dikembalikan menjadi tidak diarsipkan.
- Agenda kembali ke daftar agenda utama.
- Seluruh data dan riwayat tetap utuh.

#### C. Detail dan Laporan Agenda Arsip

Agenda yang diarsipkan tetap dapat digunakan untuk:

- Melihat detail kegiatan.
- Melihat daftar peserta.
- Melihat status kehadiran.
- Melihat riwayat check-in.
- Membuat rekapitulasi.
- Mencetak laporan.
- Mengunduh laporan.

#### D. Ketentuan Pengarsipan

- Agenda yang telah selesai tidak otomatis diarsipkan.
- Pengarsipan dilakukan melalui tindakan pengguna.
- Agenda yang sudah berlalu tetap tersimpan.
- Pengarsipan bukan penghapusan data.
- Tidak boleh menghapus data peserta, tiket, atau check-in akibat pengarsipan.
- Hak akses mengikuti kewenangan pengguna.
- Status arsip harus tersimpan secara permanen di database sampai ada tindakan perubahan.

#### E. Ketentuan Tombol Simpan Pengaturan Kop dan Laporan

Teks tombol:
- Pengaturan Kop: Simpan
- Pengaturan Laporan: Simpan

### 3.6. Halaman Profil Pengguna

- Halaman Profil menjadi halaman tersendiri.
- Tidak lagi tampil sebagai lapisan di atas halaman sebelumnya.
- Menyediakan tombol Kembali yang jelas.
- Ketika halaman Profil dibuka, proses scanner harus dihentikan.
- Perubahan tidak boleh mengganggu fungsi akun dan autentikasi.

### 3.7. Formulir dan Komponen Input

- Input menggunakan bentuk pill/rounded.
- Tombol memiliki area sentuh yang nyaman.
- Jarak antar-elemen dibuat konsisten.
- Validasi dan pesan kesalahan tetap berfungsi.
- Status disabled tetap dipertahankan.
- Menghilangkan microcopy yang tidak diperlukan.
- Tidak mengubah proses penyimpanan atau validasi data yang sudah berjalan.

### 3.8. Tampilan Tiket dan Informasi Kegiatan

- Tata letak tiket dibuat seimbang dan mudah dibaca.
- Logo dan lokasi kegiatan tetap ditampilkan.
- QR Code harus tetap utuh dan dapat dibaca.
- Informasi publik dan tiket PDF tidak menampilkan nomor rangka maupun nomor mesin.
- Nomor polisi disamarkan sebagian.
- Informasi tanggal dan waktu kegiatan ditampilkan dengan format yang konsisten.

### 3.9. Format Waktu Check-in dan Laporan

Format waktu yang digunakan:

`Hari, dd-mm-yyyy HH:mm:ss WIB`

Ketentuan:

- Nama hari menggunakan Bahasa Indonesia.
- Jam menggunakan format 24 jam.
- Menggunakan waktu check-in aktual peserta.
- Tidak terjadi pergeseran zona waktu.
- Berlaku pada rekapitulasi dan hasil cetak/PDF.

### 3.10. Sistem Tema Global

Aplikasi mendukung tiga pilihan tema:

1. Light.
2. Dark.
3. System.

Ketentuan:

- Pilihan tema tersimpan sehingga tetap berlaku saat pengguna membuka kembali aplikasi.
- Tema berlaku pada halaman publik, formulir pendaftaran, tiket, dan halaman petugas.
- Perubahan tema diterapkan secara konsisten pada seluruh komponen antarmuka.
- Pilihan tema dapat diubah melalui kontrol tema.
- Siklus pergantian tema mengikuti urutan System → Light → Dark → System.
- Tampilan dokumen dan laporan tidak mengikuti tema aplikasi.

### 3.11. Preview Rekapitulasi dan Laporan

Preview rekapitulasi dan laporan harus selalu menggunakan tampilan dokumen cetak, terlepas dari pilihan tema aplikasi.

Ketentuan:

- Latar belakang kertas selalu putih.
- Teks selalu hitam atau warna gelap yang sesuai standar dokumen.
- Tabel, garis, border, dan pemisah menggunakan warna standar dokumen.
- Logo dan identitas instansi tetap tampil sebagaimana mestinya.
- Tidak ada warna latar gelap atau elemen tema aplikasi yang masuk ke area dokumen.
- Preview, hasil cetak, dan PDF harus konsisten.
- Perubahan tema aplikasi tidak boleh mengubah tampilan laporan.

**Prinsip:** tema aplikasi hanya berlaku untuk antarmuka aplikasi. Preview laporan, dokumen cetak, tiket cetak, dan PDF menggunakan tampilan dokumen putih.

## 4. SISTEM DESAIN GLOBAL

Konsep desain yang dipertahankan adalah **Glass Layered – Modern Berlapis**.

Palet warna:

| Elemen | Warna | Kode |
|---|---|---|
| Primary Navy Blue | Navy Blue | `#1E3A8A` |
| Secondary Sky Blue | Sky Blue | `#0EA5E9` |
| Success | Emerald | `#10B981` |
| Warning | Amber | `#F59E0B` |
| Danger | Red | `#EF4444` |
| Neutral | Slate | `#64748B` |
| Background | Soft White | `#F8FAFC` |
| Nama Pengguna | Claude Orange | `#D97757` |

Standar tambahan:

- Glassmorphism digunakan secara terbatas.
- Mengutamakan keterbacaan dan performa.
- Skala jarak menggunakan kelipatan 4 px.
- Ikon menggunakan satu keluarga visual yang konsisten, misalnya Lucide.
- Ikon harus sesuai dengan fungsi, ukuran, dan ketebalan garis.
- Menghindari ikon dekoratif atau ambigu.
- Kontras teks dan latar harus tetap memadai dalam tema terang maupun gelap.

## 5. BATASAN PERUBAHAN

Pengerjaan harus mengikuti batasan berikut:

1. Menggunakan `index.html` Revisi 5.1.2 sebagai basis frontend.
2. Tidak menggunakan file versi lama sebagai basis pengganti.
3. Tidak mengubah fungsi yang sudah berjalan kecuali diperlukan untuk memenuhi spesifikasi.
4. Tidak mengubah alur autentikasi, sesi, dan hak akses yang sudah ada.
5. Tidak mengubah API atau logika bisnis yang tidak berkaitan dengan kebutuhan revisi.
6. Penambahan fitur Arsip boleh memerlukan perubahan GAS/backend dan database, tetapi hanya sebatas kebutuhan fungsi tersebut.
7. Setiap perubahan backend harus diuji untuk memastikan tidak mengganggu data dan fungsi lama.
8. Tidak menambahkan fitur baru di luar dokumen ini.
9. Seluruh pekerjaan dilakukan pada lingkungan UJI.
10. Tidak melakukan deployment atau perubahan pada aplikasi produksi.

## 6. RENCANA PENGUJIAN

### A. Pengujian Mobile

- [ ] Bottom navigation Formulir tampil dalam dua kolom sama lebar.
- [ ] Ikon dan tulisan Formulir selalu tampil.
- [ ] Tidak ada transisi pada bottom navigation Formulir.
- [ ] Bottom navigation pengguna tampil dalam lima kolom sama lebar.
- [ ] Transisi menu pengguna berjalan sesuai spesifikasi.
- [ ] Label menu aktif tampil dengan benar.
- [ ] Tidak terjadi overflow.
- [ ] Dashboard dan kartu ringkasan responsif.
- [ ] Font sapaan dan nama pengguna sesuai spesifikasi.
- [ ] Warna nama pengguna sesuai.
- [ ] Tema Light, Dark, dan System berfungsi.
- [ ] Preview laporan tetap putih pada semua tema.
- [ ] Fungsi arsipkan dan keluarkan dari arsip berjalan.
- [ ] Laporan agenda lama dan agenda arsip dapat dibuat.

### B. Pengujian Desktop

- [ ] Navigasi tampil sesuai hak akses.
- [ ] Navigasi tetap terlihat ketika halaman digulir.
- [ ] Jarak header dan konten seimbang.
- [ ] Dashboard dan kartu ringkasan tampil proporsional.
- [ ] Profil tampil sebagai halaman tersendiri.
- [ ] Tema berfungsi pada seluruh antarmuka.
- [ ] Preview laporan tetap putih pada semua tema.
- [ ] Arsip dapat dikelola dan laporan dapat dibuat.

### C. Pengujian Regresi

Seluruh fungsi lama yang telah lolos pengujian Revisi 4 dan Revisi 5 harus diuji ulang, meliputi:

- Login dan logout.
- Daftar agenda.
- Pembuatan dan pembatalan agenda.
- Pendaftaran peserta.
- Pembuatan dan unduhan tiket.
- Pencarian tiket.
- Pemindaian QR Code.
- Check-in peserta.
- Rekapitulasi kehadiran.
- Manajemen pengguna.
- Profil akun.
- Pengaturan aplikasi.
- Penutupan agenda.
- Cetak dan unduh laporan.

Tidak boleh ada fungsi lama yang rusak akibat perubahan UI/UX.

## 7. URUTAN PELAKSANAAN

| Tahap | Kegiatan |
|---|---|
| 1 | Menggunakan sumber frontend Revisi 5.1.2 |
| 2 | Menerapkan penyempurnaan UI/UX |
| 3 | Mengembangkan fungsi Arsip yang diperlukan |
| 4 | Pengujian mobile dan desktop |
| 5 | Perbaikan temuan pengujian |
| 6 | Pengujian regresi seluruh fungsi lama |
| 7 | Finalisasi hasil revisi |
| 8 | Persetujuan hasil revisi |
| 9 | Melanjutkan ke audit keamanan |

## 8. KRITERIA PENYELESAIAN

Pekerjaan dinyatakan selesai apabila:

- Seluruh spesifikasi dalam dokumen telah diterapkan.
- Tampilan mobile dan desktop berjalan sesuai ketentuan.
- Fungsi Arsip berjalan dan datanya tersimpan dengan benar.
- Agenda lama dan agenda arsip tetap dapat dibuatkan laporan.
- Preview laporan tidak terpengaruh tema aplikasi.
- Tidak ditemukan masalah yang menghambat penggunaan.
- Seluruh fungsi lama tetap berjalan setelah pengujian regresi.
- Hasil revisi telah disetujui sebelum dilanjutkan ke audit keamanan.

---

**STATUS DOKUMEN:** Spesifikasi perbaikan UI/UX yang disepakati.  
**STATUS IMPLEMENTASI:** Belum dinyatakan selesai sebelum penerapan dan pengujian pada lingkungan UJI.  
**TAHAP BERIKUTNYA:** Implementasi revisi UI/UX, pengujian, finalisasi, kemudian audit keamanan.