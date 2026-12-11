# Sistem Perhitungan Biaya Penitipan Kucing

Aplikasi console berbasis TypeScript untuk membantu petugas (kasir/admin) tempat penitipan kucing dalam mengelola transaksi. Aplikasi ini menyimpan data transaksi dalam array di memori dan menyediakan fitur **CRUD (Create, Read, Update, Delete)** serta **Search** untuk mencatat transaksi, menghitung rincian biaya serta diskon secara otomatis, dan mengelola data penitipan agar lebih mudah dan teratur.

**Mata Kuliah:** Pemrograman Dasar  
**Program Studi:** Teknologi Informasi — Fakultas Vokasi, Universitas Brawijaya  
**Kelas / Kelompok:** T1-D / Kelompok 2  
**Dosen Pengampu:** Salnan Ratih Asriningtias, ST., MT.  
**Repository GitHub:** [https://github.com/sabaeiii/Project-UAS](https://github.com/sabaeiii/Project-UAS)[cite: 1]

---

## Anggota Tim

| No | Nama Lengkap | NIM | Akun GitHub |
|----|--------------|-----|-------------|
| 1 | Dety Anggi Agustin Br Tarigan | 263140700111017 | [@detyanggiagustin-dot](https://github.com/detyanggiagustin-dot) |
| 2 | Isna Miftahul Azizah | 263140700111018 | [@mitaaazizah](https://github.com/mitaaazizah) |
| 3 | Raynar Valdis Rasheesa | 263140701111048 | [@sabaeiii](https://github.com/sabaeiii) |

---

## Pembagian Tugas dan Kontribusi

| Nama | Akun GitHub | Fitur / Bagian Kode yang Dikerjakan | Link Pull Request Utama |
|------|-------------|--------------------------------------|-------------------------|
| Dety Anggi Agustin Br Tarigan | [@detyanggiagustin-dot](https://github.com/detyanggiagustin-dot) | Setup proyek, tipe data (`DataPenitipan`), data awal (*seed*), fungsi input & validasi, fitur **CREATE**, dan menu utama (*loop*) pada `src/` | [PR #3](https://github.com/sabaeiii/Project-UAS/pull/3), [PR #12](https://github.com/sabaeiii/Project-UAS/pull/12), [PR #15](https://github.com/sabaeiii/Project-UAS/pull/15), [PR #17](https://github.com/sabaeiii/Project-UAS/pull/17) |
| Isna Miftahul Azizah | [@mitaaazizah](https://github.com/mitaaazizah) | Logika perhitungan biaya & diskon pada `perhitungan.ts`, fitur **DELETE** (konfirmasi Y/N), dan fitur **SEARCH** (kata kunci + filter status & rentang harga) | [PR #4](https://github.com/sabaeiii/Project-UAS/pull/4), [PR #5](https://github.com/sabaeiii/Project-UAS/pull/5), [PR #14](https://github.com/sabaeiii/Project-UAS/pull/14), [PR #18](https://github.com/sabaeiii/Project-UAS/pull/18) |
| Raynar Valdis Rasheesa | [@sabaeiii](https://github.com/sabaeiii) | Fungsi tampilan pada `src/tampilan.ts`, fitur **READ** (semua data, detail per ID, ringkasan), fitur **UPDATE**, serta penggabungan (*merge*) kode tim di branch `develop` | [PR #2](https://github.com/sabaeiii/Project-UAS/pull/2), [PR #11](https://github.com/sabaeiii/Project-UAS/pull/11), [PR #13](https://github.com/sabaeiii/Project-UAS/pull/13), [PR #19](https://github.com/sabaeiii/Project-UAS/pull/19) |

---

## Daftar Fitur

1. **Menu Utama Berulang:** Navigasi menu interaktif (pilihan `0`–`6`) yang terus berjalan hingga pengguna memilih keluar (`0`).
2. **Tambah Data Penitipan (`Create`):** Menambahkan transaksi baru dengan ID otomatis (`PTK-001`, `PTK-002`, dst.) serta validasi ketat pada setiap input[cite: 1].
3. **Lihat Semua Data (`Read`):** Menampilkan seluruh transaksi dalam format tabel beserta ringkasan (jumlah data, total kucing, jumlah yang masih dititipkan, dan total tagihan)[cite: 1].
4. **Lihat Detail Berdasarkan ID (`Read`):** Menampilkan informasi lengkap beserta rincian perhitungan biaya dan diskon untuk satu transaksi tertentu (mendukung input format `PTK-001`, `ptk-1`, maupun `1`)[cite: 1].
5. **Ubah Data (`Update`):** Memperbarui data transaksi yang ada (nama pemilik, jumlah kucing, lama penitipan, pilihan makanan, pilihan layanan, dan status penjemputan) dengan opsi menekan `Enter` untuk mempertahankan nilai lama[cite: 1].
6. **Hapus Data (`Delete`):** Menghapus transaksi berdasarkan ID dengan pratinjau data dan konfirmasi wajib `Y/N`[cite: 1].
7. **Cari Data (`Search`):** Menyaring transaksi berdasarkan kombinasi kata kunci (nama pemilik/ID), filter status (`Semua`, `Masih dititipkan`, `Sudah diambil`), dan rentang total bayar (minimum & maksimum)[cite: 1].

---

## Aturan Tarif dan Diskon

### 1. Tarif Dasar & Pilihan Makanan
* **Biaya Penitipan Dasar:** `Rp30.000` / kucing / hari[cite: 1]
* **Pilihan Makanan:**
  1. Makanan sendiri: `Rp0` / kucing / hari
  2. Makanan penitipan standar: `Rp10.000` / kucing / hari
  3. Makanan penitipan premium: `Rp20.000` / kucing / hari[cite: 1]

### 2. Pilihan Layanan Tambahan (Per Kucing)
1. Tidak memakai layanan: `Rp0`
2. Grooming: `Rp25.000`
3. Potong kuku: `Rp10.000`
4. Grooming dan potong kuku: `Rp30.000`[cite: 1]

### 3. Ketentuan Diskon
* **Diskon 10%:** Penitipan **3 sampai 5 ekor kucing** dengan lama penitipan **7 sampai 14 hari**[cite: 1].
* **Diskon 15%:** Penitipan **lebih dari 5 ekor kucing** dengan lama penitipan **minimal 15 hari**[cite: 1].
* **Diskon 0%:** Selain kedua kondisi di atas[cite: 1].
