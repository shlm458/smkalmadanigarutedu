
"use strict";

// ==========================================
// DATABASE SMK AL-MADANI GARUT
// ==========================================

const DB_KEYS = {
    USERS: "DB_USERS",
    ABSENSI: "DB_ABSENSI",
    KUIS: "DB_KUIS",
    NILAI: "DB_NILAI",
    SESSION: "LOGGED_IN_USER"
};

const VALID_ROLES = ["murid", "guru", "tu"];

const APP_PAGES = {
    home: "index.html",
    login: "login.html",
    absen: "absen.html",
    murid: "dasboard-murid.html",
    guru: "dasboard-guru.html",
    tu: "dasboard-tu.html"
};

// ==========================================
// DATABASE
// ==========================================

function getDatabase(key, defaultValue = []) {
    try {
        const data = localStorage.getItem(key);
        return data === null ? defaultValue : JSON.parse(data);
    } catch (error) {
        console.error("Kesalahan membaca database:", error);
        return defaultValue;
    }
}

function saveDatabase(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Kesalahan menyimpan database:", error);
        alert("Gagal menyimpan data browser.");
        return false;
    }
}

function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
}

function normalizeRole(role) {
    return String(role || "").trim().toLowerCase();
}

function getDatabaseUsers() {
    const users = getDatabase(DB_KEYS.USERS, []);
    return Array.isArray(users) ? users : [];
}

// ==========================================
// INISIALISASI DATABASE
// ==========================================

function initDatabase() {
    let users = getDatabaseUsers();

    const defaultUsers = [
        {
            id: 1,
            email: "murid@almadani.sch.id",
            pass: "1234",
            name: "Sarah",
            role: "murid",
            jurusan: "PPLG"
        },
        {
            id: 2,
            email: "guru@almadani.sch.id",
            pass: "1234",
            name: "Bu Keukeu NU, S.Pd.",
            role: "guru",
            jurusan: "PPLG"
        },
        {
            id: 3,
            email: "tu@almadani.sch.id",
            pass: "1234",
            name: "Bu Mira",
            role: "tu",
            jurusan: "Umum"
        }
    ];

    defaultUsers.forEach(defaultUser => {
        const index = users.findIndex(user =>
            normalizeEmail(user.email) === defaultUser.email
        );

        if (index === -1) {
            users.push(defaultUser);
        } else {
            users[index] = {
                ...users[index],
                pass: defaultUser.pass,
                role: defaultUser.role,
                name: defaultUser.name
            };
        }
    });

    saveDatabase(DB_KEYS.USERS, users);

    if (localStorage.getItem(DB_KEYS.ABSENSI) === null) {
        saveDatabase(DB_KEYS.ABSENSI, []);
    }

    if (localStorage.getItem(DB_KEYS.KUIS) === null) {
        saveDatabase(DB_KEYS.KUIS, [
            {
                id: 1,
                jurusan: "PPLG",
                soal: "Apa kepanjangan dari PPLG?",
                opsi: [
                    "Pengembangan Perangkat Lunak & Gim",
                    "Pusat Pelatihan Lokasi Gedung",
                    "Program Pemrograman Lokal"
                ],
                jawaban: 0
            }
        ]);
    }

    if (localStorage.getItem(DB_KEYS.NILAI) === null) {
        saveDatabase(DB_KEYS.NILAI, []);
    }
}

// ==========================================
// MENCARI PENGGUNA
// ==========================================

function findUserByEmail(email) {
    return getDatabaseUsers().find(user =>
        normalizeEmail(user.email) === normalizeEmail(email)
    ) || null;
}

// ==========================================
// SESSION
// ==========================================

function saveLoginSession(user) {
    try {
        const sessionUser = {
            id: user.id,
            email: normalizeEmail(user.email),
            name: user.name,
            role: normalizeRole(user.role),
            jurusan: user.jurusan || "PPLG"
        };

        localStorage.setItem(
            DB_KEYS.SESSION,
            JSON.stringify(sessionUser)
        );

        return true;
    } catch (error) {
        console.error("Gagal menyimpan sesi:", error);
        return false;
    }
}

