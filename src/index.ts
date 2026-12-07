import * as readline from 'readline';

const rl: readline.Interface = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
});

// Input dibaca per baris melalui event, sehingga diperlukan antrean agar baris
// yang masuk sebelum ada pertanyaan (misalnya saat input di-paste) tidak hilang.
const antrianBaris: string[] = [];
let penunggu: ((baris: string) => void) | null = null;
let inputSelesai: boolean = false;

rl.on('line', (baris: string): void => {
    if (penunggu !== null) {
        const kirim: (baris: string) => void = penunggu;
        penunggu = null;
        kirim(baris);
    } else {
        antrianBaris.push(baris);
    }
});

rl.on('close', (): void => {
    inputSelesai = true;
    if (penunggu !== null) {
        console.log("\n[Info] Input ditutup. Program dihentikan.");
        process.exit(0);
    }
});

// Tipe data dan konstanta

// Data satu transaksi penitipan.
interface DataPenitipan {
    id: string;
    namaPemilik: string;
    jumlahKucing: number;
    lamaPenitipan: number; // dalam hari
    pilihanMakanan: number; // 1 makanan sendiri, 2 standar, 3 premium
    pilihanLayanan: number; // 1 tidak ada, 2 grooming, 3 potong kuku, 4 keduanya
    sudahDiambil: boolean;
}

// Hasil perhitungan biaya untuk satu penitipan.
interface RincianBiaya {
    biayaPenitipan: number;
    biayaMakanan: number;
    biayaLayanan: number;
    totalSebelumDiskon: number;
    persenDiskon: number;
    diskon: number;
    totalBayar: number;
    dapatDiskon: boolean;
}

const HARGA_PER_HARI: number = 30000; // per kucing per hari
const JUMLAH_PILIHAN_MAKANAN: number = 3;
const JUMLAH_PILIHAN_LAYANAN: number = 4;
const MAKS_KUCING: number = 50;
const MAKS_HARI: number = 365;
const BATAS_HARGA_MAKS: number = 1000000000; // batas atas filter harga pada fitur pencarian

const MENU_UTAMA: string[] = [
    "1. Tambah Data Penitipan        (Create)",
    "2. Lihat Semua Data             (Read)",
    "3. Lihat Detail Berdasarkan ID  (Read)",
    "4. Ubah Data                    (Update)",
    "5. Hapus Data                   (Delete)",
    "6. Cari Data                    (Search)",
    "0. Keluar"
];

// Perhitungan biaya dan diskon

// Harga makanan per kucing per hari.
function ambilHargaMakanan(pilihan: number): number {
    let harga: number = 0;
    switch (pilihan) {
        case 1:
            harga = 0; // pemilik membawa makanan sendiri
            break;
        case 2:
            harga = 10000;
            break;
        case 3:
            harga = 20000;
            break;
        default:
            harga = 0;
            break;
    }
    return harga;
}

function ambilNamaMakanan(pilihan: number): string {
    let nama: string = "";
    switch (pilihan) {
        case 1:
            nama = "Makanan sendiri";
            break;
        case 2:
            nama = "Makanan penitipan standar";
            break;
        case 3:
            nama = "Makanan penitipan premium";
            break;
        default:
            nama = "Pilihan makanan tidak tersedia";
            break;
    }
    return nama;
}

// Harga layanan per kucing. Dibayar satu kali, tidak dikalikan lama penitipan.
function ambilHargaLayanan(pilihan: number): number {
    let harga: number = 0;
    switch (pilihan) {
        case 1:
            harga = 0;
            break;
        case 2:
            harga = 25000; // grooming
            break;
        case 3:
            harga = 10000; // potong kuku
            break;
        case 4:
            harga = 30000; // grooming dan potong kuku
            break;
        default:
            harga = 0;
            break;
    }
    return harga;
}

function ambilNamaLayanan(pilihan: number): string {
    let nama: string = "";
    switch (pilihan) {
        case 1:
            nama = "Tidak memakai layanan";
            break;
        case 2:
            nama = "Grooming";
            break;
        case 3:
            nama = "Potong Kuku";
            break;
        case 4:
            nama = "Grooming dan Potong Kuku";
            break;
        default:
            nama = "Pilihan layanan tidak tersedia";
            break;
    }
    return nama;
}

// Aturan diskon sesuai soal UTS:
// 3-5 kucing dengan lama 7-14 hari mendapat 10%,
// lebih dari 5 kucing dengan lama minimal 15 hari mendapat 15%.
function hitungPersenDiskon(jumlahKucing: number, lamaPenitipan: number): number {
    let persen: number = 0;
    if (jumlahKucing >= 3) {
        if (jumlahKucing <= 5) {
            if (lamaPenitipan >= 7 && lamaPenitipan <= 14) {
                persen = 10;
            }
        } else {
            if (lamaPenitipan >= 15) {
                persen = 15;
            }
        }
    }
    return persen;
}

