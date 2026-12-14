// variables
let professors = [];
let guessedProfessors = [];
let selectedProfessor = null;
let dailyProfessor = null;
let attempts = 0;
let gameOver = false;
const MAX_ATTEMPTS = 6;
const ATTRIBUTES = [
    {
        label: "Professore",
        getValue: professor =>
            `${professor.firstName} ${professor.lastName}`,
        getClass: (guess, daily) =>
            guess.id === daily.id ? "correct" : "incorrect"
    },
    {
        label: "Dipartimento",
        getValue: professor => professor.department,
        getClass: (guess, daily) =>
            guess.department === daily.department ? "correct" : "incorrect"
    },
    {
        label: "Insegnamenti",
        getValue: professor => professor.subjects.join(", "),
        getClass: (guess, daily) =>
            compareArray(guess.subjects, daily.subjects)
    },
    {
        label: "Corsi di laurea",
        getValue: professor => professor.degreeCourses.join(", "),
        getClass: (guess, daily) =>
            compareArray(guess.degreeCourses, daily.degreeCourses)
    },
    {
        label: "Ruolo",
        getValue: professor => professor.role,
        getClass: (guess, daily) =>
            guess.role === daily.role ? "correct" : "incorrect"
    },
    {
    label: "Anno di nascita",
    getValue: professor => professor.birthYear,
    getClass: (guess, daily) => {
        if (guess.birthYear === daily.birthYear) {
            return "correct";
        }

        return daily.birthYear > guess.birthYear
            ? "higher"
            : "lower";
    }
    },
    {
        label: "Sesso",
        getValue: professor => professor.gender,
        getClass: (guess, daily) =>
            guess.gender === daily.gender ? "correct" : "incorrect"
    },
    {
        label: "GOAT 🐐",
        getValue: professor => professor.goat,
        getClass: (guess, daily) => {
            const goatLevels = {
                "no": 0,
                "sni": 1,
                "si": 2
            };

            if (guess.goat === daily.goat) {
                return "correct";
            }

            return goatLevels[daily.goat] > goatLevels[guess.goat]
                ? "higher"
                : "lower";
        }
    }
];

function chooseDailyProfessor() {
    const today = new Date();
    const dayNumber = Math.floor(
        Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / (1000 * 60 * 60 * 24));

    const index = dayNumber % professors.length;

    dailyProfessor = professors[index];
}

async function loadProfessors() {
    try {
        const response = await fetch("data/professors.json");

        if (!response.ok) {
            throw new Error(`Errore HTTP: ${response.status}`);
        }

        professors = await response.json();

        if (!Array.isArray(professors) || professors.length === 0) {
            throw new Error("Il file non contiene professori validi.");
        }

        chooseDailyProfessor();

        console.log("Professore del giorno:", dailyProfessor);

    } catch (error) {
        console.error("Errore nel caricamento dei professori:", error);

        document.getElementById("result-message").textContent =
            "Impossibile caricare i professori. Riprova più tardi.";

        document.getElementById("guess-button").disabled = true;
        document.getElementById("professor-search").disabled = true;
    }
}

function generateResultsHeader() {
    const header = document.getElementById("results-header");
    const row = document.createElement("tr");

    ATTRIBUTES.forEach(attribute => {
        const cell = document.createElement("th");

        cell.textContent = attribute.label;

        row.appendChild(cell);
    });

    header.appendChild(row);
}

function searchProfessors(searchText) {
    const search = searchText.toLowerCase().trim();

    if (search === "") {
        return [];
    }

    return professors.filter(professor => {
        const fullName =
            `${professor.firstName} ${professor.lastName}`.toLowerCase();

        return fullName.includes(search);
    });
}

function displaySearchResults(results) {
    const professorList = document.getElementById("professor-list");

    professorList.innerHTML = "";

    if (results.length === 0) {
        const searchInput = document.getElementById("professor-search");

        if (searchInput.value.trim() !== "") {
            professorList.textContent = "Nessun professore trovato";
        }

        return;
    }

    results.forEach(professor => {
        const professorElement = document.createElement("div");

        professorElement.textContent =
            `${professor.firstName} ${professor.lastName}`;

        professorElement.addEventListener("click", () => {
            selectProfessor(professor);
        });

        professorList.appendChild(professorElement);
    });
}

