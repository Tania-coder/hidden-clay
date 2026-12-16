// events.js – "What's on this week" calendar and the event window on the home page

// ---- Event data ----
// kinds of events: who runs them, price, photo and the main button
const kinds = {
    csPaint: {
        place: "Creative Space",
        kicker: "CREATIVE SPACE · PAINT",
        where: "Creative Space, Studsgade 7",
        price: "Pay for the piece you paint",
        photo: "images/places/event-creative-space.jpg",
        windowPhoto: "images/places/event-window-creative-space.jpg",
        beginners: true,
        button: "Book a table",
        link: "creative-space.html?book=table",
        page: "creative-space.html",
        nextWord: "Book next"
    },
    ukhOpen: {
        place: "UKH",
        kicker: "UKH · MAKE",
        where: "UKH, Grethe Scheuers Allé 5B",
        price: "40 DKK a day + clay 20 DKK/kg",
        photo: "images/places/event-ukh.jpg",
        windowPhoto: "images/places/event-window-ukh.jpg",
        beginners: true,
        button: "Get directions",
        link: "https://www.google.com/maps/dir/?api=1&destination=56.15914,10.18650",
        page: "ukh.html",
        nextWord: "Join next"
    },
    ukhWheel: {
        place: "UKH",
        kicker: "UKH · MAKE",
        where: "UKH, Grethe Scheuers Allé 5B",
        price: "40 DKK a day + clay 20 DKK/kg",
        photo: "images/places/event-ukh.jpg",
        windowPhoto: "images/places/event-window-ukh.jpg",
        beginners: false,
        button: "Call to book a wheel",
        link: "ukh.html?open=call-dialog",
        page: "ukh.html",
        nextWord: "Join next"
    },
    ukhCourse: {
        place: "UKH",
        kicker: "UKH · MAKE",
        where: "UKH, Grethe Scheuers Allé 5B",
        price: "Course 350–450 DKK",
        photo: "images/places/event-ukh.jpg",
        windowPhoto: "images/places/event-window-ukh.jpg",
        beginners: false,
        button: "Call to sign up",
        link: "ukh.html?open=call-dialog",
        page: "ukh.html",
        nextWord: "Join next"
    }
};

// the events, in date order (December 2026)
const events = [
    { date: "2026-12-07", time: "10–19", kind: "csPaint", title: "Paint your own piece" },
    { date: "2026-12-08", time: "10–14.45", kind: "ukhOpen", title: "Open ceramics studio" },
    { date: "2026-12-09", time: "9–12", kind: "ukhWheel", title: "Wheel slots, 3 hours" },
    { date: "2026-12-09", time: "10–19", kind: "csPaint", title: "Paint your own piece" },
    { date: "2026-12-10", time: "9–20.45", kind: "ukhOpen", title: "Open ceramics studio" },
    { date: "2026-12-11", time: "10–19", kind: "csPaint", title: "Paint Christmas gifts" },
    { date: "2026-12-11", time: "13–16", kind: "ukhCourse", title: "Know your clay, beginners" },
    { date: "2026-12-12", time: "10–19", kind: "csPaint", title: "Paint Christmas gifts" },
    { date: "2026-12-14", time: "9–20.45", kind: "ukhOpen", title: "Open ceramics studio" },
    { date: "2026-12-15", time: "10–14.45", kind: "ukhOpen", title: "Open ceramics studio" },
    { date: "2026-12-16", time: "10–19", kind: "csPaint", title: "Last day for Christmas gifts" },
    { date: "2026-12-17", time: "9–20.45", kind: "ukhOpen", title: "Open ceramics studio" },
    { date: "2026-12-18", time: "12–16.45", kind: "ukhOpen", title: "Last day before the break" },
    { date: "2026-12-19", time: "10–19", kind: "csPaint", title: "Paint your own piece" },
    { date: "2026-12-20", time: "10–19", kind: "csPaint", title: "Paint your own piece" }
];

// the Mondays of the weeks we show
const weeks = ["2026-12-07", "2026-12-14"];


