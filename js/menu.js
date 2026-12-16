// menu.js – shared code for every page:
// burger menu, opening/closing windows (dialogs) and carousel dots

// tell the CSS that JavaScript is running (used by the tabs)
document.documentElement.classList.add("js");


// ---- Burger menu ----
const menu = document.getElementById("mobile-menu");
const burger = document.querySelector(".site-header .burger");
const menuClose = document.querySelector(".menu-close");

function openMenu() {
    menu.classList.add("is-open");
    burger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden"; // stop the page behind from scrolling
}

function closeMenu() {
    menu.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
}

burger.addEventListener("click", openMenu);
menuClose.addEventListener("click", closeMenu);

// close the menu when a link inside it is clicked (for links to #map / #events)
menu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMenu);
});


// ---- Windows (dialogs) ----
// buttons with data-open="id" open the dialog with that id
document.querySelectorAll("[data-open]").forEach(function (button) {
    button.addEventListener("click", function () {
        document.getElementById(button.dataset.open).showModal();
    });
});

// a link like ukh.html?open=call-dialog opens that window when the page loads
const openOnLoad = new URLSearchParams(location.search).get("open");
if (openOnLoad && document.getElementById(openOnLoad) instanceof HTMLDialogElement) {
    document.getElementById(openOnLoad).showModal();
}

document.querySelectorAll("dialog").forEach(function (dialog) {
    // × and Back/Cancel buttons close the window
    dialog.querySelectorAll(".dialog-close, .dialog-cancel").forEach(function (button) {
        button.addEventListener("click", function () {
            dialog.close();
            // some buttons also jump to a tab, e.g. "See opening hours"
            if (button.dataset.tab && window.showTab) {
                window.showTab(button.dataset.tab, true);
            }
        });
    });

    // a click on the dark background closes the window too
    dialog.addEventListener("click", function (event) {
        if (event.target === dialog) {
            dialog.close();
        }
    });
});


// ---- Carousel dots ----
// makes one dot per item and marks the item that is in view
function makeDots(list, dots) {
    if (!list || !dots) {
        return;
    }

    function update() {
        const items = list.children;
        const step = items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : 1;
        const visible = Math.max(1, Math.round(list.clientWidth / step));
        const pages = Math.max(1, items.length - visible + 1);
        const current = Math.min(pages - 1, Math.round(list.scrollLeft / step));

        dots.innerHTML = "";
        for (let i = 0; i < pages; i++) {
            const dot = document.createElement("span");
            if (i === current) {
                dot.className = "active";
            }
            dots.appendChild(dot);
        }
    }

    list.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    update();
    return update;
}

makeDots(document.getElementById("partner-list"), document.getElementById("partner-dots"));


// ---- Film on the home page ----
// the play button starts the film with the normal video controls
const filmVideo = document.getElementById("film-video");
const filmPlay = document.getElementById("film-play");

if (filmVideo && filmPlay) {
    filmPlay.addEventListener("click", function () {
        filmVideo.closest(".film").classList.add("is-playing");
        filmVideo.controls = true;
        filmVideo.play();
    });

    // at the end the poster and play button come back
    filmVideo.addEventListener("ended", function () {
        filmVideo.closest(".film").classList.remove("is-playing");
        filmVideo.controls = false;
        filmVideo.load();
    });
}