function clearLoginSession() {
    localStorage.removeItem(DB_KEYS.SESSION);
    return true;
}

function getDatabaseUser() {
    try {
        const session = localStorage.getItem(DB_KEYS.SESSION);
        if (!session) return null;

        const sessionUser = JSON.parse(session);

        if (!sessionUser || !sessionUser.email) {
            clearLoginSession();
            return null;
        }

        const user = findUserByEmail(sessionUser.email);

        if (!user || normalizeRole(user.role) !== normalizeRole(sessionUser.role)) {
            clearLoginSession();
            return null;
        }

        return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: normalizeRole(user.role),
            jurusan: user.jurusan || "PPLG"
        };
    } catch (error) {
        clearLoginSession();
        return null;
    }
}

// ==========================================
// NAVIGASI
// ==========================================

function navigateTo(page) {
    window.location.assign(page);
    return true;
}

function redirectByRole(role) {
    const pages = {
        murid: APP_PAGES.murid,
        guru: APP_PAGES.guru,
        tu: APP_PAGES.tu
    };

    const target = pages[normalizeRole(role)];

    if (!target) {
        alert("Jenis akun tidak ditemukan.");
        return false;
    }

    return navigateTo(target);
}

// ==========================================
// PESAN LOGIN BERHASIL
// ==========================================

function showLoginSuccess(user) {
    const namaTampil = normalizeRole(user.role) === "guru"
        ? "Bu Keukeu NU, S.Pd."
        : (user.name || "Pengguna");

    alert("Login berhasil. Selamat datang, " + namaTampil + "!");
}

// ==========================================
// LOGIN
// ==========================================

function loginUser(email, password, role) {
    email = normalizeEmail(email);
    password = String(password || "");
    role = normalizeRole(role);

    if (!email || !password) {
        alert("Email dan password wajib diisi.");
        return false;
    }

    if (!VALID_ROLES.includes(role)) {
        alert("Jenis akun tidak valid.");
        return false;
    }

    const user = findUserByEmail(email);

    if (!user) {
        alert(role === "guru" || role === "tu"
            ? "Akun Guru dan TU hanya dapat dibuat oleh administrator. Pastikan email sudah didaftarkan administrator."
            : "Akun tidak ditemukan. Silakan registrasi terlebih dahulu."
        );
        return false;
    }

    if (String(user.pass) !== password) {
        alert("Password salah.");
        return false;
    }

    if (normalizeRole(user.role) !== role) {
        alert("Jenis akun tidak sesuai dengan akun terdaftar.");
        return false;
    }

    if (!saveLoginSession(user)) {
        alert("Gagal menyimpan sesi login.");
        return false;
    }

    showLoginSuccess(user);
    return redirectByRole(user.role);
}

// ==========================================
// LOGIN ATAU REGISTRASI LAMA
// ==========================================

function loginOrRegister(email, password, name, role, jurusan) {
    email = normalizeEmail(email);
    password = String(password || "");
    name = String(name || "").trim();
    role = normalizeRole(role);
    jurusan = String(jurusan || "PPLG").trim();

    const existingUser = findUserByEmail(email);

    if (existingUser) {
        return loginUser(email, password, role);
    }

    if (role === "guru" || role === "tu") {
        alert("Akun Guru dan TU hanya dapat dibuat oleh administrator.");
        return false;
    }

    return registerStudent(name, email, password, jurusan);
}

// ==========================================
// REGISTRASI MURID
// ==========================================

function registerStudent(name, email, password, jurusan) {
    name = String(name || "").trim();
    email = normalizeEmail(email);
    password = String(password || "");
    jurusan = String(jurusan || "").trim();

    if (!name || !email || !password) {
        alert("Nama, email, dan password wajib diisi.");
        return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Format email tidak valid.");
        return false;
    }

    if (password.length < 4) {
        alert("Password minimal 4 karakter.");
        return false;
    }

    if (!["PPLG", "MPLB", "Perhotelan"].includes(jurusan)) {
        alert("Jurusan tidak valid.");
        return false;
    }

    if (findUserByEmail(email)) {
        alert("Email sudah terdaftar. Silakan login.");
        return false;
    }

    const newUser = {
        id: Date.now(),
        email,
        pass: password,
        name,
        role: "murid",
        jurusan
    };

    const users = [...getDatabaseUsers(), newUser];

    if (!saveDatabase(DB_KEYS.USERS, users)) {
        return false;
    }

    if (!saveLoginSession(newUser)) {
        alert("Akun berhasil dibuat. Silakan login.");
        return false;
    }

    alert("Registrasi berhasil. Selamat datang, " + name + "!");
    return redirectByRole("murid");
}