// ---- Date helpers ----
function toDate(text) {
    const parts = text.split("-");
    return new Date(parts[0], parts[1] - 1, parts[2]);
}

function addDays(date, days) {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + days);
    return copy;
}

function sameDay(a, b) {
    return a.toDateString() === b.toDateString();
}

// "10–14.45" becomes "10.00–14.45"
function longTime(time) {
    return time.split("–").map(function (part) {
        return part.includes(".") ? part : part + ".00";
    }).join("–");
}

const today = new Date();
today.setHours(0, 0, 0, 0);

function isEnded(event) {
    return toDate(event.date) < today;
}

// the next event at the same place that has not ended yet
function nextOpenEvent(event) {
    const place = kinds[event.kind].place;
    return events.find(function (other) {
        return kinds[other.kind].place === place && !isEnded(other);
    });
}

// "Book next · Wed 9 Dec" / "Book næste · ons. 9. dec."
function nextDateText(date) {
    const month = monthNames()[date.getMonth()].slice(0, 3);
    if (currentLang() === "DA") {
        return shortDay(date).toLowerCase() + ". " + date.getDate() + ". " + month + ".";
    }
    return shortDay(date) + " " + date.getDate() + " " + month;
}


// ---- Week calendar ----
const weekBox = document.getElementById("week");
const weekRange = document.getElementById("week-range");
const weekPrev = document.getElementById("week-prev");
const weekNext = document.getElementById("week-next");

// start on the week with today in it
let weekIndex = weeks.length - 1;
weeks.forEach(function (monday, i) {
    const start = toDate(monday);
    if (today >= start && today < addDays(start, 7)) {
        weekIndex = i;
    }
});
if (today < toDate(weeks[0])) {
    weekIndex = 0;
}

function eventButton(event) {
    const kind = kinds[event.kind];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "event-btn" + (isEnded(event) ? " is-ended" : "");
    button.innerHTML =
        '<img src="' + kind.photo + '" alt="">' +
        '<span class="kicker">' + kind.place + " · " + event.time + (isEnded(event) ? " · " + t("Ended") : "") + "</span>" +
        "<strong>" + t(event.title) + "</strong>";
    button.addEventListener("click", function () {
        openEvent(events.indexOf(event));
    });
    return button;
}

function showWeek() {
    const monday = toDate(weeks[weekIndex]);
    const sunday = addDays(monday, 6);
    const month = monthNames()[sunday.getMonth()];
    weekRange.textContent = currentLang() === "DA"
        ? monday.getDate() + ".–" + sunday.getDate() + ". " + month
        : monday.getDate() + "–" + sunday.getDate() + " " + month;
    weekPrev.disabled = weekIndex === 0;
    weekNext.disabled = weekIndex === weeks.length - 1;

    weekBox.innerHTML = "";
    for (let i = 0; i < 7; i++) {
        const day = addDays(monday, i);
        const dayEvents = events.filter(function (event) {
            return sameDay(toDate(event.date), day);
        });

        const column = document.createElement("div");
        // days before today are shown faded, like in the Figma prototype
        column.className = "day" + (dayEvents.length > 1 ? " two-events" : "") + (day < today ? " is-past" : "");
        column.innerHTML = '<p class="day-name">' + shortDay(day) + "</p>";

        // date + events sit on one slot that turns light on hover (as in Figma)
        const slot = document.createElement("div");
        slot.className = "day-slot";
        slot.innerHTML = '<p class="day-date">' + String(day.getDate()).padStart(2, "0") +
            (sameDay(day, today) ? " <span>" + t("Today") + "</span>" : "") + "</p>";

        if (dayEvents.length > 0) {
            dayEvents.forEach(function (event) {
                slot.appendChild(eventButton(event));
            });
        } else {
            slot.appendChild(quietDay(day));
        }
        column.appendChild(slot);
        weekBox.appendChild(column);
    }

    if (updateWeekDots) {
        weekBox.scrollLeft = 0;
        updateWeekDots();
    }
}

