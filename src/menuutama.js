"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.daftarPenitipan = exports.HARGA_PER_HARI = void 0;
exports.tanya = tanya;
exports.tampilBanner = tampilBanner;
exports.jalankanMenu = jalankanMenu;
var readline = require("readline");
var tampilan_1 = require("./tampilan");
var perhitungan_1 = require("./perhitungan");
var rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
});
// input dibaca per baris lewat event, jadi perlu antrean supaya baris yang
// datang sebelum ada pertanyaan (misal saat input di-paste) tidak hilang
var antrianBaris = [];
var penunggu = null;
var inputSelesai = false;
rl.on('line', function (baris) {
    if (penunggu !== null) {
        var kirim = penunggu;
        penunggu = null;
        kirim(baris);
    }
    else {
        antrianBaris.push(baris);
    }
});
rl.on('close', function () {
    inputSelesai = true;
    if (penunggu !== null) {
        console.log("\n[Info] Input ditutup. Program dihentikan.");
        process.exit(0);
    }
});
exports.HARGA_PER_HARI = 30000; // per kucing per hari
var MAKS_KUCING = 50;
var MAKS_HARI = 365;
var MENU_UTAMA = [
    "1. Tambah Data Penitipan        (Create)",
    "2. Lihat Semua Data             (Read)",
    "3. Lihat Detail Berdasarkan ID  (Read)",
    "4. Ubah Data                    (Update)",
    "5. Hapus Data                   (Delete)",
    "6. Cari Data                    (Search)",
    "0. Keluar"
];
// data awal, disimpan di memori (belum pakai database)
exports.daftarPenitipan = [
    { id: "PTK-001", namaPemilik: "Budi Santoso", jumlahKucing: 2, lamaPenitipan: 4, pilihanMakanan: 2, pilihanLayanan: 2, sudahDiambil: false },
    { id: "PTK-002", namaPemilik: "Siti Rahma", jumlahKucing: 3, lamaPenitipan: 7, pilihanMakanan: 3, pilihanLayanan: 4, sudahDiambil: false },
    { id: "PTK-003", namaPemilik: "Andi Wijaya", jumlahKucing: 1, lamaPenitipan: 3, pilihanMakanan: 1, pilihanLayanan: 1, sudahDiambil: true },
    { id: "PTK-004", namaPemilik: "Dewi Lestari", jumlahKucing: 6, lamaPenitipan: 15, pilihanMakanan: 2, pilihanLayanan: 3, sudahDiambil: false },
    { id: "PTK-005", namaPemilik: "Rudi Hartono", jumlahKucing: 5, lamaPenitipan: 14, pilihanMakanan: 1, pilihanLayanan: 2, sudahDiambil: true },
    { id: "PTK-006", namaPemilik: "Maya Putri", jumlahKucing: 4, lamaPenitipan: 10, pilihanMakanan: 3, pilihanLayanan: 1, sudahDiambil: false }
];
// nomor ID terakhir yang dipakai, naik setiap ada data baru
var nomorUrut = exports.daftarPenitipan.length;
// tampilkan pertanyaan, lalu tunggu jawaban pengguna
function tanya(pertanyaan) {
    process.stdout.write(pertanyaan);
    return new Promise(function (selesai) {
        var baris = antrianBaris.shift();
        if (baris !== undefined) {
            selesai(baris);
        }
        else if (inputSelesai) {
            // tidak akan ada jawaban lagi (misal Ctrl+D), langsung keluar
            console.log("\n[Info] Input ditutup. Program dihentikan.");
            process.exit(0);
        }
        else {
            penunggu = selesai;
        }
    });
}
// teks pertanyaan dibuat selebar 34 karakter supaya titik dua di semua prompt lurus
function buatLabel(teks) {
    return teks.padEnd(34) + ": ";
}
// baca nama pemilik, ulangi terus sampai valid
function bacaNama(pertanyaan) {
    return __awaiter(this, void 0, void 0, function () {
        var hasil, valid, teks;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    hasil = "";
                    valid = false;
                    _a.label = 1;
                case 1:
                    if (!!valid) return [3 /*break*/, 3];
                    return [4 /*yield*/, tanya(pertanyaan)];
                case 2:
                    teks = (_a.sent()).trim().replace(/\s+/g, " ");
                    if (teks === "") {
                        console.log("  [!] Nama tidak boleh kosong.");
                    }
                    else if (teks.length < 2 || teks.length > 30) {
                        console.log("  [!] Nama harus terdiri dari 2 sampai 30 karakter.");
                    }
                    else if (!/^[A-Za-z][A-Za-z .'-]*$/.test(teks)) {
                        console.log("  [!] Nama hanya boleh berisi huruf, spasi, titik, apostrof, atau tanda hubung.");
                    }
                    else {
                        hasil = teks;
                        valid = true;
                    }
                    return [3 /*break*/, 1];
                case 3: return [2 /*return*/, hasil];
            }
        });
    });
}
// baca bilangan bulat dalam rentang minimal..maksimal, ulangi terus sampai valid
function bacaAngka(pertanyaan, minimal, maksimal) {
    return __awaiter(this, void 0, void 0, function () {
        var hasil, valid, teks, angka;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    hasil = 0;
                    valid = false;
                    _a.label = 1;
                case 1:
                    if (!!valid) return [3 /*break*/, 3];
                    return [4 /*yield*/, tanya(pertanyaan)];
                case 2:
                    teks = (_a.sent()).trim();
                    angka = Number(teks);
                    if (teks === "") {
                        console.log("  [!] Input tidak boleh kosong.");
                    }
                    else if (Number.isNaN(angka) || !/^-?\d+(\.\d+)?$/.test(teks)) {
                        console.log("  [!] \"" + teks + "\" bukan angka yang valid.");
                    }
                    else if (angka < 0) {
                        console.log("  [!] Nilai tidak boleh negatif.");
                    }
                    else if (!Number.isInteger(angka)) {
                        console.log("  [!] Nilai harus berupa bilangan bulat.");
                    }
                    else if (angka < minimal || angka > maksimal) {
                        console.log("  [!] Nilai harus berada di antara " + minimal + " dan " + maksimal + ".");
                    }
                    else {
                        hasil = angka;
                        valid = true;
                    }
                    return [3 /*break*/, 1];
                case 3: return [2 /*return*/, hasil];
            }
        });
    });
}
// buat ID baru (PTK-007, PTK-008, ...); diulang kalau ternyata sudah dipakai data lain
function buatIdBaru() {
    var idBaru = "";
    var sudahAda = true;
    var _loop_1 = function () {
        nomorUrut += 1;
        idBaru = "PTK-" + String(nomorUrut).padStart(3, "0");
        var idUji = idBaru;
        sudahAda = exports.daftarPenitipan.some(function (data) { return data.id === idUji; });
    };
    while (sudahAda) {
        _loop_1();
    }
    return idBaru;
}
// fitur Create: input -> validasi -> push ke array -> tampilkan rincian
function tambahData() {
    return __awaiter(this, void 0, void 0, function () {
        var nama, jumlah, lama, makanan, layanan, dataBaru;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("\n=== TAMBAH DATA PENITIPAN (CREATE) ===");
                    return [4 /*yield*/, bacaNama(buatLabel("Nama pemilik"))];
                case 1:
                    nama = _a.sent();
                    return [4 /*yield*/, bacaAngka(buatLabel("Jumlah kucing (1-" + MAKS_KUCING + ")"), 1, MAKS_KUCING)];
                case 2:
                    jumlah = _a.sent();
                    return [4 /*yield*/, bacaAngka(buatLabel("Lama penitipan (hari, 1-" + MAKS_HARI + ")"), 1, MAKS_HARI)];
                case 3:
                    lama = _a.sent();
                    (0, tampilan_1.tampilPilihanMakanan)();
                    return [4 /*yield*/, bacaAngka(buatLabel("Pilih makanan (1-" + perhitungan_1.JUMLAH_PILIHAN_MAKANAN + ")"), 1, perhitungan_1.JUMLAH_PILIHAN_MAKANAN)];
                case 4:
                    makanan = _a.sent();
                    (0, tampilan_1.tampilPilihanLayanan)();
                    return [4 /*yield*/, bacaAngka(buatLabel("Pilih layanan (1-" + perhitungan_1.JUMLAH_PILIHAN_LAYANAN + ")"), 1, perhitungan_1.JUMLAH_PILIHAN_LAYANAN)];
                case 5:
                    layanan = _a.sent();
                    dataBaru = {
                        id: buatIdBaru(),
                        namaPemilik: nama,
                        jumlahKucing: jumlah,
                        lamaPenitipan: lama,
                        pilihanMakanan: makanan,
                        pilihanLayanan: layanan,
                        sudahDiambil: false
                    };
                    exports.daftarPenitipan.push(dataBaru);
                    console.log("\n[OK] Data berhasil ditambahkan dengan ID " + dataBaru.id + ".");
                    (0, tampilan_1.cetakRincian)(dataBaru);
                    return [2 /*return*/];
            }
        });
    });
}
function tampilBanner() {
    console.log("=".repeat(60));
    console.log("   SISTEM MANAJEMEN PENITIPAN KUCING");
    console.log("   UAS Pemrograman Dasar - Aplikasi Console TypeScript");
    console.log("=".repeat(60));
    console.log("Data awal dimuat: " + exports.daftarPenitipan.length + " data penitipan.");
}
function tampilMenu() {
    console.log("\n------------------- MENU UTAMA -------------------");
    MENU_UTAMA.forEach(function (teks) {
        console.log("  " + teks);
    });
    console.log("--------------------------------------------------");
}
// placeholder untuk fitur yang dikerjakan di progress berikutnya
function fiturBelumTersedia(namaFitur, progressKe) {
    console.log("\n[Info] Fitur " + namaFitur + " akan tersedia pada Progress " + progressKe + ".");
}
// menu berulang terus sampai pengguna memilih 0
function jalankanMenu() {
    return __awaiter(this, void 0, void 0, function () {
        var berjalan, _loop_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    berjalan = true;
                    _loop_2 = function () {
                        var batasMenu, pilihan, _b, cariId_1, ditemukan;
                        return __generator(this, function (_c) {
                            switch (_c.label) {
                                case 0:
                                    tampilMenu();
                                    batasMenu = MENU_UTAMA.length - 1;
                                    return [4 /*yield*/, tanya("Pilih menu (0-" + batasMenu + "): ")];
                                case 1:
                                    pilihan = (_c.sent()).trim();
                                    _b = pilihan;
                                    switch (_b) {
                                        case "1": return [3 /*break*/, 2];
                                        case "2": return [3 /*break*/, 4];
                                        case "3": return [3 /*break*/, 5];
                                        case "4": return [3 /*break*/, 7];
                                        case "5": return [3 /*break*/, 8];
                                        case "6": return [3 /*break*/, 9];
                                        case "0": return [3 /*break*/, 10];
                                    }
                                    return [3 /*break*/, 11];
                                case 2: return [4 /*yield*/, tambahData()];
                                case 3:
                                    _c.sent();
                                    return [3 /*break*/, 12];
                                case 4:
                                    exports.daftarPenitipan.forEach(function (data) {
                                        (0, tampilan_1.cetakRincian)(data);
                                    });
                                    return [3 /*break*/, 12];
                                case 5: return [4 /*yield*/, tanya("Masukkan ID Penitipan (contoh PTK-001): ")];
                                case 6:
                                    cariId_1 = (_c.sent()).trim().toUpperCase();
                                    ditemukan = exports.daftarPenitipan.find(function (d) { return d.id === cariId_1; });
                                    if (ditemukan) {
                                        (0, tampilan_1.cetakRincian)(ditemukan);
                                    }
                                    else {
                                        console.log("  [!] Data dengan ID " + cariId_1 + " tidak ditemukan.");
                                    }
                                    return [3 /*break*/, 12];
                                case 7:
                                    fiturBelumTersedia("Ubah Data (Update)", 5);
                                    return [3 /*break*/, 12];
                                case 8:
                                    fiturBelumTersedia("Hapus Data (Delete)", 5);
                                    return [3 /*break*/, 12];
                                case 9:
                                    fiturBelumTersedia("Cari Data (Search)", 6);
                                    return [3 /*break*/, 12];
                                case 10:
                                    berjalan = false;
                                    console.log("\nTerima kasih telah menggunakan Sistem Manajemen Penitipan Kucing.");
                                    return [3 /*break*/, 12];
                                case 11:
                                    // selain 0-6, tidak berhenti, menu muncul lagi
                                    console.log("  [!] Pilihan menu tidak valid. Masukkan angka 0 sampai 6.");
                                    return [3 /*break*/, 12];
                                case 12: return [2 /*return*/];
                            }
                        });
                    };
                    _a.label = 1;
                case 1:
                    if (!berjalan) return [3 /*break*/, 3];
                    return [5 /*yield**/, _loop_2()];
                case 2:
                    _a.sent();
                    return [3 /*break*/, 1];
                case 3: return [2 /*return*/];
            }
        });
    });
}
