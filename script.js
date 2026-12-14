const habitForm = document.querySelector(".habit-form");
const habitInput = habitForm.querySelector("input");
const habitsGrid = document.querySelector(".habits-grid");
const doneToday = document.querySelector(".stats .stat-card:first-child h2");
const dateElement = document.querySelector(".date");
const quoteHeading = document.querySelector(".quote-card h2");
const quoteAuthor = document.querySelector(".quote-card p");
const emojiButtons = document.querySelectorAll(".habit-icons button");
const filterButtons = document.querySelectorAll(".filters button");

const STORAGE_KEY = "habitly-habits";

function getToday() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

const today = getToday();

dateElement.textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