function hitungRincian(data: DataPenitipan): RincianBiaya {
    const hargaMakanan: number = ambilHargaMakanan(data.pilihanMakanan);
    const hargaLayanan: number = ambilHargaLayanan(data.pilihanLayanan);

    const biayaPenitipan: number = HARGA_PER_HARI * data.jumlahKucing * data.lamaPenitipan;
    const biayaMakanan: number = hargaMakanan * data.jumlahKucing * data.lamaPenitipan;
    const biayaLayanan: number = hargaLayanan * data.jumlahKucing;

    const biayaTambahan: number = biayaMakanan + biayaLayanan;

    let totalSebelumDiskon: number = biayaPenitipan;
    totalSebelumDiskon += biayaTambahan;

    const persenDiskon: number = hitungPersenDiskon(data.jumlahKucing, data.lamaPenitipan);

    // Diskon dihitung dari total sebelum diskon: total * persen / 100.
    let diskon: number = totalSebelumDiskon;
    diskon *= persenDiskon;
    diskon /= 100;

    let totalBayar: number = totalSebelumDiskon;
    totalBayar -= diskon;

    const dapatDiskon: boolean = persenDiskon > 0;

    return {
        biayaPenitipan: biayaPenitipan,
        biayaMakanan: biayaMakanan,
        biayaLayanan: biayaLayanan,
        totalSebelumDiskon: totalSebelumDiskon,
        persenDiskon: persenDiskon,
        diskon: diskon,
        totalBayar: totalBayar,
        dapatDiskon: dapatDiskon
    };
}

// Fitur Delete: menghapus data berdasarkan ID setelah konfirmasi Y/N (memakai findIndex dan splice).
async function hapusData(): Promise<void> {
    console.log("\n=== HAPUS DATA PENITIPAN (DELETE) ===");
    if (dataKosong()) {
        return; // data kosong: tidak ada yang bisa dihapus
    }
    cetakTabel(daftarPenitipan); // tampilkan data agar pengguna mudah memilih ID
    const idCari: string = await mintaIdPengguna(buatLabel("Masukkan ID yang akan dihapus"));
    // findIndex mengembalikan posisi data di array, atau -1 jika tidak ada
    const indeks: number = daftarPenitipan.findIndex((data: DataPenitipan): boolean => data.id === idCari);
    if (indeks === -1) {
        console.log("  [!] Data dengan ID \"" + idCari + "\" tidak ditemukan.");
        return;
    }
    const target: DataPenitipan | undefined = daftarPenitipan[indeks]; // data yang akan dihapus
    if (target !== undefined) {
        console.log("\nData yang akan dihapus:");
        cetakRincian(target); // perlihatkan data agar pengguna yakin
        const yakin: boolean = await bacaYaTidak(buatLabel("Yakin menghapus data ini? (Y/N)")); // konfirmasi wajib dijawab
        if (yakin) {
            daftarPenitipan.splice(indeks, 1); // splice membuang 1 elemen mulai dari posisi indeks
            console.log("\n[OK] Data dengan ID " + idCari + " berhasil dihapus. Sisa data: " + daftarPenitipan.length + ".");
        } else {
            console.log("\n[Info] Penghapusan dibatalkan. Data tidak diubah.");
        }
    }
}
// ---------------------------------------------------------------------
// 3.4  FITUR SEARCH : PENCARIAN KATA KUNCI + FILTER
// ---------------------------------------------------------------------

// cocokStatus: memeriksa apakah data sesuai filter status (1 = semua, 2 = dititipkan, 3 = sudah diambil)
function cocokStatus(data: DataPenitipan, modeStatus: number): boolean {
    let cocok: boolean = true; // bawaan: cocok
    switch (modeStatus) {
        case 1: // jika pilihan sama dengan 1
            cocok = true;                 // semua status diterima
            break;
        case 2: // jika pilihan sama dengan 2
            cocok = !data.sudahDiambil;   // operator ! : hanya yang masih dititipkan
            break;
        case 3: // jika pilihan sama dengan 3
            cocok = data.sudahDiambil;    // hanya yang sudah diambil
            break;
        default: // jika tidak ada case yang cocok
            cocok = true;                 // mode tidak dikenal dianggap semua
            break;
    }
    return cocok;
}

// namaFilterStatus: mengubah kode filter status menjadi teks untuk ditampilkan
const namaFilterStatus = (modeStatus: number): string => {
    if (modeStatus === 2) {
        return "Masih dititipkan";
    } else if (modeStatus === 3) {
        return "Sudah diambil";
    }
    return "Semua";
};

