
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
