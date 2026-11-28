// ===== Tombol sapa =====
const tombolSapa = document.getElementById("tombol-sapa");
const pesan = document.getElementById("pesan");

tombolSapa.addEventListener("click", function () {
    pesan.textContent = "Terima kasih sudah mengunjungi website saya!";

    // Hapus lalu pasang lagi class animasi, supaya bisa diputar berulang
    pesan.classList.remove("muncul");
    void pesan.offsetWidth; // trik memaksa browser "lupa" animasi sebelumnya
    pesan.classList.add("muncul");
});

// ===== Ganti tema (diingat browser lewat localStorage) =====
const tombolTema = document.getElementById("tombol-tema");

function pasangTema(malam) {
    document.body.classList.toggle("gelap", malam);
    tombolTema.setAttribute("aria-pressed", malam);
    try {
        localStorage.setItem("tema", malam ? "malam" : "siang");
    } catch (e) {
        // Mode privat / penyimpanan diblokir: abaikan, tema tetap jalan
    }
}

tombolTema.addEventListener("click", function () {
    const jadiMalam = !document.body.classList.contains("gelap");
    pasangTema(jadiMalam);

    if (kurangiGerak) {
        gambarSekali();
    }
});

// Saat halaman dibuka: lanjutkan tema pilihan terakhir
let temaTersimpan = null;
try {
    temaTersimpan = localStorage.getItem("tema");
} catch (e) {
    // localStorage tidak tersedia, pakai default siang
}
if (temaTersimpan === "malam") {
    document.body.classList.add("gelap");
    tombolTema.setAttribute("aria-pressed", "true");
}

// ===== Validasi form kontak =====
const formKontak = document.getElementById("form-kontak");
const statusForm = document.getElementById("status-form");

formKontak.addEventListener("submit", function (event) {
    event.preventDefault(); // cegah halaman reload saat tombol kirim diklik

    const kolomNama = document.getElementById("input-nama");
    const kolomEmail = document.getElementById("input-email");
    const kolomPesan = document.getElementById("input-pesan");

    const nama = kolomNama.value.trim();
    const email = kolomEmail.value.trim();
    const isiPesan = kolomPesan.value.trim();

    // Bersihkan tanda merah dari percobaan sebelumnya
    [kolomNama, kolomEmail, kolomPesan].forEach(function (kolom) {
        kolom.classList.remove("bermasalah");
    });

    // Tandai kolom yang kosong: garis merah + getar
    let adaYangKosong = false;

    [kolomNama, kolomEmail, kolomPesan].forEach(function (kolom) {
        if (kolom.value.trim() === "") {
            kolom.classList.add("bermasalah");
            adaYangKosong = true;
        }
    });

    if (adaYangKosong) {
        statusForm.textContent = "Semua kolom wajib diisi ya!";
        statusForm.className = "salah";
        return;
    }

    statusForm.textContent = "Terima kasih, " + nama + "! Pesan kamu sudah terkirim.";
    statusForm.className = "sukses";
    formKontak.reset();
});

// ===== Kartu muncul saat scroll =====
const kartuSemua = document.querySelectorAll(".reveal");

const pengamat = new IntersectionObserver(function (daftar) {
    daftar.forEach(function (item) {
        if (item.isIntersecting) {
            item.target.classList.add("tampil");
            pengamat.unobserve(item.target); // cukup sekali, tidak perlu diulang
        }
    });
}, { threshold: 0.15 });

kartuSemua.forEach(function (kartu) {
    pengamat.observe(kartu);
});

// ===== Parallax: lapisan pohon bergeser beda kecepatan =====
const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const lapisan = [
    { elemen: document.querySelector(".layer-jauh"), kecepatan: 0.10 },
    { elemen: document.querySelector(".layer-tengah"), kecepatan: 0.22 },
    { elemen: document.querySelector(".layer-dekat"), kecepatan: 0.38 }
];

let geserX = 0; // -1 sampai 1, dari gerakan mouse
let geserY = 0; // dari scroll

function perbaruiLapisan() {
    lapisan.forEach(function (l) {
        const geserKiri = geserX * l.kecepatan * 30;
        const geserAtas = geserY * l.kecepatan;
        l.elemen.style.transform = "translate(" + geserKiri + "px, " + geserAtas + "px)";
    });
}

if (!kurangiGerak) {
    window.addEventListener("scroll", function () {
        geserY = window.scrollY;
        perbaruiLapisan();
    });

    document.querySelector(".hutan").addEventListener("mousemove", function (event) {
        const setengah = window.innerWidth / 2;
        geserX = (event.clientX - setengah) / setengah;
        perbaruiLapisan();
    });
}

