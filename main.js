/* =========================================================================
   Cogno Practical Quiz - quiz engine
   ========================================================================= */

const BEST_KEY = "cognoQuizBest_v1";
let current = null;

function $(id) { return document.getElementById(id); }

function show(screenId) {
    const screens = document.querySelectorAll(".screen");
    for (let i = 0; i < screens.length; i++) screens[i].classList.remove("active");
    $(screenId).classList.add("active");
}

function bestScores() {
    try { return JSON.parse(localStorage.getItem(BEST_KEY)) || {}; } catch (e) { return {}; }
}

function saveBest(key, pct) {
    const b = bestScores();
    if (!b[key] || pct > b[key]) {
        b[key] = pct;
        try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch (e) { }
    }
}

/* ------------------------------------------------------------------ home */
function renderHome() {
    const grid = $("home-grid");
    const best = bestScores();
    grid.innerHTML = "";

    const icons = { practical: "&#129514;", morphology: "&#127811;", all: "&#9889;" };

    ["practical", "morphology", "all"].forEach(function (key) {
        const quiz = QUIZZES[key];
        const card = document.createElement("button");
        card.type = "button";
        card.className = "duo-card duo-card-" + quiz.color;

        const bestPct = best[key];
        const bestLine = (typeof bestPct === "number")
            ? " &middot; best " + bestPct + "%"
            : "";

        card.innerHTML =
            '<div class="card-icon-bubble">' + icons[key] + "</div>" +
            '<div class="card-content">' +
            "<h2>" + quiz.title + "</h2>" +
            "<p>" + quiz.questions.length + " questions" + bestLine + "</p>" +
            "</div>" +
            '<span class="card-arrow">&#8250;</span>';

        card.onclick = function () { startQuiz(key); };
        grid.appendChild(card);
    });
}

/* ------------------------------------------------------------------ quiz */
function startQuiz(key) {
    const quiz = QUIZZES[key];
    current = {
        key: key,
        questions: quiz.questions.slice(),
        idx: 0,
        answers: [],
        selected: null
    };
    $("round-info").textContent = quiz.title;
    show("quiz-screen");
    renderQuestion();
}

function renderQuestion() {
    const q = current.questions[current.idx];
    current.selected = null;

    $("counter").textContent = (current.idx + 1) + " / " + current.questions.length;
    $("bar").style.width = Math.round((current.idx / current.questions.length) * 100) + "%";

    const box = $("q-img-box");
    const img = $("q-img");
    if (q.img) {
        box.style.display = "flex";
        img.classList.remove("loaded");
        img.onload = function () { img.classList.add("loaded"); };
        img.onerror = function () { box.style.display = "none"; };
        img.src = q.img;
        img.alt = "Fragment";
    } else {
        box.style.display = "none";
        img.removeAttribute("src");
    }

    $("q-txt").innerHTML = q.q;

    const optBox = $("opt-box");
    optBox.innerHTML = "";
    q.options.forEach(function (opt, i) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "option-btn";
        b.textContent = opt;
        b.onclick = function () { chooseOption(i); };
        optBox.appendChild(b);
    });

    const hint = $("hint-box");
    hint.style.display = "none";
    $("next-btn").disabled = true;
    $("next-label").textContent = (current.idx === current.questions.length - 1) ? "See result" : "Next";

    const scroller = document.querySelector(".quiz-scroll-body");
    if (scroller) scroller.scrollTop = 0;
}

function chooseOption(i) {
    if (current.selected !== null) return;
    current.selected = i;

    const q = current.questions[current.idx];
    const right = (i === q.answer);
    const buttons = $("opt-box").children;

    for (let k = 0; k < buttons.length; k++) {
        if (k === q.answer) buttons[k].classList.add("correct");
        else if (k === i) buttons[k].classList.add("wrong");
        buttons[k].disabled = true;
    }

    $("hint-title").textContent = right ? "Correct" : "Not quite";
    $("hint-content").innerHTML = q.note;
    $("hint-box").style.display = "block";
    $("hint-box").style.borderColor = right ? "var(--correct-border)" : "var(--wrong-border)";
    $("hint-box").style.background = right ? "var(--correct-bg)" : "var(--wrong-bg)";

    current.answers.push({
        q: q,
        chosen: q.options[i],
        correct: right
    });

    $("next-btn").disabled = false;

    /* On a phone the feedback lands below the fold: scroll the question area
       to its end so the explanation is readable without hunting for it. */
    setTimeout(function () {
        const scroller = document.querySelector(".quiz-scroll-body");
        const hintEl = $("hint-box");
        if (hintEl && hintEl.scrollIntoView) {
            hintEl.scrollIntoView({ behavior: "smooth", block: "end" });
        } else if (scroller && scroller.scrollTo) {
            scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
        }
    }, 60);
}