// a day with no events: dashed box with a link to the next event
function quietDay(day) {
    const box = document.createElement("div");
    box.className = "quiet-day";
    const line = currentLang() === "DA"
        ? "Intet planlagt " + weekdayName(day) + ". Se, hvad der sker i næste uge."
        : "Nothing planned for " + weekdayName(day) + ". See what is on next week.";
    box.innerHTML = "<strong>" + t("A quiet day") + "</strong><span>" + line + "</span>";

    const next = events.find(function (event) {
        return toDate(event.date) > day;
    });
    if (next) {
        const link = document.createElement("button");
        link.type = "button";
        link.textContent = t("Next event") + ": " + dayAndNumber(toDate(next.date)) + " →";
        link.addEventListener("click", function () {
            openEvent(events.indexOf(next));
        });
        box.appendChild(link);
    }
    return box;
}

weekPrev.addEventListener("click", function () {
    weekIndex--;
    showWeek();
});

weekNext.addEventListener("click", function () {
    weekIndex++;
    showWeek();
});

// dots for the 3-day view on phones (makeDots is in menu.js)
const updateWeekDots = makeDots(weekBox, document.getElementById("week-dots"));
showWeek();


// ---- Event window ----
const eventDialog = document.getElementById("event-dialog");
const eventNext = document.getElementById("event-next");
let currentEvent = 0;

function openEvent(index) {
    currentEvent = index;
    const event = events[index];
    const kind = kinds[event.kind];
    const ended = isEnded(event);
    const date = toDate(event.date);

    eventDialog.classList.toggle("is-ended", ended);
    document.getElementById("event-photo").src = kind.windowPhoto;
    document.getElementById("event-kicker").textContent = t(kind.kicker + (ended ? " · ENDED" : ""));
    document.getElementById("event-title").textContent = t(event.title);
    document.getElementById("event-tag").hidden = !kind.beginners || ended;
    document.getElementById("event-date").textContent = longDate(date);
    document.getElementById("event-time").textContent = longTime(event.time);
    document.getElementById("event-place").textContent = t(kind.where);
    document.getElementById("event-price").textContent = t(kind.price);

    // buttons: the main action (or the next date if it has ended) + the place page
    const actions = document.getElementById("event-actions");
    actions.innerHTML = "";
    if (ended) {
        const next = nextOpenEvent(event);
        if (next) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "btn btn-primary";
            button.textContent = t(kind.nextWord) + " · " + nextDateText(toDate(next.date));
            button.addEventListener("click", function () {
                openEvent(events.indexOf(next));
            });
            actions.appendChild(button);
        }
    } else {
        const external = kind.link.startsWith("http");
        actions.innerHTML = '<a class="btn btn-primary" href="' + kind.link + '"' + (external ? ' target="_blank" rel="noopener"' : "") + ">" + t(kind.button) + "</a>";
    }
    // insertAdjacentHTML keeps the click on the "next date" button (innerHTML += would remove it)
    actions.insertAdjacentHTML("beforeend", '<a class="btn btn-outline" href="' + kind.page + '">' + t("Open " + kind.place + " page") + "</a>");

    // previous event, and the next one: "Same day", "Tomorrow" or its date
    document.getElementById("event-prev").disabled = index === 0;
    const next = events[index + 1];
    if (!next) {
        eventNext.textContent = t("Back to the week →");
    } else if (sameDay(toDate(next.date), date)) {
        eventNext.textContent = t("Next: Same day →");
    } else if (sameDay(toDate(next.date), addDays(date, 1))) {
        eventNext.textContent = t("Next: Tomorrow →");
    } else {
        eventNext.textContent = t("Next") + ": " + dayAndNumber(toDate(next.date)) + " →";
    }

    if (!eventDialog.open) {
        eventDialog.showModal();
    }
}

document.getElementById("event-prev").addEventListener("click", function () {
    openEvent(currentEvent - 1);
});

eventNext.addEventListener("click", function () {
    if (currentEvent === events.length - 1) {
        eventDialog.close();
    } else {
        openEvent(currentEvent + 1);
    }
});

// texts again in the new language
document.addEventListener("langchange", function () {
    showWeek();
    if (eventDialog.open) {
        openEvent(currentEvent);
    }
});