function selectProfessor(professor) {
    selectedProfessor = professor;

    const searchInput = document.getElementById("professor-search");
    const guessButton = document.getElementById("guess-button");
    const professorList = document.getElementById("professor-list");

    searchInput.value =
        `${professor.firstName} ${professor.lastName}`;

    professorList.innerHTML = "";

    guessButton.disabled = false;
}

function submitGuess() {
    if (selectedProfessor === null || gameOver) {
        return;
    }

    if (guessedProfessors.includes(selectedProfessor.id)) {
        document.getElementById("result-message").textContent = "Hai già provato questo professore!";
        return;
    }

    guessedProfessors.push(selectedProfessor.id);

    addGuessRow(selectedProfessor);

    attempts++;

    const resultMessage = document.getElementById("result-message");
    const attemptsCounter = document.getElementById("attempts-counter");
    const guessButton = document.getElementById("guess-button");

    attemptsCounter.textContent = `Tentativi: ${attempts}/${MAX_ATTEMPTS}`;

    if (selectedProfessor.id === dailyProfessor.id) {
        resultMessage.textContent = "Hai indovinato!";
        gameOver = true;
    } else if (attempts >= MAX_ATTEMPTS) {
        resultMessage.textContent =
            `Hai esaurito i tentativi! Il professore era ${dailyProfessor.firstName} ${dailyProfessor.lastName}.`;
        gameOver = true;
    } else {
        resultMessage.textContent = "Non hai indovinato!";
    }

    if (gameOver) {
        guessButton.disabled = true;
    }
}

function compareArray(guessValues, dailyValues) {
    const guessedSet = new Set(guessValues);
    const dailySet = new Set(dailyValues);

    // Tutti i valori coincidono e i due insiemi hanno la stessa dimensione
    const allMatch =
        guessedSet.size === dailySet.size &&
        [...guessedSet].every(value => dailySet.has(value));

    if (allMatch) {
        return "correct";
    }

    // Almeno un valore è in comune
    const hasOverlap =
        [...guessedSet].some(value => dailySet.has(value));

    if (hasOverlap) {
        return "partial";
    }

    return "incorrect";
}

function addGuessRow(professor) {
    const resultsBody = document.getElementById("results-body");
    const row = document.createElement("tr");

    ATTRIBUTES.forEach(attribute => {
        const cell = document.createElement("td");

        const value = attribute.getValue(professor);
        const cellClass = attribute.getClass(professor, dailyProfessor);

        cell.textContent = value;
        cell.classList.add(cellClass);

        row.appendChild(cell);
    });

    resultsBody.prepend(row);
}

const searchInput = document.getElementById("professor-search");

searchInput.addEventListener("input", () => {
    const results = searchProfessors(searchInput.value);

    displaySearchResults(results);
});

const guessButton = document.getElementById("guess-button");

guessButton.addEventListener("click", submitGuess);

generateResultsHeader();

loadProfessors();






// Fotografie utilizzate come sfondo
const backgrounds = [
    "images/backgrounds/sede-centrale.jpg",
    "images/backgrounds/castello-valentino.jpg",

];

// Data corrente secondo il fuso orario UTC
const today = new Date();
const utcDay = Math.floor(
    Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate()
    ) / 86400000
);

// Sceglie la fotografia in base al giorno
const backgroundIndex =
    ((utcDay % backgrounds.length) + backgrounds.length)
    % backgrounds.length;

// Applica la fotografia alla pagina
document.body.style.backgroundImage =
    `linear-gradient(rgba(0, 25, 45, 0.3), rgba(0, 25, 45, 0.3)), url("${backgrounds[backgroundIndex]}")`;

document.body.style.backgroundSize = "cover";
document.body.style.backgroundPosition = "center";
document.body.style.backgroundAttachment = "fixed";
document.body.style.backgroundRepeat = "no-repeat";