function goNext() {
    if (current.selected === null) return;
    if (current.idx === current.questions.length - 1) {
        finishQuiz();
        return;
    }
    current.idx++;
    renderQuestion();
}

function finishQuiz() {
    const total = current.questions.length;
    const right = current.answers.filter(function (a) { return a.correct; }).length;
    const pct = Math.round((right / total) * 100);
    saveBest(current.key, pct);

    $("bar").style.width = "100%";

    const missed = current.answers.filter(function (a) { return !a.correct; });

    let heading, message;
    if (pct === 100) { heading = "Full marks"; message = "Every question right. That is the whole sheet."; }
    else if (pct >= 80) { heading = "Strong pass"; message = "You know the sheet well. Read the misses below and go again."; }
    else if (pct >= 50) { heading = "Getting there"; message = "Half or more is right. The misses below are what to fix."; }
    else { heading = "Needs another run"; message = "Go back to the sheet, then take the quiz again."; }

    let html = "";
    html += '<div class="score-card">';
    html += '<div class="score-ring"><span class="score-big">' + pct + "%</span></div>";
    html += '<div class="score-title">' + heading + "</div>";
    html += '<div class="score-sub">' + right + " of " + total + " correct</div>";
    html += '<div class="score-sub">' + message + "</div>";
    html += "</div>";

    if (missed.length) {
        html += '<div class="missed-block"><div class="missed-title">What you missed (' + missed.length + ')</div>';
        missed.forEach(function (a, i) {
            const plain = a.q.q.replace(/<[^>]+>/g, "");
            html += '<div class="missed-item">';
            html += '<div class="missed-num">' + (i + 1) + "</div>";
            html += '<div class="missed-body">';
            html += '<div class="missed-q">' + plain + "</div>";
            html += '<div class="missed-ans">Answer: <b>' + a.q.options[a.q.answer] + "</b></div>";
            if (a.q.note) html += '<div class="missed-note">' + a.q.note + "</div>";
            html += "</div></div>";
        });
        html += "</div>";
    } else {
        html += '<div class="missed-block"><div class="missed-title">Nothing missed</div></div>';
    }

    $("result-body").innerHTML = html;
    $("result-title").textContent = QUIZZES[current.key].title + " result";
    show("result-screen");

    if (pct >= 80 && typeof confetti === "function") {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.3 } });
    }
}

function exitQuiz() {
    const answered = current ? current.answers.length : 0;
    if (answered > 0) {
        const leave = window.confirm("Leave the quiz? Your progress in this run will be lost.");
        if (!leave) return;
    }
    goHome();
}

function goHome() {
    current = null;
    renderHome();
    show("home-screen");
}

function retryQuiz() {
    if (!current) { goHome(); return; }
    startQuiz(current.key);
}

/* --------------------------------------------------------------- keyboard */
document.addEventListener("keydown", function (e) {
    const quizScreen = $("quiz-screen");
    if (!quizScreen.classList.contains("active")) return;

    if (e.key >= "1" && e.key <= "4") {
        const i = parseInt(e.key, 10) - 1;
        const buttons = $("opt-box").children;
        if (buttons[i] && current && current.selected === null) chooseOption(i);
    } else if (e.key === "Enter" || e.key === " ") {
        if (current && current.selected !== null) {
            e.preventDefault();
            goNext();
        }
    }
});

/* ------------------------------------------------------------ name shimmer */
document.addEventListener("DOMContentLoaded", function () {
    const name = $("author-name");
    if (name) {
        name.addEventListener("click", function () {
            name.classList.add("flash-triggered");
            setTimeout(function () { name.classList.remove("flash-triggered"); }, 1100);
        });
    }
    renderHome();
});