// ===== Makhluk hutan di canvas =====
// Siang : kupu-kupu terbang + daun berguguran
// Malam : kunang-kunang melayang naik

const kanvas = document.getElementById("kunang");
const ctx = kanvas.getContext("2d");

let kunangKunang = [];
let kupuKupu = [];
let daunJatuh = [];
let burung = [];

function siapkanKanvas() {
    const skala = window.devicePixelRatio || 1;
    kanvas.width = kanvas.clientWidth * skala;
    kanvas.height = kanvas.clientHeight * skala;
    ctx.setTransform(skala, 0, 0, skala, 0, 0);
    buatMakhluk();
}

function buatMakhluk() {
    const lebar = kanvas.clientWidth;
    const tinggi = kanvas.clientHeight;

    // Kunang-kunang untuk malam
    kunangKunang = [];
    for (let i = 0; i < 26; i++) {
        kunangKunang.push({
            x: Math.random() * lebar,
            y: Math.random() * tinggi,
            radius: 1 + Math.random() * 1.6,
            kecepatanY: -(0.15 + Math.random() * 0.25),
            fase: Math.random() * Math.PI * 2,
            denyut: 0.5 + Math.random() * 0.8
        });
    }

    // Kupu-kupu untuk siang
    const warnaKupu = ["#ffb703", "#fff3c4", "#f28c28", "#9ed6a8"];
    kupuKupu = [];
    for (let i = 0; i < 6; i++) {
        kupuKupu.push({
            x: Math.random() * lebar,
            y: tinggi * 0.25 + Math.random() * tinggi * 0.45,
            ukuran: 3.5 + Math.random() * 3,
            warna: warnaKupu[i % warnaKupu.length],
            arah: Math.random() < 0.5 ? -1 : 1,
            kecepatanX: 0.25 + Math.random() * 0.35,
            fase: Math.random() * Math.PI * 2,
            denyut: 0.6 + Math.random() * 0.8
        });
    }

    // Daun berguguran, selalu ada
    const warnaDaun = ["#8fb872", "#d9b44a", "#a8c686"];
    daunJatuh = [];
    for (let i = 0; i < 8; i++) {
        daunJatuh.push({
            x: Math.random() * lebar,
            y: Math.random() * tinggi,
            radius: 4 + Math.random() * 3,
            sudut: Math.random() * Math.PI * 2,
            putaran: (0.006 + Math.random() * 0.012) * (Math.random() < 0.5 ? -1 : 1),
            kecepatanY: 0.25 + Math.random() * 0.35,
            warna: warnaDaun[i % warnaDaun.length],
            fase: Math.random() * Math.PI * 2
        });
    }

    // Burung yang melintas sesekali di langit siang
    burung = [];
    for (let i = 0; i < 3; i++) {
        burung.push({
            x: -60 - Math.random() * lebar,          // mulai dari luar layar kiri
            y: tinggi * 0.12 + Math.random() * tinggi * 0.2,
            ukuran: 5 + Math.random() * 4,
            kecepatanX: 0.7 + Math.random() * 0.6,
            fase: Math.random() * Math.PI * 2,
            denyut: 4 + Math.random() * 2
        });
    }
}