// cariData: mencari data berdasarkan kata kunci (nama/ID, tidak sensitif huruf besar/kecil) dan filter tambahan
async function cariData(): Promise<void> {
    console.log("\n=== CARI DATA PENITIPAN (SEARCH) ===");
    if (dataKosong()) {
        return; // data kosong: tidak ada yang bisa dicari
    }
    // kata kunci boleh kosong (artinya semua data); diubah ke huruf kecil agar tidak sensitif huruf besar/kecil
    const kataKunci: string = (await tanya(buatLabel("Kata kunci nama/ID (Enter=semua)"))).trim().toLowerCase();

    console.log("Filter status: 1. Semua   2. Masih dititipkan   3. Sudah diambil");
    const modeStatus: number = await bacaAngka(buatLabel("Filter status (1-3, Enter=1)"), 1, 3, 1); // filter pertama: status

    // filter kedua: rentang total bayar; Enter berarti tanpa batas
    const hargaMin: number = await bacaAngka(buatLabel("Total bayar min. (Enter=0)"), 0, BATAS_HARGA_MAKS, 0);
    const hargaMaks: number = await bacaAngka(buatLabel("Total bayar maks. (Enter=bebas)"), 0, BATAS_HARGA_MAKS, BATAS_HARGA_MAKS);

    if (hargaMin > hargaMaks) {
        console.log("  [!] Total bayar minimum tidak boleh lebih besar dari maksimum. Pencarian dibatalkan.");
        return; // rentang harga tidak masuk akal
    }

    // filter menyaring array: hanya data yang memenuhi SEMUA syarat (kata kunci, status, rentang harga) yang dipertahankan
    const hasil: DataPenitipan[] = daftarPenitipan.filter((data: DataPenitipan): boolean => {
        const totalBayar: number = hitungRincian(data).totalBayar; // total bayar data ini
        const cocokKata: boolean =
            kataKunci === "" ||                                // tanpa kata kunci: semua cocok
            data.namaPemilik.toLowerCase().includes(kataKunci) || // kata kunci ada di nama pemilik
            data.id.toLowerCase().includes(kataKunci);            // atau kata kunci ada di ID
        const cocokHarga: boolean = totalBayar >= hargaMin && totalBayar <= hargaMaks; // total bayar dalam rentang
        return cocokKata && cocokStatus(data, modeStatus) && cocokHarga;               // semua syarat harus terpenuhi
    });

    // ringkasan kriteria pencarian agar hasil mudah dipahami
    const teksKata: string = kataKunci === "" ? "(semua)" : "\"" + kataKunci + "\"";
    console.log("\nKriteria -> Kata kunci: " + teksKata + " | Status: " + namaFilterStatus(modeStatus) +
        " | Total bayar: " + formatRupiah(hargaMin) + " s.d. " + (hargaMaks === BATAS_HARGA_MAKS ? "tanpa batas" : formatRupiah(hargaMaks)));

    if (hasil.length === 0) {
        console.log("\n[!] Tidak ada data yang cocok dengan pencarian."); // pesan jika hasil kosong
    } else {
        console.log("\n[OK] Ditemukan " + hasil.length + " data dari " + daftarPenitipan.length + " data.\n"); // jumlah hasil
        cetakTabel(hasil);      // tampilkan hasil dalam tabel
        cetakRingkasan(hasil);  // tampilkan ringkasan hasil pencarian
    }
}
// Format dan tampilan

// Arrow function untuk memformat angka menjadi rupiah dengan titik pemisah ribuan.
const formatRupiah = (angka: number): string => {
    const teks: string = Math.round(angka).toString(); // dibulatkan terlebih dahulu
    return "Rp" + teks.replace(/\B(?=(\d{3})+(?!\d))/g, "."); // contoh: Rp1.500.000
};

// Mengubah jumlah hari menjadi format "x minggu y hari" dengan operator / dan %.
function formatLama(hari: number): string {
    if (hari < 1 || !Number.isInteger(hari)) {
        return "0 hari"; // lama penitipan harus bilangan bulat minimal 1 hari
    }
    const minggu: number = Math.floor(hari / 7); // jumlah minggu penuh
    const sisaHari: number = hari % 7; // sisa hari setelah dibagi 7
    if (minggu > 0 && sisaHari > 0) {
        return minggu + " minggu " + sisaHari + " hari";
    } else if (sisaHari === 0) {
        return minggu + " minggu"; // tepat kelipatan 7 hari
    } else {
        return sisaHari + " hari"; // kurang dari satu minggu
    }
}

// Mengubah nilai boolean sudahDiambil menjadi teks status.
function teksStatus(data: DataPenitipan): string {
    if (!data.sudahDiambil) {
        return "Dititipkan"; // kucing masih berada di tempat penitipan
    }
    return "Sudah diambil";
}

// Mencetak satu baris dengan format "label : nilai".
function cetakBaris(label: string, nilai: string): void {
    console.log("  " + label.padEnd(22) + ": " + nilai);
}