// ==========================================
// PEMERIKSAAN AKSES
// ==========================================

function checkAccess(allowedRole) {
    const user = getDatabaseUser();

    if (!user) {
        navigateTo(APP_PAGES.login);
        return null;
    }

    const roles = Array.isArray(allowedRole)
        ? allowedRole.map(normalizeRole)
        : [normalizeRole(allowedRole)];

    if (!roles.includes(user.role)) {
        redirectByRole(user.role);
        return null;
    }

    return user;
}

function isLoggedIn() {
    return getDatabaseUser() !== null;
}

// ==========================================
// QR BARCODE ABSENSI
// ==========================================

const QR_ABSEN_PREFIX = "ALM2";
const QR_ABSEN_LEGACY_PREFIX = "ALM1";
const QR_ABSEN_SALT = "SMK-ALMADANI-GARUT-QR-2026";
const PENDING_QR_STORAGE_KEY = "PENDING_QR_ABSEN";
const DEFAULT_PUBLIC_BASE_URL = "https://shlm458.github.io/smkalmadanigarutedu/";

function getLocalDateISO(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getLocalDateCompact(date = new Date()) {
    return getLocalDateISO(date).replace(/-/g, "");
}

function computeQrSignature(payload) {
    const input = `${QR_ABSEN_SALT}:${payload}`;
    let hash = 2166136261;

    for (let i = 0; i < input.length; i++) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    return (hash >>> 0).toString(16).toUpperCase().padStart(8, "0");
}

function generateQrAbsenToken(options = {}) {
    const allowedJurusan = ["ALL", "PPLG", "MPLB", "Perhotelan"];
    const jurusan = allowedJurusan.includes(options.jurusan) ? options.jurusan : "ALL";
    const sesi = String(options.sesi || "Pembelajaran")
        .replace(/[|.]/g, "-")
        .trim()
        .slice(0, 40) || "Pembelajaran";
    const validMinutes = Number(options.validMinutes) || 0;
    const dateStr = getLocalDateISO();
    const dateCompact = getLocalDateCompact();
    const expMs = validMinutes > 0 ? Date.now() + validMinutes * 60 * 1000 : 0;
    const expHex = expMs > 0 ? expMs.toString(36).toUpperCase() : "0";
    const nonce = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "0");

    const body = `${dateCompact}.${jurusan}.${expHex}.${nonce}`;
    const sig = computeQrSignature(body);
    const token = `${QR_ABSEN_PREFIX}.${body}.${sig}`;

    const mode = options.mode === "token" ? "token" : "url";
    const isWeb = window.location.protocol === "http:" || window.location.protocol === "https:";
    const customBase = String(options.baseUrl || "").trim();
    let targetUrl;

    if (customBase && /^https?:\/\//i.test(customBase)) {
        const normalizedBase = customBase.endsWith("/") ? customBase : `${customBase}/`;
        targetUrl = new URL(APP_PAGES.absen, normalizedBase);
    } else if (isWeb) {
        targetUrl = new URL(APP_PAGES.absen, window.location.href);
    } else {
        targetUrl = new URL(APP_PAGES.absen, DEFAULT_PUBLIC_BASE_URL);
    }

    targetUrl.searchParams.set("qr_absen", token);
    if (sesi) {
        targetUrl.searchParams.set("s", sesi);
    }

    const qrContent = mode === "token"
        ? (sesi ? `${token}::${sesi}` : token)
        : targetUrl.href;

    return {
        token,
        qrUrl: targetUrl.href,
        qrContent,
        mode,
        dateStr,
        jurusan,
        sesi,
        expMs
    };
}