function gambarKunangKunang(detik) {
    kunangKunang.forEach(function (k) {
        k.y += k.kecepatanY;

        // Kalau keluar dari atas, muncul lagi dari bawah
        if (k.y < -10) {
            k.y = kanvas.clientHeight + 10;
            k.x = Math.random() * kanvas.clientWidth;
        }

        const x = k.x + Math.sin(detik * k.denyut + k.fase) * 10; // melayang kiri-kanan
        const alfa = 0.45 + Math.sin(detik * 2 + k.fase) * 0.3;   // berkedip pelan

        ctx.beginPath();
        ctx.fillStyle = "rgba(255, 205, 82, " + Math.max(0, alfa) + ")";
        ctx.shadowColor = "rgba(255, 196, 60, 0.9)";
        ctx.shadowBlur = 10;
        ctx.arc(x, k.y, k.radius, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.shadowBlur = 0;
}

function gambarKupuKupu(detik) {
    const lebar = kanvas.clientWidth;

    kupuKupu.forEach(function (k) {
        k.x += k.arah * k.kecepatanX;

        // Kalau keluar layar, putar balik
        if (k.x < -30) k.x = lebar + 30;
        if (k.x > lebar + 30) k.x = -30;

        const y = k.y + Math.sin(detik * k.denyut + k.fase) * 10;
        const buka = Math.abs(Math.sin(detik * 9 + k.fase)); // sayap mengepak
        const lebarSayap = 1.2 + buka * k.ukuran;

        ctx.save();
        ctx.translate(k.x, y);

        ctx.fillStyle = k.warna;
        ctx.beginPath();
        ctx.ellipse(-lebarSayap * 0.7, -k.ukuran * 0.2, lebarSayap * 0.8, k.ukuran * 0.65, -0.35, 0, Math.PI * 2);
        ctx.ellipse(lebarSayap * 0.7, -k.ukuran * 0.2, lebarSayap * 0.8, k.ukuran * 0.65, 0.35, 0, Math.PI * 2);
        ctx.fill();

        // Badan kupu-kupu
        ctx.fillStyle = "#3a2c10";
        ctx.fillRect(-0.8, -k.ukuran * 0.8, 1.6, k.ukuran * 1.6);

        ctx.restore();
    });
}

function gambarBurung(detik) {
    const lebar = kanvas.clientWidth;

    burung.forEach(function (b) {
        b.x += b.kecepatanX;

        // Kalau keluar layar kanan, tunggu beberapa lama lalu ulang dari kiri
        if (b.x > lebar + 60) {
            b.x = -60 - Math.random() * 300;
            b.y = kanvas.clientHeight * 0.12 + Math.random() * kanvas.clientHeight * 0.2;
        }

        const y = b.y + Math.sin(detik * 1.2 + b.fase) * 6;
        const lebarSayap = b.ukuran * (0.35 + Math.abs(Math.sin(detik * b.denyut + b.fase)) * 0.65);

        ctx.strokeStyle = "rgba(23, 48, 31, 0.65)";
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";

        // Bentuk "v" sederhana: dua garis yang mengepak
        ctx.beginPath();
        ctx.moveTo(b.x - lebarSayap, y);
        ctx.quadraticCurveTo(b.x - lebarSayap * 0.4, y - lebarSayap * 0.55, b.x, y);
        ctx.quadraticCurveTo(b.x + lebarSayap * 0.4, y - lebarSayap * 0.55, b.x + lebarSayap, y);
        ctx.stroke();
    });
}

function gambarDaunJatuh(detik, malam) {
    const tinggi = kanvas.clientHeight;

    daunJatuh.forEach(function (d) {
        d.y += d.kecepatanY;
        d.sudut += d.putaran;

        if (d.y > tinggi + 12) {
            d.y = -12;
            d.x = Math.random() * kanvas.clientWidth;
        }

        const x = d.x + Math.sin(detik * 0.9 + d.fase) * 18; // bergoyang seperti diterpa angin

        ctx.save();
        ctx.translate(x, d.y);
        ctx.rotate(d.sudut);
        ctx.globalAlpha = malam ? 0.35 : 0.85;

        ctx.fillStyle = d.warna;
        ctx.beginPath();
        ctx.moveTo(0, -d.radius);
        ctx.quadraticCurveTo(d.radius * 1.1, 0, 0, d.radius);
        ctx.quadraticCurveTo(-d.radius * 1.1, 0, 0, -d.radius);
        ctx.fill();

        // Tulang daun
        ctx.strokeStyle = "rgba(23, 48, 31, 0.3)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, -d.radius);
        ctx.lineTo(0, d.radius);
        ctx.stroke();

        ctx.restore();
    });
    ctx.globalAlpha = 1;
}

function gambarPanggung(waktu) {
    if (kurangiGerak) return;
    requestAnimationFrame(gambarPanggung);

    const lebar = kanvas.clientWidth;
    const tinggi = kanvas.clientHeight;
    const detik = waktu / 1000;
    const malam = document.body.classList.contains("gelap");

    ctx.clearRect(0, 0, lebar, tinggi);

    if (malam) {
        gambarKunangKunang(detik);
    } else {
        gambarBurung(detik);
        gambarKupuKupu(detik);
    }

    gambarDaunJatuh(detik, malam);
}

// Gambar diam untuk pengguna yang memilih tanpa animasi
function gambarSekali() {
    const lebar = kanvas.clientWidth;
    const tinggi = kanvas.clientHeight;
    const malam = document.body.classList.contains("gelap");

    ctx.clearRect(0, 0, lebar, tinggi);

    if (malam) {
        gambarKunangKunang(0);
    } else {
        gambarBurung(0);
        gambarKupuKupu(0);
    }

    gambarDaunJatuh(0, malam);
}

siapkanKanvas();

if (kurangiGerak) {
    gambarSekali();
} else {
    requestAnimationFrame(gambarPanggung);
}

window.addEventListener("resize", function () {
    siapkanKanvas();
    if (kurangiGerak) gambarSekali();
});