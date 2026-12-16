// booking.js – "Book a table" window on the Creative Space page.
// 5 steps: guests → day → time → details → confirmation.
// This is a student concept: nothing is sent, the booking only shows on screen.

const bookingDialog = document.getElementById("booking-dialog");
const bookingTitle = document.getElementById("booking-title");
const bookingKicker = document.getElementById("booking-kicker");
const bookingSummary = document.getElementById("booking-summary");
const stepList = document.querySelectorAll("#booking-steps li");
const steps = document.querySelectorAll(".booking-step");

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// the heading of each step
const questions = ["How many of you?", "Which day?", "What time?", "Who's coming?", ""];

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
        bookingKicker.textContent = "Booking confirmed · Creative Space Aarhus";
        bookingTitle.textContent = "See you on " + weekdays[booking.day.getDay()];
    } else {
        bookingKicker.textContent = "Book a table · Creative Space Aarhus";
        bookingTitle.textContent = questions[number - 1];
    }
    updateSummary();
}

// small line under the heading, e.g. "2 guests · Thu 17 December"
function updateSummary() {
    const parts = [];
    if (step > 1) {
        parts.push(guestText());
    }
    if (step > 2 && booking.day) {
        parts.push(weekdays[booking.day.getDay()].slice(0, 3) + " " + booking.day.getDate() + " " + months[booking.day.getMonth()]);
    }
    if (step > 3 && booking.time) {
        parts.push(booking.time);
    }
    bookingSummary.textContent = parts.join(" · ");
    bookingSummary.hidden = parts.length === 0 || step === 5;
}

function guestText() {
    return booking.guests + (booking.guests === 1 ? " guest" : " guests");
}

// "Next" buttons
document.querySelectorAll("[data-next]").forEach(function (button) {
    button.addEventListener("click", function () {
        showStep(step + 1);
    });
});

// "Back" goes one step back, or closes the window on the first step
document.getElementById("booking-back").addEventListener("click", function () {
    if (step === 1 || step === 5) {
        bookingDialog.close();
    } else {
        showStep(step - 1);
    }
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
const dayNext = document.querySelector('[data-step="2"] [data-next]');

const today = new Date();
today.setHours(0, 0, 0, 0);

// days when Creative Space is closed (month is 0–11)
const closedDays = ["2026-11-24", "2026-11-25", "2026-11-26", "2026-11-31", "2027-0-1"];

function isClosed(date) {
    return closedDays.includes(date.getFullYear() + "-" + date.getMonth() + "-" + date.getDate());
}

let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);

function drawCalendar() {
    monthName.textContent = months[shownMonth.getMonth()] + " " + shownMonth.getFullYear();
    document.getElementById("month-prev").disabled = shownMonth <= new Date(today.getFullYear(), today.getMonth(), 1);

    calendar.innerHTML = "";
    ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].forEach(function (name) {
        calendar.innerHTML += '<span class="weekday">' + name + "</span>";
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
        button.setAttribute("aria-label", weekdays[date.getDay()] + " " + d + " " + months[date.getMonth()]);

        if (date < today) {
            button.disabled = true;
        } else if (isClosed(date)) {
            button.disabled = true;
            button.classList.add("closed");
            button.setAttribute("aria-label", button.getAttribute("aria-label") + ", closed");
        } else {
            const chosen = booking.day && date.getTime() === booking.day.getTime();
            button.setAttribute("aria-pressed", chosen ? "true" : "false");
            button.addEventListener("click", function () {
                booking.day = date;
                dayNext.disabled = false;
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

drawCalendar();


// ---- Step 3: time ----
const slots = document.querySelectorAll("#slots button");
const timeNext = document.querySelector('[data-step="3"] [data-next]');

slots.forEach(function (slot) {
    slot.addEventListener("click", function () {
        slots.forEach(function (other) {
            other.setAttribute("aria-pressed", "false");
        });
        slot.setAttribute("aria-pressed", "true");
        booking.time = slot.textContent;
        timeNext.disabled = false;
    });
});


// ---- Step 4: details form ----
document.getElementById("booking-form").addEventListener("submit", function (event) {
    event.preventDefault(); // the browser has already checked the required fields

    document.getElementById("confirm-when").textContent =
        weekdays[booking.day.getDay()].slice(0, 3) + " " + booking.day.getDate() + " " + months[booking.day.getMonth()] + " · " + booking.time;
    document.getElementById("confirm-guests").textContent = guestText();
    showStep(5);
});


// ---- Step 5: confirmation ----
document.getElementById("booking-done").addEventListener("click", function () {
    bookingDialog.close();
});

document.getElementById("booking-how").addEventListener("click", function () {
    bookingDialog.close();
    window.showTab("how", true);
});

// start again from step 1 every time the window opens
document.querySelectorAll('[data-open="booking-dialog"]').forEach(function (button) {
    button.addEventListener("click", function () {
        if (step === 5) {
            booking.day = null;
            booking.time = null;
            dayNext.disabled = true;
            timeNext.disabled = true;
            document.getElementById("booking-form").reset();
            slots.forEach(function (slot) {
                slot.setAttribute("aria-pressed", "false");
            });
            drawCalendar();
        }
        showStep(1);
    });
});

// open the window straight away when coming from "Book a table" on the home page
if (new URLSearchParams(location.search).get("book") === "table") {
    showStep(1);
    bookingDialog.showModal();
}

showStep(1);
