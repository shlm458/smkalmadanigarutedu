
"use strict";

function openModal() {
    const modal = document.getElementById("loginModal");
    if (!modal) return;

    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closeModal() {
    const modal = document.getElementById("loginModal");
    if (!modal) return;

    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

function toggleMobileMenu() {
    const menu = document.getElementById("mobileMenu");
    if (!menu) return;

    menu.classList.toggle("hidden");
}

function closeMobileMenu() {
    const menu = document.getElementById("mobileMenu");
    if (!menu) return;

    menu.classList.add("hidden");
}

function updateCurrentYear() {
    const element = document.getElementById("currentYear");

    if (element) {
        element.textContent = new Date().getFullYear();
    }
}

function initializeApplication() {
    updateCurrentYear();

    const mobileMenu = document.getElementById("mobileMenu");

    if (mobileMenu) {
        mobileMenu.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMobileMenu);
        });
    }

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeModal();
            closeMobileMenu();
        }
    });
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeApplication
    );
} else {
    initializeApplication();
}
