
let totalPlayed = 0;
let totalPoints = 0;
let soundOn = true;

let gameTimer = null;

function updateStats(points) {
    totalPlayed++;
    totalPoints += points;

    document.getElementById("played").textContent = totalPlayed;
    document.getElementById("points").textContent = totalPoints;
}

function openGame(title, html) {
    clearInterval(gameTimer);

    document.getElementById("gameArea").style.display = "block";
    document.getElementById("gameTitle").textContent = title;
    document.getElementById("gameContent").innerHTML = html;

    document.getElementById("gameArea").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

function closeGame() {
    clearInterval(gameTimer);
    document.getElementById("gameArea").style.display = "none";
}

function toggleSound() {
    soundOn = !soundOn;
    document.querySelector(".sound-btn").textContent =
        soundOn ? "🔊 Sound" : "🔇 Muted";
}

// GAME 1: NUMBER PUZZLE

function startNumberGame() {
    let numbers = [1,2,3,4,5,6,7,8,0];
    let moves = 0;
    let seconds = 0;
    let finished = false;

    // Create a solvable puzzle by shuffling through valid moves
    for (let i = 0; i < 150; i++) {
        let empty = numbers.indexOf(0);
        let options = [];

        if (empty % 3 > 0) options.push(empty - 1);
        if (empty % 3 < 2) options.push(empty + 1);
        if (empty > 2) options.push(empty - 3);
        if (empty < 6) options.push(empty + 3);

        let pick = options[Math.floor(Math.random() * options.length)];
        [numbers[empty], numbers[pick]] =
            [numbers[pick], numbers[empty]];
    }

    openGame("🔢 NUMBER MASTER", `
        <p class="game-description">
            Arrange numbers from 1 to 8. Move the empty box to solve!
        </p>
        <div class="game-status">
            <span>Moves: <b id="moves">0</b></span>
            <span>Time: <b id="clock">0</b>s</span>
        </div>
        <div class="number-board" id="numberBoard"></div>
        <h3 id="numberMessage"></h3>
        <button class="restart" onclick="startNumberGame()">↻ RESTART</button>
    `);

    function render() {
        let board = document.getElementById("numberBoard");
        if (!board) return;

        board.innerHTML = "";

        numbers.forEach((num, index) => {
            let cell = document.createElement("button");
            cell.className = "number-cell" + (num === 0 ? " empty" : "");
            cell.textContent = num || "";

            cell.onclick = () => move(index);
            board.appendChild(cell);
        });
    }

    function move(index) {
        if (finished) return;

        let empty = numbers.indexOf(0);

        let valid =
            (Math.abs(index - empty) === 1 &&
             Math.floor(index / 3) === Math.floor(empty / 3)) ||
            Math.abs(index - empty) === 3;

        if (!valid) return;

        [numbers[index], numbers[empty]] =
            [numbers[empty], numbers[index]];

        moves++;
        document.getElementById("moves").textContent = moves;

        render();

        if (numbers.join(",") === "1,2,3,4,5,6,7,8,0") {
            finished = true;
            clearInterval(gameTimer);
            updateStats(Math.max(100, 1000 - moves * 10));
            document.getElementById("numberMessage").textContent =
                "🎉 YOU WON! Amazing brain power!";
        }
    }

    render();

    gameTimer = setInterval(() => {
        seconds++;
        let clock = document.getElementById("clock");
        if (clock) clock.textContent = seconds;
    }, 1000);
}

// GAME 2: MEMORY MATCH

function startMemoryGame() {
    let icons = ["🚀","🎮","💎","👾","⭐","🎯"];
    let cards = [...icons, ...icons].sort(() => Math.random() - 0.5);
    let flipped = [];
    let matched = [];
    let moves = 0;
    let locked = false;

    openGame("🧠 MEMORY MATCH", `
        <p class="game-description">Find all six matching pairs!</p>
        <div class="game-status">
            <span>Moves: <b id="memoryMoves">0</b></span>
            <span>Pairs: <b id="pairs">0/6</b></span>
        </div>
        <div class="memory-board" id="memoryBoard"></div>
        <h3 id="memoryMessage"></h3>
        <button class="restart" onclick="startMemoryGame()">↻ RESTART</button>
    `);

    function render() {
        let board = document.getElementById("memoryBoard");
        board.innerHTML = "";

        cards.forEach((icon, i) => {
            let card = document.createElement("button");
            card.className = "memory-card";

            card.textContent =
                matched.includes(i) || flipped.includes(i) ? icon : "?";

            if (matched.includes(i)) card.classList.add("matched");

            card.onclick = () => flip(i);
            board.appendChild(card);
        });
    }

    function flip(i) {
        if (locked || flipped.includes(i) || matched.includes(i)) return;

        flipped.push(i);
        render();

        if (flipped.length === 2) {
            moves++;
            document.getElementById("memoryMoves").textContent = moves;

            if (cards[flipped[0]] === cards[flipped[1]]) {
                matched.push(...flipped);
                flipped = [];

                document.getElementById("pairs").textContent =
                    matched.length / 2 + "/6";

                render();

                if (matched.length === 12) {
                    updateStats(Math.max(100, 1000 - moves * 20));
                    document.getElementById("memoryMessage").textContent =
                        "🏆 PERFECT! YOU FOUND EVERY PAIR!";
                }
            } else {
                locked = true;
                setTimeout(() => {
                    flipped = [];
                    locked = false;
                    render();
                }, 800);
            }
        }
    }

    render();
}

// GAME 3: BRAIN RIDDLE

const riddles = [
    {
        q: "What has keys but cannot open locks?",
        a: ["A piano", "A door", "A map", "A clock"],
        correct: 0
    },
    {
        q: "What gets wetter the more it dries?",
        a: ["A towel", "A cloud", "A river", "A sponge"],
        correct: 0
    },
    {
        q: "What has hands but cannot clap?",
        a: ["A clock", "A robot", "A tree", "A book"],
        correct: 0
    },
    {
        q: "What has a neck but no head?",
        a: ["A bottle", "A person", "A bird", "A chair"],
        correct: 0
    },
    {
        q: "What has cities but no houses?",
        a: ["A map", "A forest", "A road", "A river"],
        correct: 0
    }
];

function startRiddleGame() {
    let index = 0;
    let score = 0;
    let answered = false;

    function showRiddle() {
        answered = false;
        let r = riddles[index];

        openGame("🔍 BRAIN CHALLENGE", `
            <p class="game-description">Question ${index + 1} of 5</p>
            <h3 class="riddle-question">${r.q}</h3>
            <div class="answer-list">
                ${r.a.map((answer, i) => `
                    <button onclick="answerRiddle(${i})">${answer}</button>
                `).join("")}
            </div>
            <h3 id="riddleMessage"></h3>
            <p>Score: <b id="riddleScore">${score}</b></p>
            <button id="nextRiddle" class="restart" style="display:none"
            onclick="nextRiddle()">NEXT QUESTION ➜</button>
        `);
    }

    window.answerRiddle = function(choice) {
        if (answered) return;
        answered = true;

        let correct = choice === riddles[index].correct;

        if (correct) score += 100;

        document.getElementById("riddleScore").textContent = score;

        document.getElementById("riddleMessage").textContent =
            correct ? "🎉 Correct answer! +100 points" :
            "❌ Not quite! Correct answer: " +
            riddles[index].a[riddles[index].correct];

        document.getElementById("nextRiddle").style.display = "inline-block";
    };

    window.nextRiddle = function() {
        index++;

        if (index < riddles.length) {
            showRiddle();
        } else {
            updateStats(score);
            openGame("🏆 CHALLENGE COMPLETED", `
                <h2 class="final-score">🎉 AMAZING WORK!</h2>
                <h3>Your Final Score: ${score}/500</h3>
                <p class="game-description">
                    You completed all five brain challenges!
                </p>
                <button class="restart" onclick="startRiddleGame()">
                    PLAY AGAIN
                </button>
            `);
        }
    };

    showRiddle();
}
