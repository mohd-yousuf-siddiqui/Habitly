const habitForm = document.querySelector(".habit-form");
const habitInput = habitForm.querySelector("input");
const habitsGrid = document.querySelector(".habits-grid");
const doneToday = document.querySelector(".stats .stat-card:first-child h2");
const bestStreakElement = document.querySelector(".stats .stat-card:nth-child(2) h2");
const weekRateElement = document.querySelector(".stats .stat-card:nth-child(3) h2");
const dateElement = document.querySelector(".date");
const quoteHeading = document.querySelector(".quote-card h2");
const quoteAuthor = document.querySelector(".quote-card p");
const emojiButtons = document.querySelectorAll(".habit-icons button");
const filterButtons = document.querySelectorAll(".filters button");

const STORAGE_KEY = "habitly-habits";

function getToday(date = new Date()) {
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

function getHabitCreatedDate(habit) {
    if (habit.createdAt) {
        return habit.createdAt;
    }

    return getToday(new Date(Number(habit.id)));
}

const themeButton = document.querySelector(".theme-button");

themeButton.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");

    if (document.body.classList.contains("light-theme")) {
        themeButton.textContent = "🌙";
    } else {
        themeButton.textContent = "☀️";
    }
});

let habits = loadHabits();
let selectedEmoji = "💧";
let currentFilter = "all";

function loadHabits() {
    try {
        const savedHabits = localStorage.getItem(STORAGE_KEY);

        if (savedHabits !== null) {
            const parsedHabits = JSON.parse(savedHabits);

            if (Array.isArray(parsedHabits)) {
                return parsedHabits;
            }
        }
    } catch (error) {
        console.error("Error loading habits:", error);
    }

    return [];
}

function saveHabits() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    } catch (error) {
        console.error("Error saving habits:", error);
        showMessage("Unable to save habits. Please try again.");
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

function showMessage(message) {
    let messageElement = document.querySelector(".form-message");

    if (!messageElement) {
        messageElement = document.createElement("p");
        messageElement.className = "form-message";
        habitForm.after(messageElement);
    }

    messageElement.textContent = message;
}

function calculateCurrentStreak(habit) {
    const completedDates = habit.completedDates;
    const date = new Date();

    if (!completedDates.includes(today)) {
        date.setDate(date.getDate() - 1);
    }

    let streak = 0;

    while (completedDates.includes(getToday(date))) {
        streak++;
        date.setDate(date.getDate() - 1);
    }

    return streak;
}

function calculateBestStreak(habit) {
    const dates = [...new Set(habit.completedDates)].sort();

    let bestStreak = 0;
    let currentStreak = 0;
    let previousDate = null;

    dates.forEach(dateString => {
        const date = new Date(dateString + "T12:00:00");

        if (previousDate) {
            const difference = Math.round(
                (date - previousDate) / (1000 * 60 * 60 * 24)
            );

            currentStreak = difference === 1 ? currentStreak + 1 : 1;
        } else {
            currentStreak = 1;
        }

        bestStreak = Math.max(bestStreak, currentStreak);
        previousDate = date;
    });

    return bestStreak;
}

function renderHabits() {
    const completedCount = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;

    doneToday.textContent = `${completedCount}/${habits.length}`;
    updateStatistics();

    let filteredHabits = habits;

    if (currentFilter === "done") {
        filteredHabits = habits.filter(habit =>
            habit.completedDates.includes(today)
        );
    }

    if (currentFilter === "pending") {
        filteredHabits = habits.filter(habit =>
            !habit.completedDates.includes(today)
        );
    }

    if (filteredHabits.length === 0) {
        if (habits.length === 0) {
            habitsGrid.innerHTML = `
                <div class="empty-state">
                    No habits yet. Add your first habit to get started!
                </div>
            `;
        } else {
            habitsGrid.innerHTML = `
                <div class="empty-state">
                    Nothing here yet!
                </div>
            `;
        }

        return;
    }

    habitsGrid.innerHTML = filteredHabits.map(habit => {
        const isCompleted = habit.completedDates.includes(today);
        const streak = calculateCurrentStreak(habit);

        return `
            <article class="habit-card ${isCompleted ? "completed" : ""}">
                <div class="habit-info">
                    <div class="habit-icon">
                        ${escapeHTML(habit.emoji)}
                    </div>

                    <div>
                        <h3>${escapeHTML(habit.name)}</h3>
                        <p>🔥 ${streak} day streak</p>
                    </div>

                    <button
                        class="delete-button"
                        type="button"
                        data-action="delete"
                        data-id="${escapeHTML(habit.id)}"
                        aria-label="Delete habit"
                    >🗑</button>
                </div>

                <button
                    class="${isCompleted ? "done-button" : "pending-button"}"
                    type="button"
                    data-action="complete"
                    data-id="${escapeHTML(habit.id)}"
                >
                    ${isCompleted ? "✓ &nbsp; Done today" : "◯ &nbsp; Mark as done"}
                </button>
            </article>
        `;
    }).join("");
}

function addHabit(event) {
    event.preventDefault();

    const name = habitInput.value.trim();

    if (name === "") {
        showMessage("Please enter a habit name.");
        return;
    }

    const duplicate = habits.some(habit =>
        habit.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
        showMessage("This habit already exists!");
        return;
    }

    const newHabit = {
        id: Date.now().toString(),
        name: name,
        emoji: selectedEmoji,
        createdAt: today,
        completedDates: []
    };

    habits.push(newHabit);

    saveHabits();
    renderHabits();

    habitInput.value = "";
    showMessage("");
    habitInput.focus();
}

function toggleComplete(id) {
    const habit = habits.find(habit =>
        String(habit.id) === String(id)
    );

    if (!habit) return;

    if (habit.completedDates.includes(today)) {
        habit.completedDates = habit.completedDates.filter(date =>
            date !== today
        );
    } else {
        habit.completedDates.push(today);
    }

    saveHabits();
    renderHabits();
}

function deleteHabit(id) {
    const habit = habits.find(habit =>
        String(habit.id) === String(id)
    );

    if (!habit) return;

    const confirmed = confirm(`Are you sure you want to delete "${habit.name}"?`);

    if (!confirmed) return;

    habits = habits.filter(habit =>
        String(habit.id) !== String(id)
    );

    saveHabits();
    renderHabits();
}

habitForm.addEventListener("submit", addHabit);

emojiButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectedEmoji = button.textContent.trim();

        emojiButtons.forEach(emojiButton => {
            emojiButton.classList.remove("selected");
        });

        button.classList.add("selected");
    });
});