function extractQrPayload(rawInput) {
    const text = String(rawInput || "").trim();
    if (!text) return { token: "", sesi: "" };

    if (text.includes("qr_absen=")) {
        try {
            const parsedUrl = new URL(text, window.location.href);
            return {
                token: (parsedUrl.searchParams.get("qr_absen") || "").trim(),
                sesi: (parsedUrl.searchParams.get("s") || "").trim()
            };
        } catch (error) {
            const matchToken = text.match(/qr_absen=([^&#]+)/i);
            const matchSesi = text.match(/[?&]s=([^&#]+)/i);
            const decodeSafe = val => {
                try {
                    return decodeURIComponent(val).trim();
                } catch (e) {
                    return val.trim();
                }
            };
            return {
                token: matchToken && matchToken[1] ? decodeSafe(matchToken[1]) : "",
                sesi: matchSesi && matchSesi[1] ? decodeSafe(matchSesi[1]) : ""
            };
        }
    }

    if (text.includes("::")) {
        const idx = text.indexOf("::");
        return {
            token: text.slice(0, idx).trim(),
            sesi: text.slice(idx + 2).trim()
        };
    }

    return { token: text, sesi: "" };
}

function parseAndVerifyQrAbsen(rawInput, studentUser) {
    const { token, sesi: urlSesi } = extractQrPayload(rawInput);

    if (token.startsWith(`${QR_ABSEN_PREFIX}.`)) {
        const parts = token.split(".");
        if (parts.length !== 6) {
            return {
                valid: false,
                message: "QR Barcode tidak valid atau bukan QR Absensi SMK Al-Madani Garut."
            };
        }

        const [, dateCompact, jurusan, expHex, nonce, sig] = parts;
        const body = [dateCompact, jurusan, expHex, nonce].join(".");

        if (computeQrSignature(body) !== sig) {
            return {
                valid: false,
                message: "Kode QR Absensi tidak sah atau rusak."
            };
        }

        if (dateCompact !== getLocalDateCompact()) {
            return {
                valid: false,
                message: "QR Absensi sudah kedaluwarsa (bukan untuk tanggal hari ini)."
            };
        }

        const expMs = expHex === "0" ? 0 : parseInt(expHex, 36);
        if (Number.isNaN(expMs) || (expMs > 0 && Date.now() > expMs)) {
            return {
                valid: false,
                message: "Batas waktu QR Absensi telah berakhir. Minta guru membuat QR baru."
            };
        }

        if (
            jurusan !== "ALL" &&
            studentUser &&
            String(studentUser.jurusan || "").trim().toLowerCase() !== jurusan.toLowerCase()
        ) {
            return {
                valid: false,
                message: `QR Absensi ini khusus untuk jurusan ${jurusan}.`
            };
        }

        const dateStr = `${dateCompact.slice(0, 4)}-${dateCompact.slice(4, 6)}-${dateCompact.slice(6, 8)}`;
        return {
            valid: true,
            data: {
                dateStr,
                jurusan,
                expMs,
                sesi: urlSesi || "Pembelajaran",
                token
            }
        };
    }

    const legacyParts = token.split("|");
    if (legacyParts.length !== 7 || legacyParts[0] !== QR_ABSEN_LEGACY_PREFIX) {
        return {
            valid: false,
            message: "QR Barcode tidak valid atau bukan QR Absensi SMK Al-Madani Garut."
        };
    }

    const [, dateStr, jurusan, expMsStr, nonce, sesi, sig] = legacyParts;
    const body = [dateStr, jurusan, expMsStr, nonce, sesi].join("|");

    if (computeQrSignature(body) !== sig) {
        return {
            valid: false,
            message: "Kode QR Absensi tidak sah atau rusak."
        };
    }

    if (dateStr !== getLocalDateISO()) {
        return {
            valid: false,
            message: "QR Absensi sudah kedaluwarsa (bukan untuk tanggal hari ini)."
        };
    }

    const expMs = Number(expMsStr);
    if (Number.isNaN(expMs) || (expMs > 0 && Date.now() > expMs)) {
        return {
            valid: false,
            message: "Batas waktu QR Absensi telah berakhir. Minta guru membuat QR baru."
        };
    }

    if (
        jurusan !== "ALL" &&
        studentUser &&
        String(studentUser.jurusan || "").trim().toLowerCase() !== jurusan.toLowerCase()
    ) {
        return {
            valid: false,
            message: `QR Absensi ini khusus untuk jurusan ${jurusan}.`
        };
    }

    return {
        valid: true,
        data: { dateStr, jurusan, expMs, sesi, token }
    };
}

function capturePendingQrFromUrl() {
    try {
        const params = new URLSearchParams(window.location.search);
        const qrParam = params.get("qr_absen");
        if (qrParam) {
            sessionStorage.setItem(PENDING_QR_STORAGE_KEY, window.location.search);
        }
    } catch (error) {
        console.error("Gagal membaca parameter QR:", error);
    }
}

function consumePendingQrToken() {
    try {
        const params = new URLSearchParams(window.location.search);
        const fromUrl = params.get("qr_absen") ? window.location.search : "";
        const fromStorage = sessionStorage.getItem(PENDING_QR_STORAGE_KEY) || "";

        if (fromStorage) {
            sessionStorage.removeItem(PENDING_QR_STORAGE_KEY);
        }

        if (params.get("qr_absen") && window.history && window.history.replaceState) {
            params.delete("qr_absen");
            params.delete("s");
            const cleanQuery = params.toString();
            const cleanUrl = window.location.pathname + (cleanQuery ? `?${cleanQuery}` : "");
            window.history.replaceState({}, document.title, cleanUrl);
        }

        const queryStr = fromUrl || fromStorage;
        if (!queryStr) return "";

        const qParams = new URLSearchParams(queryStr);
        const token = (qParams.get("qr_absen") || "").trim();
        const sesi = (qParams.get("s") || "").trim();
        if (!token) return "";

        return sesi
            ? `?qr_absen=${encodeURIComponent(token)}&s=${encodeURIComponent(sesi)}`
            : token;
    } catch (error) {
        return "";
    }
}

function getTodayStudentAbsensi(studentEmail) {
    const today = new Date().toLocaleDateString("id-ID");
    const email = normalizeEmail(studentEmail);
    const listAbsen = getDatabase(DB_KEYS.ABSENSI, []);

    return listAbsen.find(a =>
        normalizeEmail(a.email) === email && a.tanggal === today
    ) || null;
}

function syncTodayStudentsAsAlpa(sesiDefault = "Belum Scan QR") {
    const today = new Date().toLocaleDateString("id-ID");
    const users = getDatabaseUsers().filter(u => normalizeRole(u.role) === "murid");
    const listAbsen = getDatabase(DB_KEYS.ABSENSI, []);
    let changed = false;

    users.forEach(student => {
        const email = normalizeEmail(student.email);
        const hasToday = listAbsen.some(a =>
            normalizeEmail(a.email) === email && a.tanggal === today
        );

        if (!hasToday) {
            listAbsen.push({
                nama: student.name,
                email: email,
                jurusan: student.jurusan || "-",
                status: "Alpa",
                metode: "Tidak Scan",
                sesi: sesiDefault,
                autoAlpa: true,
                editedByGuru: false,
                tanggal: today,
                waktu: "-"
            });
            changed = true;
        }
    });

    if (changed) {
        saveDatabase(DB_KEYS.ABSENSI, listAbsen);
    }

    return listAbsen;
}

function recordStudentAbsensi(user, status, options = {}) {
    if (!user) {
        return { ok: false, message: "Silakan login terlebih dahulu!" };
    }

    const listAbsen = getDatabase(DB_KEYS.ABSENSI, []);
    const today = new Date().toLocaleDateString("id-ID");
    const email = normalizeEmail(user.email);
    const now = new Date();
    const existingIndex = listAbsen.findIndex(a =>
        normalizeEmail(a.email) === email && a.tanggal === today
    );

    if (existingIndex !== -1) {
        const existing = listAbsen[existingIndex];

        if (existing.autoAlpa === true && !existing.editedByGuru) {
            const updatedRecord = {
                ...existing,
                nama: user.name,
                jurusan: user.jurusan || existing.jurusan || "-",
                status: status,
                metode: options.metode || "Scan QR",
                sesi: options.sesi || "-",
                autoAlpa: false,
                editedByGuru: false,
                waktu: now.toLocaleString("id-ID")
            };

            listAbsen[existingIndex] = updatedRecord;
            if (!saveDatabase(DB_KEYS.ABSENSI, listAbsen)) {
                return { ok: false, message: "Gagal menyimpan data absensi." };
            }

            return { ok: true, record: updatedRecord };
        }

        return {
            ok: false,
            duplicate: true,
            existing,
            message: `Status absensi Anda hari ini sudah tercatat: ${existing.status}.`
        };
    }

    const newAbsen = {
        nama: user.name,
        email: email,
        jurusan: user.jurusan || "-",
        status: status,
        metode: options.metode || "Scan QR",
        sesi: options.sesi || "-",
        autoAlpa: false,
        editedByGuru: false,
        tanggal: today,
        waktu: now.toLocaleString("id-ID")
    };

    listAbsen.push(newAbsen);

    if (!saveDatabase(DB_KEYS.ABSENSI, listAbsen)) {
        return { ok: false, message: "Gagal menyimpan data absensi." };
    }

    return { ok: true, record: newAbsen };
}

function updateAbsensiStatusByGuru(studentEmail, tanggal, newStatus, sesi = "-") {
    const allowedStatuses = ["Hadir", "Sakit", "Izin", "Alpa"];
    if (!allowedStatuses.includes(newStatus)) {
        return { ok: false, message: "Status absensi tidak valid." };
    }

    const email = normalizeEmail(studentEmail);
    const listAbsen = getDatabase(DB_KEYS.ABSENSI, []);
    const index = listAbsen.findIndex(a =>
        normalizeEmail(a.email) === email && a.tanggal === tanggal
    );

    if (index === -1) {
        return { ok: false, message: "Data absensi siswa tidak ditemukan." };
    }

    const now = new Date();
    listAbsen[index] = {
        ...listAbsen[index],
        status: newStatus,
        metode: "Diedit Guru",
        sesi: sesi && sesi !== "-" ? sesi : (listAbsen[index].sesi || "-"),
        autoAlpa: false,
        editedByGuru: true,
        waktu: now.toLocaleString("id-ID")
    };

    if (!saveDatabase(DB_KEYS.ABSENSI, listAbsen)) {
        return { ok: false, message: "Gagal memperbarui status absensi." };
    }

    return { ok: true, record: listAbsen[index] };
}

function recordAbsensiFromScanForm(name, jurusan, rawQrInput) {
    const cleanName = String(name || "").trim();
    const cleanJurusan = String(jurusan || "").trim();

    if (!cleanName) {
        return { ok: false, message: "Nama lengkap wajib diisi." };
    }

    if (!["PPLG", "MPLB", "Perhotelan"].includes(cleanJurusan)) {
        return { ok: false, message: "Pilih jurusan yang valid." };
    }

    const verification = parseAndVerifyQrAbsen(rawQrInput, { jurusan: cleanJurusan });
    if (!verification.valid) {
        return { ok: false, message: verification.message };
    }

    const loggedUser = getDatabaseUser();
    let targetStudent = null;

    if (
        loggedUser &&
        normalizeRole(loggedUser.role) === "murid" &&
        String(loggedUser.name || "").trim().toLowerCase() === cleanName.toLowerCase()
    ) {
        targetStudent = {
            ...loggedUser,
            jurusan: cleanJurusan
        };
    }

    if (!targetStudent) {
        const matchedUser = getDatabaseUsers().find(u =>
            normalizeRole(u.role) === "murid" &&
            String(u.name || "").trim().toLowerCase() === cleanName.toLowerCase()
        );

        if (matchedUser) {
            targetStudent = {
                ...matchedUser,
                jurusan: cleanJurusan
            };
        } else {
            const slug = cleanName
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, ".")
                .replace(/^\.|\.$/g, "") || "siswa";
            targetStudent = {
                name: cleanName,
                email: `${slug}.${cleanJurusan.toLowerCase()}@siswa.almadani.sch.id`,
                jurusan: cleanJurusan,
                role: "murid"
            };
        }
    }

    const result = recordStudentAbsensi(targetStudent, "Hadir", {
        metode: "Scan QR",
        sesi: verification.data.sesi
    });

    if (!result.ok) {
        return result;
    }

    return {
        ok: true,
        record: result.record,
        sesi: verification.data.sesi
    };
}

// ==========================================
// KELOLA DATA MURID (KHUSUS GURU)
// ==========================================

function getAllStudents() {
    return getDatabaseUsers().filter(u => normalizeRole(u.role) === "murid");
}

function addStudentByGuru({ name, email, jurusan, pass }) {
    const cleanName = String(name || "").trim();
    const cleanJurusan = String(jurusan || "").trim();
    const cleanPass = String(pass || "1234").trim() || "1234";

    if (!cleanName) {
        return { ok: false, message: "Nama lengkap murid wajib diisi." };
    }

    if (!["PPLG", "MPLB", "Perhotelan"].includes(cleanJurusan)) {
        return { ok: false, message: "Pilih jurusan yang valid (PPLG, MPLB, atau Perhotelan)." };
    }

    if (cleanPass.length < 4) {
        return { ok: false, message: "Password minimal 4 karakter." };
    }

    let finalEmail = normalizeEmail(email);
    const users = getDatabaseUsers();

    if (finalEmail) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(finalEmail)) {
            return { ok: false, message: "Format email tidak valid." };
        }
        if (users.some(u => normalizeEmail(u.email) === finalEmail)) {
            return { ok: false, message: "Email tersebut sudah terdaftar." };
        }
    } else {
        const baseSlug = cleanName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, ".")
            .replace(/^\.|\.$/g, "") || "murid";
        let candidate = `${baseSlug}@almadani.sch.id`;
        let counter = 2;
        while (users.some(u => normalizeEmail(u.email) === candidate)) {
            candidate = `${baseSlug}${counter}@almadani.sch.id`;
            counter++;
        }
        finalEmail = candidate;
    }

    const newStudent = {
        id: Date.now(),
        email: finalEmail,
        pass: cleanPass,
        name: cleanName,
        role: "murid",
        jurusan: cleanJurusan
    };

    users.push(newStudent);
    if (!saveDatabase(DB_KEYS.USERS, users)) {
        return { ok: false, message: "Gagal menyimpan data murid." };
    }

    return { ok: true, student: newStudent };
}

function deleteStudentByGuru(studentEmail) {
    const targetEmail = normalizeEmail(studentEmail);
    const users = getDatabaseUsers();
    const target = users.find(u => normalizeEmail(u.email) === targetEmail);

    if (!target || normalizeRole(target.role) !== "murid") {
        return { ok: false, message: "Data murid tidak ditemukan." };
    }

    const remainingUsers = users.filter(u => normalizeEmail(u.email) !== targetEmail);
    if (!saveDatabase(DB_KEYS.USERS, remainingUsers)) {
        return { ok: false, message: "Gagal menghapus data murid." };
    }

    const today = new Date().toLocaleDateString("id-ID");
    const absensi = getDatabase(DB_KEYS.ABSENSI, []);
    const filteredAbsensi = absensi.filter(a =>
        !(normalizeEmail(a.email) === targetEmail && a.tanggal === today && a.autoAlpa === true)
    );
    if (filteredAbsensi.length !== absensi.length) {
        saveDatabase(DB_KEYS.ABSENSI, filteredAbsensi);
    }

    return { ok: true };
}

// ==========================================
// LOGOUT
// ==========================================

function logout() {
    if (!confirm("Apakah Anda yakin ingin keluar dari akun?")) {
        return false;
    }

    clearLoginSession();
    window.location.replace(APP_PAGES.home);
    return true;
}

// ==========================================
// JALANKAN DATABASE
// ==========================================

initDatabase();
