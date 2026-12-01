"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatRupiah = void 0;
exports.formatLama = formatLama;
exports.teksStatus = teksStatus;
exports.cetakBaris = cetakBaris;
exports.cetakRincian = cetakRincian;
exports.tampilPilihanMakanan = tampilPilihanMakanan;
exports.tampilPilihanLayanan = tampilPilihanLayanan;
var menuutama_1 = require("./menuutama");
var perhitungan_1 = require("./perhitungan");
// 2.1  FUNGSI FORMAT DAN TAMPILAN
// formatRupiah (arrow function): mengubah angka menjadi teks rupiah dengan titik pemisah ribuan
var formatRupiah = function (angka) {
    var teks = Math.round(angka).toString(); // bulatkan lalu ubah menjadi teks
    return "Rp" + teks.replace(/\B(?=(\d{3})+(?!\d))/g, "."); // sisipkan titik setiap tiga digit, contoh: Rp1.500.000
};
exports.formatRupiah = formatRupiah;
// formatLama: mengubah jumlah hari menjadi format "x minggu y hari" (memakai operator / dan %)
function formatLama(hari) {
    if (hari < 1 || !Number.isInteger(hari)) {
        return "0 hari"; // pengaman: lama harus bilangan bulat minimal 1 hari (operator < dan || dan !)
    }
    var minggu = Math.floor(hari / 7); // jumlah minggu penuh (operator pembagian)
    var sisaHari = hari % 7; // sisa hari setelah dibagi 7 (operator modulus)
    if (minggu > 0 && sisaHari > 0) {
        return minggu + " minggu " + sisaHari + " hari"; // ada minggu dan sisa hari
    }
    else if (sisaHari === 0) {
        return minggu + " minggu"; // hanya minggu penuh (operator ===)
    }
    else {
        return sisaHari + " hari"; // kurang dari satu minggu
    }
}
// teksStatus: mengubah nilai boolean sudahDiambil menjadi teks yang mudah dibaca
function teksStatus(data) {
    if (!data.sudahDiambil) {
        return "Dititipkan"; // kucing masih berada di tempat penitipan (operator !)
    }
    return "Sudah diambil"; // kucing sudah dijemput pemilik
}
// cetakBaris: mencetak satu baris "label : nilai" dengan label rata kiri (fungsi void)
function cetakBaris(label, nilai) {
    console.log("  " + label.padEnd(22) + ": " + nilai);
}
// cetakRincian: mencetak detail lengkap satu data beserta rincian biayanya (fungsi void)
function cetakRincian(data) {
    var rincian = (0, perhitungan_1.hitungRincian)(data); // hitung seluruh biaya dari data ini
    var teksLama = data.lamaPenitipan + " hari"; // teks dasar lama penitipan
    if (data.lamaPenitipan >= 7) {
        teksLama += " (" + formatLama(data.lamaPenitipan) + ")"; // tambahkan keterangan minggu jika sudah 7 hari atau lebih
    }
    console.log("  " + "-".repeat(58));
    cetakBaris("ID", data.id);
    cetakBaris("Nama Pemilik", data.namaPemilik);
    cetakBaris("Jumlah Kucing", data.jumlahKucing + " ekor");
    cetakBaris("Lama Penitipan", teksLama);
    cetakBaris("Makanan", (0, perhitungan_1.ambilNamaMakanan)(data.pilihanMakanan));
    cetakBaris("Layanan", (0, perhitungan_1.ambilNamaLayanan)(data.pilihanLayanan));
    cetakBaris("Status", teksStatus(data));
    console.log("  " + "-".repeat(58));
    cetakBaris("Biaya Penitipan", (0, exports.formatRupiah)(rincian.biayaPenitipan) + "  (" + (0, exports.formatRupiah)(menuutama_1.HARGA_PER_HARI) + " x " + data.jumlahKucing + " x " + data.lamaPenitipan + ")");
    cetakBaris("Biaya Makanan", (0, exports.formatRupiah)(rincian.biayaMakanan) + "  (" + (0, exports.formatRupiah)((0, perhitungan_1.ambilHargaMakanan)(data.pilihanMakanan)) + " x " + data.jumlahKucing + " x " + data.lamaPenitipan + ")");
    cetakBaris("Biaya Layanan", (0, exports.formatRupiah)(rincian.biayaLayanan) + "  (" + (0, exports.formatRupiah)((0, perhitungan_1.ambilHargaLayanan)(data.pilihanLayanan)) + " x " + data.jumlahKucing + ")");
    cetakBaris("Total Sebelum Diskon", (0, exports.formatRupiah)(rincian.totalSebelumDiskon));
    cetakBaris("Diskon (" + rincian.persenDiskon + "%)", (0, exports.formatRupiah)(rincian.diskon));
    cetakBaris("TOTAL BAYAR", (0, exports.formatRupiah)(rincian.totalBayar));
    console.log("  " + "-".repeat(58));
}
// daftar pilihan makanan beserta harganya, ditampilkan sebelum pengguna memilih
function tampilPilihanMakanan() {
    console.log("Pilihan Makanan (harga per kucing per hari):");
    for (var nomor = 1; nomor <= perhitungan_1.JUMLAH_PILIHAN_MAKANAN; nomor++) {
        console.log("  " + nomor + ". " + (0, perhitungan_1.ambilNamaMakanan)(nomor) + " (" + (0, exports.formatRupiah)((0, perhitungan_1.ambilHargaMakanan)(nomor)) + ")");
    }
}
// daftar pilihan layanan beserta harganya
function tampilPilihanLayanan() {
    console.log("Pilihan Layanan (harga per kucing):");
    for (var nomor = 1; nomor <= perhitungan_1.JUMLAH_PILIHAN_LAYANAN; nomor++) {
        console.log("  " + nomor + ". " + (0, perhitungan_1.ambilNamaLayanan)(nomor) + " (" + (0, exports.formatRupiah)((0, perhitungan_1.ambilHargaLayanan)(nomor)) + ")");
    }
}