habitsGrid.addEventListener("click", event => {
    const button = event.target.closest("button");

    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "complete") {
        toggleComplete(id);
    }

    if (action === "delete") {
        deleteHabit(id);
    }
});

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        const filter = button.textContent.trim().toLowerCase();

        currentFilter = filter === "done today" ? "done" : filter;

        filterButtons.forEach(filterButton => {
            filterButton.classList.remove("active");
        });

        button.classList.add("active");

        renderHabits();
    });
});

async function fetchQuote() {
    const fallbackQuotes = [
        {
            quote: "It always seems impossible until it's done.",
            author: "Nelson Mandela"
        },
        {
            quote: "Great things are done by a series of small things brought together.",
            author: "Vincent van Gogh"
        },
        {
            quote: "Success is the sum of small efforts, repeated day in and day out.",
            author: "Robert Collier"
        }
    ];

    quoteHeading.textContent = "Loading...";
    quoteAuthor.textContent = "";

    try {
        const response = await fetch("https://dummyjson.com/quotes/random");

        if (!response.ok) {
            throw new Error("Failed to fetch quote");
        }

        const data = await response.json();

        quoteHeading.textContent = `"${data.quote}"`;
        quoteAuthor.textContent = `— ${data.author}`;
    } catch (error) {
        console.error("Error fetching quote:", error);

        const randomQuote = fallbackQuotes[
            Math.floor(Math.random() * fallbackQuotes.length)
        ];

        quoteHeading.textContent = `"${randomQuote.quote}"`;
        quoteAuthor.textContent = `— ${randomQuote.author}`;
    }
}

function updateStatistics() {
    const bestStreak = habits.reduce((maximum, habit) => {
        return Math.max(maximum, calculateBestStreak(habit));
    }, 0);

    bestStreakElement.textContent = `${bestStreak} days`;
    
    const weekChart = document.querySelector(".week-chart");
    const days = weekChart.querySelectorAll(".day");

    const todayDate = new Date();

    const sevenDaysAgo = new Date(todayDate);
    sevenDaysAgo.setDate(todayDate.getDate() - 6);

    let weeklyCompleted = 0;
    let weeklyPossible = 0;

    days.forEach((day, index) => {
        const chartDate = new Date(sevenDaysAgo);
        chartDate.setDate(sevenDaysAgo.getDate() + index);

        const year = chartDate.getFullYear();
        const month = String(chartDate.getMonth() + 1).padStart(2, "0");
        const date = String(chartDate.getDate()).padStart(2, "0");

        const dateString = `${year}-${month}-${date}`;

        const eligibleHabits = habits.filter(habit =>
            getHabitCreatedDate(habit) <= dateString
        );

        const completedCount = eligibleHabits.filter(habit =>
            habit.completedDates.includes(dateString)
        ).length;

        const percentage = eligibleHabits.length > 0
            ? Math.round((completedCount / eligibleHabits.length) * 100)
            : 0;

        weeklyPossible += eligibleHabits.length;
        weeklyCompleted += completedCount;

        const percentageLabel = day.querySelector("span");
        const bar = day.querySelector(".bar");
        const dayLabel = day.querySelector("p");

        percentageLabel.textContent = `${percentage}%`;
        bar.style.height = `${percentage}%`;

        dayLabel.textContent = chartDate.toLocaleDateString("en-US", {
            weekday: "short"
        });

        day.classList.toggle("active-day", dateString === today);
    });

    const weeklyRate = weeklyPossible > 0
        ? Math.round((weeklyCompleted / weeklyPossible) * 100)
        : 0;

    weekRateElement.textContent = `${weeklyRate}%`;
}

renderHabits();
fetchQuote();