// Mencetak detail satu data beserta rincian biayanya.
function cetakRincian(data: DataPenitipan): void {
    const rincian: RincianBiaya = hitungRincian(data);
    let teksLama: string = data.lamaPenitipan + " hari";
    if (data.lamaPenitipan >= 7) {
        teksLama += " (" + formatLama(data.lamaPenitipan) + ")"; // keterangan minggu untuk lama 7 hari atau lebih
    }
    console.log("  " + "-".repeat(58));
    cetakBaris("ID", data.id);
    cetakBaris("Nama Pemilik", data.namaPemilik);
    cetakBaris("Jumlah Kucing", data.jumlahKucing + " ekor");
    cetakBaris("Lama Penitipan", teksLama);
    cetakBaris("Makanan", ambilNamaMakanan(data.pilihanMakanan));
    cetakBaris("Layanan", ambilNamaLayanan(data.pilihanLayanan));
    cetakBaris("Status", teksStatus(data));
    console.log("  " + "-".repeat(58));
    cetakBaris("Biaya Penitipan", formatRupiah(rincian.biayaPenitipan) + "  (" + formatRupiah(HARGA_PER_HARI) + " x " + data.jumlahKucing + " x " + data.lamaPenitipan + ")");
    cetakBaris("Biaya Makanan", formatRupiah(rincian.biayaMakanan) + "  (" + formatRupiah(ambilHargaMakanan(data.pilihanMakanan)) + " x " + data.jumlahKucing + " x " + data.lamaPenitipan + ")");
    cetakBaris("Biaya Layanan", formatRupiah(rincian.biayaLayanan) + "  (" + formatRupiah(ambilHargaLayanan(data.pilihanLayanan)) + " x " + data.jumlahKucing + ")");
    cetakBaris("Total Sebelum Diskon", formatRupiah(rincian.totalSebelumDiskon));
    cetakBaris("Diskon (" + rincian.persenDiskon + "%)", formatRupiah(rincian.diskon));
    cetakBaris("TOTAL BAYAR", formatRupiah(rincian.totalBayar));
    console.log("  " + "-".repeat(58));
}

// Menampilkan daftar pilihan makanan beserta harganya.
function tampilPilihanMakanan(): void {
    console.log("Pilihan Makanan (harga per kucing per hari):");
    for (let nomor: number = 1; nomor <= JUMLAH_PILIHAN_MAKANAN; nomor++) {
        console.log("  " + nomor + ". " + ambilNamaMakanan(nomor) + " (" + formatRupiah(ambilHargaMakanan(nomor)) + ")");
    }
}

// Menampilkan daftar pilihan layanan beserta harganya.
function tampilPilihanLayanan(): void {
    console.log("Pilihan Layanan (harga per kucing):");
    for (let nomor: number = 1; nomor <= JUMLAH_PILIHAN_LAYANAN; nomor++) {
        console.log("  " + nomor + ". " + ambilNamaLayanan(nomor) + " (" + formatRupiah(ambilHargaLayanan(nomor)) + ")");
    }
}

// Memotong teks yang terlalu panjang agar kolom tabel tetap lurus.
function potongTeks(teks: string, panjangMaks: number): string {
    if (teks.length > panjangMaks) {
        return teks.slice(0, panjangMaks - 2) + "..";
    }
    return teks;
}

// Mencetak array data dalam bentuk tabel dengan perulangan for.
function cetakTabel(daftar: DataPenitipan[]): void {
    const judul: string = "No ".padEnd(3) + " | " + "ID".padEnd(7) + " | " + "Nama Pemilik".padEnd(18) + " | " + "Kucing" + " | " + "Hari" + " | " + "Total Bayar".padStart(15) + " | " + "Status";
    console.log(judul);
    console.log("-".repeat(judul.length + 7));
    for (let i: number = 0; i < daftar.length; i++) {
        const data: DataPenitipan | undefined = daftar[i]; // bertipe undefined jika indeks di luar array
        if (data === undefined) {
            continue;
        }
        const rincian: RincianBiaya = hitungRincian(data);
        const baris: string =
            String(i + 1).padEnd(3) + " | " +
            data.id.padEnd(7) + " | " +
            potongTeks(data.namaPemilik, 18).padEnd(18) + " | " +
            String(data.jumlahKucing).padStart(6) + " | " +
            String(data.lamaPenitipan).padStart(4) + " | " +
            formatRupiah(rincian.totalBayar).padStart(15) + " | " +
            teksStatus(data);
        console.log(baris);
    }
    console.log("-".repeat(judul.length + 7));
}

// Mencetak ringkasan jumlah data, jumlah kucing, data yang masih dititipkan, dan total tagihan.
function cetakRingkasan(daftar: DataPenitipan[]): void {
    let totalKucing: number = 0;
    for (const data of daftar) {
        totalKucing += data.jumlahKucing;
    }
    const totalTagihan: number = daftar.reduce((jumlah: number, data: DataPenitipan): number => jumlah + hitungRincian(data).totalBayar, 0);
    const masihDititipkan: number = daftar.filter((data: DataPenitipan): boolean => !data.sudahDiambil).length;
    cetakBaris("Jumlah data", daftar.length + " data");
    cetakBaris("Total kucing", totalKucing + " ekor");
    cetakBaris("Masih dititipkan", masihDititipkan + " data");
    cetakBaris("Total tagihan", formatRupiah(totalTagihan));
}

