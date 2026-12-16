// events.js – "What's on this week" calendar and the event window on the home page

// ---- Event data ----
// kinds of events: who runs them, price, photo and the main button
const kinds = {
    csPaint: {
        place: "Creative Space",
        kicker: "Creative Space · Paint",
        where: "Creative Space, Studsgade 7",
        price: "Pay for the piece you paint",
        photo: "images/places/creative-space-hero.jpg",
        beginners: true,
        button: "Book a table",
        link: "creative-space.html?book=table",
        page: "creative-space.html",
        nextWord: "Book next"
    },
    ukhOpen: {
        place: "UKH",
        kicker: "UKH · Make",
        where: "UKH, Grethe Scheuers Allé 5B",
        price: "40 DKK a day + clay 20 DKK/kg",
        photo: "images/places/ukh-hero.jpg",
        beginners: true,
        button: "Get directions",
        link: "https://www.google.com/maps/dir/?api=1&destination=56.15914,10.18650",
        page: "ukh.html",
        nextWord: "Join next"
    },
    ukhWheel: {
        place: "UKH",
        kicker: "UKH · Make",
        where: "UKH, Grethe Scheuers Allé 5B",
        price: "40 DKK a day + clay 20 DKK/kg",
        photo: "images/places/ukh-hero.jpg",
        beginners: false,
        button: "Call to book a wheel",
        link: "tel:+4541874544",
        page: "ukh.html",
        nextWord: "Join next"
    },
    ukhCourse: {
        place: "UKH",
        kicker: "UKH · Make",
        where: "UKH, Grethe Scheuers Allé 5B",
        price: "Course 350–450 DKK",
        photo: "images/places/ukh-hero.jpg",
        beginners: false,
        button: "Call to sign up",
        link: "tel:+4541874544",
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

const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];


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

// "Wed 16 Dec"
function shortDate(date) {
    return dayNames[(date.getDay() + 6) % 7].slice(0, 3) + " " + date.getDate() + " " + monthNames[date.getMonth()].slice(0, 3);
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
        '<span class="kicker">' + kind.place + " · " + event.time + "</span>" +
        "<strong>" + event.title + "</strong>";
    button.addEventListener("click", function () {
        openEvent(events.indexOf(event));
    });
    return button;
}

function showWeek() {
    const monday = toDate(weeks[weekIndex]);
    const sunday = addDays(monday, 6);
    weekRange.textContent = monday.getDate() + "–" + sunday.getDate() + " " + monthNames[sunday.getMonth()];
    weekPrev.disabled = weekIndex === 0;
    weekNext.disabled = weekIndex === weeks.length - 1;

    weekBox.innerHTML = "";
    for (let i = 0; i < 7; i++) {
        const day = addDays(monday, i);
        const column = document.createElement("div");
        column.className = "day";
        column.innerHTML = '<p class="day-name">' + dayNames[i].slice(0, 3) + " <span>" + String(day.getDate()).padStart(2, "0") + "</span></p>";

        const dayEvents = events.filter(function (event) {
            return sameDay(toDate(event.date), day);
        });

        if (dayEvents.length > 0) {
            dayEvents.forEach(function (event) {
                column.appendChild(eventButton(event));
            });
        } else {
            column.appendChild(quietDay(day));
        }
        weekBox.appendChild(column);
    }

    if (updateWeekDots) {
        weekBox.scrollLeft = 0;
        updateWeekDots();
    }
}

// a day with no events
function quietDay(day) {
    const box = document.createElement("div");
    box.className = "quiet-day";
    box.innerHTML = "<strong>A quiet day</strong><span>Nothing planned for " + dayNames[(day.getDay() + 6) % 7] + ". See what is on next week.</span>";

    const next = events.find(function (event) {
        return toDate(event.date) > day;
    });
    if (next) {
        const link = document.createElement("button");
        link.type = "button";
        link.textContent = "Next event: " + shortDate(toDate(next.date)).slice(0, -4) + " →";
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
let currentEvent = 0;

function openEvent(index) {
    currentEvent = index;
    const event = events[index];
    const kind = kinds[event.kind];
    const ended = isEnded(event);

    eventDialog.classList.toggle("is-ended", ended);
    document.getElementById("event-photo").src = kind.photo;
    document.getElementById("event-kicker").textContent = kind.kicker + (ended ? " · Ended" : "");
    document.getElementById("event-title").textContent = event.title;
    document.getElementById("event-tag").hidden = !kind.beginners;
    document.getElementById("event-date").textContent = shortDate(toDate(event.date));
    document.getElementById("event-time").textContent = event.time;
    document.getElementById("event-place").textContent = kind.where;
    document.getElementById("event-price").textContent = kind.price;

    // buttons: the main action (or the next date if it has ended) + the place page
    const actions = document.getElementById("event-actions");
    actions.innerHTML = "";
    if (ended) {
        const next = nextOpenEvent(event);
        if (next) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "btn btn-primary";
            button.textContent = kind.nextWord + " · " + shortDate(toDate(next.date));
            button.addEventListener("click", function () {
                openEvent(events.indexOf(next));
            });
            actions.appendChild(button);
        }
    } else {
        const external = kind.link.startsWith("http");
        actions.innerHTML = '<a class="btn btn-primary" href="' + kind.link + '"' + (external ? ' target="_blank" rel="noopener"' : "") + ">" + kind.button + "</a>";
    }
    actions.innerHTML += '<a class="btn btn-outline" href="' + kind.page + '">Open ' + kind.place + " page</a>";

    // previous / next event in the list
    document.getElementById("event-prev").disabled = index === 0;
    document.getElementById("event-next").disabled = index === events.length - 1;

    if (!eventDialog.open) {
        eventDialog.showModal();
    }
}

document.getElementById("event-prev").addEventListener("click", function () {
    openEvent(currentEvent - 1);
});

document.getElementById("event-next").addEventListener("click", function () {
    openEvent(currentEvent + 1);
});
