// tabs.js – tabs on the place pages (Overview, How it works, Price, Visit info, Reviews)

const tabs = document.querySelectorAll(".tabs a");
const panels = document.querySelectorAll(".tab-panel");
const tabBar = document.querySelector(".tab-bar");

// show one panel and hide the others
function showTab(id, scroll) {
    tabs.forEach(function (tab) {
        tab.setAttribute("aria-selected", tab.getAttribute("href") === "#" + id ? "true" : "false");
    });
    panels.forEach(function (panel) {
        panel.hidden = panel.id !== id;
    });

    // keep the address in the browser up to date, so the tab can be shared
    // (only after a click: on page load it would make the browser jump down)
    if (scroll) {
        history.replaceState(null, "", "#" + id);
    }

    // go back to the top of the tabs when the tab is changed
    // (only if the page is scrolled further down than the tab bar)
    const barTop = tabBar.parentElement.offsetTop - tabBar.offsetHeight;
    if (scroll && window.scrollY > barTop) {
        window.scrollTo({ top: barTop, behavior: "smooth" });
    }

    // the map needs to know its size again when its tab becomes visible
    if (id === "visit" && window.placeMap) {
        window.placeMap.invalidateSize();
    }
}

tabs.forEach(function (tab) {
    tab.addEventListener("click", function (event) {
        event.preventDefault();
        showTab(tab.getAttribute("href").slice(1), true);
    });
});

// open the tab from the address, e.g. creative-space.html#price
const startTab = location.hash.slice(1);
const known = Array.from(panels).some(function (panel) {
    return panel.id === startTab;
});
showTab(known ? startTab : "overview", false);

// make showTab usable from other scripts (booking window, "See opening hours")
window.showTab = showTab;


// ---- Today in bold in the opening hours ----
// getDay() gives 0 for Sunday, the table starts on Monday
const todayIndex = (new Date().getDay() + 6) % 7;
const todayRow = document.querySelector('#hours tr[data-day="' + todayIndex + '"]');
if (todayRow) {
    todayRow.classList.add("today");
}
