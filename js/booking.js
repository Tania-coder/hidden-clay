// booking.js – "Book a table" window on the Creative Space page.
// 5 steps: guests → day → time → details → confirmation.
// This is a student concept: nothing is sent, the booking only shows on screen.
// t() and the date words come from lang.js, so the window works in English and Danish.

const bookingDialog = document.getElementById("booking-dialog");
const bookingTitle = document.getElementById("booking-title");
const bookingKicker = document.getElementById("booking-kicker");
const bookingSummary = document.getElementById("booking-summary");
const stepList = document.querySelectorAll("#booking-steps li");
const steps = document.querySelectorAll(".booking-step");
const nextButton = document.getElementById("booking-next");
const howButton = document.getElementById("booking-how");
const bookingForm = document.getElementById("booking-form");

// heading and button text of each step
const questions = ["How many of you?", "Which day?", "What time?", "Who’s coming?"];
const nextTexts = ["Next: pick a day", "Next: pick a time", "Next: your details", "Book the table", "Done"];

// what the guest has chosen so far
const booking = { guests: 2, day: null, time: null };
let step = 1;


// ---- Moving between steps ----
function showStep(number) {
    step = number;
    steps.forEach(function (box) {
        box.hidden = Number(box.dataset.step) !== number;
    });
    stepList.forEach(function (item, i) {
        item.classList.toggle("current", i === number - 1);
    });
    document.getElementById("booking-steps").hidden = number === 5;

    if (number === 5) {
        bookingKicker.textContent = t("BOOKING CONFIRMED · CREATIVE SPACE AARHUS");
        bookingTitle.textContent = t("See you on ") + weekdayName(booking.day);
    } else {
        bookingKicker.textContent = t("BOOK A TABLE · CREATIVE SPACE AARHUS");
        bookingTitle.textContent = t(questions[number - 1]);
    }

    nextButton.textContent = t(nextTexts[number - 1]);
    howButton.hidden = number !== 5;
    updateNext();
    updateSummary();
}

// the Next button only works when the step has a choice
function updateNext() {
    nextButton.disabled = (step === 2 && !booking.day) || (step === 3 && !booking.time);
}

// small line next to the button, e.g. "2 guests · Thu 17 December"
function updateSummary() {
    const parts = [];
    if (step > 1 && step < 5) {
        parts.push(guestText());
    }
    if (step > 2 && step < 5 && booking.day) {
        parts.push(longDate(booking.day));
    }
    if (step > 3 && step < 5 && booking.time) {
        parts.push(booking.time);
    }
    bookingSummary.textContent = parts.join(" · ");
}

function guestText() {
    if (currentLang() === "DA") {
        return booking.guests + (booking.guests === 1 ? " gæst" : " gæster");
    }
    return booking.guests + (booking.guests === 1 ? " guest" : " guests");
}

nextButton.addEventListener("click", function () {
    if (step === 4) {
        // let the browser check the required fields first
        if (!bookingForm.reportValidity()) {
            return;
        }
        document.getElementById("confirm-when").textContent = longDate(booking.day) + " · " + booking.time;
        document.getElementById("confirm-guests").textContent = guestText();
    }
    if (step === 5) {
        bookingDialog.close();
        return;
    }
    showStep(step + 1);
});

// Enter in the form works like the button
bookingForm.addEventListener("submit", function (event) {
    event.preventDefault();
    nextButton.click();
});

// "Back" goes one step back, or closes the window on the first step
document.getElementById("booking-back").addEventListener("click", function () {
    if (step === 1 || step === 5) {
        bookingDialog.close();
    } else {
        showStep(step - 1);
    }
});

howButton.addEventListener("click", function () {
    bookingDialog.close();
    window.showTab("how", true);
});


// ---- Step 1: number of guests ----
const chips = document.querySelectorAll("#guest-chips .chip");

chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
        chips.forEach(function (other) {
            other.setAttribute("aria-pressed", "false");
        });
        chip.setAttribute("aria-pressed", "true");
        booking.guests = Number(chip.textContent);
    });
});


// ---- Step 2: calendar ----
const calendar = document.getElementById("calendar");
const monthName = document.getElementById("month-name");

const today = new Date();
today.setHours(0, 0, 0, 0);

// days when Creative Space is closed (month is 0–11)
const closedDays = ["2026-11-24", "2026-11-25", "2026-11-26", "2026-11-31", "2027-0-1"];

function isClosed(date) {
    return closedDays.includes(date.getFullYear() + "-" + date.getMonth() + "-" + date.getDate());
}

let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);

function drawCalendar() {
    const name = monthNames()[shownMonth.getMonth()];
    monthName.textContent = name.charAt(0).toUpperCase() + name.slice(1) + " " + shownMonth.getFullYear();
    document.getElementById("month-prev").disabled = shownMonth <= new Date(today.getFullYear(), today.getMonth(), 1);

    calendar.innerHTML = "";
    ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].forEach(function (day) {
        calendar.innerHTML += '<span class="weekday">' + t(day) + "</span>";
    });

    // empty cells before the 1st (the week starts on Monday)
    const firstWeekday = (shownMonth.getDay() + 6) % 7;
    for (let i = 0; i < firstWeekday; i++) {
        calendar.appendChild(document.createElement("span"));
    }

    const daysInMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + 1, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), d);
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = d;
        button.setAttribute("aria-label", longDate(date));

        if (date < today) {
            button.disabled = true;
        } else if (isClosed(date)) {
            button.disabled = true;
            button.classList.add("closed");
        } else {
            const chosen = booking.day && date.getTime() === booking.day.getTime();
            button.setAttribute("aria-pressed", chosen ? "true" : "false");
            button.addEventListener("click", function () {
                booking.day = date;
                updateNext();
                drawCalendar();
            });
        }
        calendar.appendChild(button);
    }
}

document.getElementById("month-prev").addEventListener("click", function () {
    shownMonth.setMonth(shownMonth.getMonth() - 1);
    drawCalendar();
});

document.getElementById("month-next").addEventListener("click", function () {
    shownMonth.setMonth(shownMonth.getMonth() + 1);
    drawCalendar();
});


// ---- Step 3: time ----
const slots = document.querySelectorAll("#slots button");

slots.forEach(function (slot) {
    slot.addEventListener("click", function () {
        slots.forEach(function (other) {
            other.setAttribute("aria-pressed", "false");
        });
        slot.setAttribute("aria-pressed", "true");
        booking.time = slot.textContent;
        updateNext();
    });
});


// ---- Opening the window ----
function startBooking() {
    if (step === 5) {
        // start again after a finished booking
        booking.day = null;
        booking.time = null;
        bookingForm.reset();
        slots.forEach(function (slot) {
            slot.setAttribute("aria-pressed", "false");
        });
    }
    drawCalendar();
    showStep(1);
    bookingDialog.showModal();
}

document.querySelectorAll("[data-booking]").forEach(function (button) {
    button.addEventListener("click", startBooking);
});

// redraw the texts when the language changes
document.addEventListener("langchange", function () {
    drawCalendar();
    showStep(step);
});

// open the window straight away when coming from "Book a table" on the home page
if (new URLSearchParams(location.search).get("book") === "table") {
    startBooking();
}