// Mencetak kriteria pencarian yang dipakai. maksBayar bernilai null jika maksimum tidak dibatasi.
function cetakKriteriaPencarian(kataKunci: string, namaStatus: string, minBayar: number, maksBayar: number | null): void {
    let teksMaks: string = "tanpa batas";
    if (maksBayar !== null) {
        teksMaks = formatRupiah(maksBayar);
    }
    console.log("\nKriteria pencarian:");
    cetakBaris("Kata kunci", kataKunci === "" ? "(semua)" : kataKunci);
    cetakBaris("Filter status", namaStatus);
    cetakBaris("Total bayar", formatRupiah(minBayar) + " s.d. " + teksMaks);
}

// Mencetak hasil pencarian: jumlah data ditemukan, tabel, dan ringkasan. Jika kosong, tampilkan pesan.
function cetakHasilPencarian(hasil: DataPenitipan[], totalData: number): void {
    if (hasil.length === 0) {
        console.log("\n  [!] Tidak ada data yang cocok dengan pencarian.");
        return;
    }
    console.log("\nDitemukan " + hasil.length + " dari " + totalData + " data.");
    cetakTabel(hasil);
    cetakRingkasan(hasil);
}

// Fitur Read: menampilkan seluruh data dalam tabel beserta ringkasannya.
function tampilSemuaData(): void {
    console.log("\n=== DAFTAR SEMUA DATA PENITIPAN (READ) ===");
    if (dataKosong()) {
        return; // pesan data kosong sudah dicetak
    }
    cetakTabel(daftarPenitipan);
    cetakRingkasan(daftarPenitipan);
}

// Fitur Read: menampilkan detail satu data berdasarkan ID.
async function tampilDetailData(): Promise<void> {
    console.log("\n=== DETAIL DATA BERDASARKAN ID (READ) ===");
    if (dataKosong()) {
        return;
    }
    const idCari: string = await mintaIdPengguna(buatLabel("Masukkan ID (PTK-001 atau 1)"));
    // findIndex mengembalikan posisi data di array, atau -1 jika tidak ada
    const indeks: number = daftarPenitipan.findIndex((data: DataPenitipan): boolean => data.id === idCari);
    if (indeks === -1) {
        console.log("  [!] Data dengan ID \"" + idCari + "\" tidak ditemukan.");
        return;
    }
    // find mengembalikan objek data yang cocok, atau undefined jika tidak ada
    const ditemukan: DataPenitipan | undefined = daftarPenitipan.find((data: DataPenitipan): boolean => data.id === idCari);
    if (ditemukan !== undefined) {
        console.log("  Data ke-" + (indeks + 1) + " dari " + daftarPenitipan.length + " data.");
        cetakRincian(ditemukan);
    }
}

// Fitur Update: mengubah data berdasarkan ID. Enter pada kolom mana pun berarti kolom itu tidak diubah.
async function ubahData(): Promise<void> {
    console.log("\n=== UBAH DATA PENITIPAN (UPDATE) ===");
    if (dataKosong()) {
        return; // data kosong: tidak ada yang bisa diubah
    }
    cetakTabel(daftarPenitipan); // tampilkan data agar pengguna mudah memilih ID
    const idCari: string = await mintaIdPengguna(buatLabel("Masukkan ID yang akan diubah"));
    // findIndex mengembalikan posisi data di array, atau -1 jika tidak ada
    const indeks: number = daftarPenitipan.findIndex((data: DataPenitipan): boolean => data.id === idCari);
    if (indeks === -1) {
        console.log("  [!] Data dengan ID \"" + idCari + "\" tidak ditemukan.");
        return;
    }
    const lama: DataPenitipan | undefined = daftarPenitipan[indeks]; // data lama berdasarkan indeks
    if (lama === undefined) {
        return; // pengaman tipe data: elemen array bisa bertipe undefined
    }

    console.log("\nData saat ini:");
    cetakRincian(lama); // nilai lama ditampilkan sebelum diubah
    console.log("Tekan Enter pada kolom yang tidak ingin diubah.\n");

    // Setiap kolom ditanyakan dengan nilai lama sebagai bawaan, validasi tetap berlaku.
    const nama: string = await bacaNama(buatLabel("Nama pemilik [" + lama.namaPemilik + "]"), lama.namaPemilik);
    const jumlah: number = await bacaAngka(buatLabel("Jumlah kucing [" + lama.jumlahKucing + "] (1-" + MAKS_KUCING + ")"), 1, MAKS_KUCING, lama.jumlahKucing);
    const lamaHari: number = await bacaAngka(buatLabel("Lama penitipan [" + lama.lamaPenitipan + "] (1-" + MAKS_HARI + ")"), 1, MAKS_HARI, lama.lamaPenitipan);
    tampilPilihanMakanan();
    const makanan: number = await bacaAngka(buatLabel("Pilih makanan [" + lama.pilihanMakanan + "] (1-" + JUMLAH_PILIHAN_MAKANAN + ")"), 1, JUMLAH_PILIHAN_MAKANAN, lama.pilihanMakanan);
    tampilPilihanLayanan();
    const layanan: number = await bacaAngka(buatLabel("Pilih layanan [" + lama.pilihanLayanan + "] (1-" + JUMLAH_PILIHAN_LAYANAN + ")"), 1, JUMLAH_PILIHAN_LAYANAN, lama.pilihanLayanan);
    const sudahDiambil: boolean = await bacaYaTidak(buatLabel("Sudah diambil? (Y/N) [" + (lama.sudahDiambil ? "Y" : "N") + "]"), lama.sudahDiambil);

    // Memeriksa apakah ada kolom yang benar-benar berubah (operator !== digabung ||).
    const adaPerubahan: boolean =
        nama !== lama.namaPemilik ||
        jumlah !== lama.jumlahKucing ||
        lamaHari !== lama.lamaPenitipan ||
        makanan !== lama.pilihanMakanan ||
        layanan !== lama.pilihanLayanan ||
        sudahDiambil !== lama.sudahDiambil;

    if (!adaPerubahan) {
        console.log("\n[Info] Tidak ada perubahan data."); // semua kolom dilewati atau sama dengan nilai lama
        return;
    }

    // Objek baru dibuat dari data lama (spread), lalu kolom yang berubah ditimpa; ID tetap sama.
    const dataBaru: DataPenitipan = {
        ...lama,
        namaPemilik: nama,
        jumlahKucing: jumlah,
        lamaPenitipan: lamaHari,
        pilihanMakanan: makanan,
        pilihanLayanan: layanan,
        sudahDiambil: sudahDiambil
    };
    daftarPenitipan[indeks] = dataBaru; // mengganti data lama pada posisi indeks yang sama
    console.log("\n[OK] Data dengan ID " + dataBaru.id + " berhasil diubah.");
    cetakRincian(dataBaru); // tampilkan hasil setelah diubah
}

// Data awal, input, validasi, dan menu utama

// Data awal disimpan di memori (belum menggunakan database).
const daftarPenitipan: DataPenitipan[] = [
    { id: "PTK-001", namaPemilik: "Budi Santoso", jumlahKucing: 2, lamaPenitipan: 4, pilihanMakanan: 2, pilihanLayanan: 2, sudahDiambil: false },
    { id: "PTK-002", namaPemilik: "Siti Rahma", jumlahKucing: 3, lamaPenitipan: 7, pilihanMakanan: 3, pilihanLayanan: 4, sudahDiambil: false },
    { id: "PTK-003", namaPemilik: "Andi Wijaya", jumlahKucing: 1, lamaPenitipan: 3, pilihanMakanan: 1, pilihanLayanan: 1, sudahDiambil: true },
    { id: "PTK-004", namaPemilik: "Dewi Lestari", jumlahKucing: 6, lamaPenitipan: 15, pilihanMakanan: 2, pilihanLayanan: 3, sudahDiambil: false },
    { id: "PTK-005", namaPemilik: "Rudi Hartono", jumlahKucing: 5, lamaPenitipan: 14, pilihanMakanan: 1, pilihanLayanan: 2, sudahDiambil: true },
    { id: "PTK-006", namaPemilik: "Maya Putri", jumlahKucing: 4, lamaPenitipan: 10, pilihanMakanan: 3, pilihanLayanan: 1, sudahDiambil: false }
];

// Nomor ID terakhir yang digunakan, bertambah setiap ada data baru.
let nomorUrut: number = daftarPenitipan.length;

// Menampilkan pertanyaan, lalu menunggu jawaban pengguna.
function tanya(pertanyaan: string): Promise<string> {
    process.stdout.write(pertanyaan);
    return new Promise<string>((selesai: (baris: string) => void): void => {
        const baris: string | undefined = antrianBaris.shift();
        if (baris !== undefined) {
            selesai(baris);
        } else if (inputSelesai) {
            // Tidak ada input lagi (misalnya Ctrl+D), program langsung keluar.
            console.log("\n[Info] Input ditutup. Program dihentikan.");
            process.exit(0);
        } else {
            penunggu = selesai;
        }
    });
}

// Teks pertanyaan dibuat selebar 34 karakter agar titik dua pada semua prompt sejajar.
function buatLabel(teks: string): string {
    return teks.padEnd(34) + ": ";
}

// Membaca nama pemilik dan mengulang sampai input valid.
// nilaiLama dipakai saat Update: jika diisi, menekan Enter berarti nama tidak diubah.
async function bacaNama(pertanyaan: string, nilaiLama: string | null = null): Promise<string> {
    let hasil: string = "";
    let valid: boolean = false;
    while (!valid) {
        const teks: string = (await tanya(pertanyaan)).trim().replace(/\s+/g, " "); // spasi berlebih dirapikan
        if (teks === "" && nilaiLama !== null) {
            hasil = nilaiLama; // pada Update, Enter berarti nama tidak diubah
            valid = true;
        } else if (teks === "") {
            console.log("  [!] Nama tidak boleh kosong.");
        } else if (teks.length < 2 || teks.length > 30) {
            console.log("  [!] Nama harus terdiri dari 2 sampai 30 karakter.");
        } else if (!/^[A-Za-z][A-Za-z .'-]*$/.test(teks)) {
            console.log("  [!] Nama hanya boleh berisi huruf, spasi, titik, apostrof, atau tanda hubung.");
        } else {
            hasil = teks;
            valid = true;
        }
    }
    return hasil;
}

// Membaca bilangan bulat dalam rentang minimal sampai maksimal dan mengulang sampai input valid.
// nilaiBawaan dipakai saat Update: jika diisi, menekan Enter berarti memakai nilai lama.
async function bacaAngka(pertanyaan: string, minimal: number, maksimal: number, nilaiBawaan: number | null = null): Promise<number> {
    let hasil: number = 0;
    let valid: boolean = false;
    while (!valid) {
        const teks: string = (await tanya(pertanyaan)).trim();
        const angka: number = Number(teks); // bernilai NaN jika teks bukan angka
        if (teks === "" && nilaiBawaan !== null) {
            hasil = nilaiBawaan; // Enter berarti memakai nilai lama
            valid = true;
        } else if (teks === "") {
            console.log("  [!] Input tidak boleh kosong.");
        } else if (Number.isNaN(angka) || !/^-?\d+(\.\d+)?$/.test(teks)) {
            console.log("  [!] \"" + teks + "\" bukan angka yang valid.");
        } else if (angka < 0) {
            console.log("  [!] Nilai tidak boleh negatif.");
        } else if (!Number.isInteger(angka)) {
            console.log("  [!] Nilai harus berupa bilangan bulat.");
        } else if (angka < minimal || angka > maksimal) {
            console.log("  [!] Nilai harus berada di antara " + minimal + " dan " + maksimal + ".");
        } else {
            hasil = angka;
            valid = true;
        }
    }
    return hasil;
}

// Membaca jawaban Y/N dan mengulang sampai jawaban valid.
// nilaiBawaan dipakai saat Update (Enter = nilai lama); jika null, jawaban wajib diisi (konfirmasi Delete).
async function bacaYaTidak(pertanyaan: string, nilaiBawaan: boolean | null = null): Promise<boolean> {
    let jawaban: boolean = false;
    let valid: boolean = false;
    do {
        // do...while: pertanyaan minimal ditanyakan satu kali
        const teks: string = (await tanya(pertanyaan)).trim().toLowerCase(); // huruf kecil agar tidak sensitif huruf besar/kecil
        if (teks === "y" || teks === "ya") {
            jawaban = true;
            valid = true;
        } else if (teks === "n" || teks === "tidak") {
            jawaban = false;
            valid = true;
        } else if (teks === "" && nilaiBawaan !== null) {
            jawaban = nilaiBawaan; // Enter berarti memakai nilai bawaan
            valid = true;
        } else {
            console.log("  [!] Jawab dengan Y (ya) atau N (tidak).");
        }
    } while (!valid); // ulangi selama jawaban belum valid
    return jawaban;
}

// Membaca jawaban Y/N dan mengulang sampai jawaban valid.
// nilaiBawaan dipakai saat Update (Enter = nilai lama); jika null, jawaban wajib diisi (konfirmasi Delete).
async function bacaYaTidak(pertanyaan: string, nilaiBawaan: boolean | null = null): Promise<boolean> {
    let jawaban: boolean = false;
    let valid: boolean = false;
    do {
        // do...while: pertanyaan minimal ditanyakan satu kali
        const teks: string = (await tanya(pertanyaan)).trim().toLowerCase(); // huruf kecil agar tidak sensitif huruf besar/kecil
        if (teks === "y" || teks === "ya") {
            jawaban = true;
            valid = true;
        } else if (teks === "n" || teks === "tidak") {
            jawaban = false;
            valid = true;
        } else if (teks === "" && nilaiBawaan !== null) {
            jawaban = nilaiBawaan; // Enter berarti memakai nilai bawaan
            valid = true;
        } else {
            console.log("  [!] Jawab dengan Y (ya) atau N (tidak).");
        }
    } while (!valid); // ulangi selama jawaban belum valid
    return jawaban;
}

// Membuat ID baru (PTK-007, PTK-008, dan seterusnya). Jika ID sudah dipakai, nomor dinaikkan lagi.
function buatIdBaru(): string {
    let idBaru: string = "";
    let sudahAda: boolean = true;
    while (sudahAda) {
        nomorUrut += 1;
        idBaru = "PTK-" + String(nomorUrut).padStart(3, "0");
        const idUji: string = idBaru;
        sudahAda = daftarPenitipan.some((data: DataPenitipan): boolean => data.id === idUji);
    }
    return idBaru;
}

// Fitur Create: membaca input, memvalidasi, menambahkan ke array, lalu menampilkan rincian.
async function tambahData(): Promise<void> {
    console.log("\n=== TAMBAH DATA PENITIPAN (CREATE) ===");
    const nama: string = await bacaNama(buatLabel("Nama pemilik"));
    const jumlah: number = await bacaAngka(buatLabel("Jumlah kucing (1-" + MAKS_KUCING + ")"), 1, MAKS_KUCING);
    const lama: number = await bacaAngka(buatLabel("Lama penitipan (hari, 1-" + MAKS_HARI + ")"), 1, MAKS_HARI);
    tampilPilihanMakanan();
    const makanan: number = await bacaAngka(buatLabel("Pilih makanan (1-" + JUMLAH_PILIHAN_MAKANAN + ")"), 1, JUMLAH_PILIHAN_MAKANAN);
    tampilPilihanLayanan();
    const layanan: number = await bacaAngka(buatLabel("Pilih layanan (1-" + JUMLAH_PILIHAN_LAYANAN + ")"), 1, JUMLAH_PILIHAN_LAYANAN);

    // Kucing yang baru dititipkan otomatis berstatus belum diambil.
    const dataBaru: DataPenitipan = {
        id: buatIdBaru(),
        namaPemilik: nama,
        jumlahKucing: jumlah,
        lamaPenitipan: lama,
        pilihanMakanan: makanan,
        pilihanLayanan: layanan,
        sudahDiambil: false
    };
    daftarPenitipan.push(dataBaru);
    console.log("\n[OK] Data berhasil ditambahkan dengan ID " + dataBaru.id + ".");
    cetakRincian(dataBaru);
}

// Membaca teks dan mengulang pertanyaan sampai pengguna mengisi sesuatu.
async function bacaTeksWajib(pertanyaan: string): Promise<string> {
    let hasil: string = "";
    let valid: boolean = false;
    while (!valid) {
        hasil = (await tanya(pertanyaan)).trim();
        if (hasil === "") {
            console.log("  [!] Input tidak boleh kosong. Silakan ulangi.");
        } else {
            valid = true;
        }
    }
    return hasil;
}

// Menyeragamkan ID yang diketik pengguna: "ptk-1", "1", dan "001" menjadi "PTK-001".
function normalisasiId(teks: string): string {
    const bersih: string = teks.trim().toUpperCase();
    const cocok: RegExpMatchArray | null = bersih.match(/^(?:PTK-?)?(\d+)$/);
    if (cocok !== null && cocok[1] !== undefined) {
        return "PTK-" + cocok[1].padStart(3, "0");
    }
    return bersih; // pola tidak dikenali, dikembalikan apa adanya
}

// Meminta pengguna mengetik ID, lalu mengembalikannya dalam format baku.
async function mintaIdPengguna(pertanyaan: string): Promise<string> {
    const teks: string = await bacaTeksWajib(pertanyaan);
    return normalisasiId(teks);
}

// Memeriksa apakah array masih kosong dan mencetak pesan khusus jika kosong.
function dataKosong(): boolean {
    if (daftarPenitipan.length === 0) {
        console.log("  [!] Data masih kosong. Silakan tambah data melalui menu 1.");
        return true;
    }
    return false;
}

function tampilBanner(): void {
    console.log("=".repeat(60));
    console.log("   SISTEM MANAJEMEN PENITIPAN KUCING");
    console.log("   UAS Pemrograman Dasar - Aplikasi Console TypeScript");
    console.log("=".repeat(60));
    console.log("Data awal dimuat: " + daftarPenitipan.length + " data penitipan.");
}

function tampilMenu(): void {
    console.log("\n------------------- MENU UTAMA -------------------");
    MENU_UTAMA.forEach((teks: string): void => {
        console.log("  " + teks);
    });
    console.log("--------------------------------------------------");
}

// Pengganti sementara untuk fitur yang dikerjakan pada progress berikutnya.
function fiturBelumTersedia(namaFitur: string, progressKe: number): void {
    console.log("\n[Info] Fitur " + namaFitur + " akan tersedia pada Progress " + progressKe + ".");
}

// Menu ditampilkan berulang sampai pengguna memilih 0.
async function jalankanMenu(): Promise<void> {
    let berjalan: boolean = true;
    while (berjalan) {
        tampilMenu();
        const batasMenu: number = MENU_UTAMA.length - 1; // dikurangi 1 karena "0. Keluar" ikut terhitung
        const pilihan: string = (await tanya("Pilih menu (0-" + batasMenu + "): ")).trim();
        switch (pilihan) {
            case "1":
                await tambahData();
                break;
            case "2":
                tampilSemuaData();
                break;
            case "3":
                await tampilDetailData();
                break;
            case "4":
                await ubahData();
                break;
            case "5":
                await hapusData();
                break;
            case "6": // jika pilihan sama dengan "6"
                await cariData();      // fitur Search
                break;
            case "0":
                berjalan = false;
                console.log("\nTerima kasih telah menggunakan Sistem Manajemen Penitipan Kucing.");
                rl.close();
                break;
            default:
                // Pilihan selain 0-6 tidak menghentikan program, menu ditampilkan kembali.
                console.log("  [!] Pilihan menu tidak valid. Masukkan angka 0 sampai 6.");
                break;
        }
    }
}

tampilBanner();
jalankanMenu();