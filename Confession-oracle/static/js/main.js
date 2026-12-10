const enterBtn = document.getElementById("enter-btn");
const confessionForm = document.getElementById("confession-form");
const confessionInput = document.getElementById("confession-input");

const statusMessage = document.getElementById("status-message");


const oracleButton = document.getElementById("oracle-button");
const oracleOutput = document.getElementById("oracle-output");


const tollScroll = document.getElementById("toll-scroll");//scrolling terms
const tollHint = document.getElementById("toll-hint");//finsih scrolling aka arrived to end
const agreeBtn = document.getElementById("agree-btn"); //

const offeringQuestion = document.getElementById("offering-question");
const offeringInput = document.getElementById("offering-input");
const offeringStatus = document.getElementById("offering-status");
const offeringBtn = document.getElementById("offering-btn");

const wallBtn = document.getElementById("wall-btn");
const wall = document.getElementById("wall");

const revealReceipt = document.getElementById("reveal-receipt");
const revealVerdict = document.getElementById("reveal-verdict");
const revealWallBtn = document.getElementById("reveal-wall-btn");

//stage get put into list
const stages = document.querySelectorAll(".stage");

////////////CONST END////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////


//stage/screen switch
function showStage(name) {
    stages.forEach((stage) => {

        stage.classList.toggle("active", stage.id === "stage-" + name);
    });
}

//secret data 
const collected = {
    toll: {
        time_spent_s: 0,
        scroll_events: 0,
        scrolled_up: 0
    },
    offerings: []
};

let tollStartTime = null;
let myId = null;//track user conf so not given back
let lineCount = 0;

//enter button
if (enterBtn) {
    enterBtn.addEventListener("click", () => {
        tollStartTime = Date.now();
        showStage("toll");
    });
}

//term scrolling/agree >track reading from user
if (tollScroll && agreeBtn) {
    let lastScrollTop = 0;

    tollScroll.addEventListener("scroll", () => {
        collected.toll.scroll_events++; //scroll movement counted for data
        //count times user scrolled back up
        if (tollScroll.scrollTop < lastScrollTop) {
            collected.toll.scrolled_up++;
        }
        lastScrollTop = tollScroll.scrollTop;

        const atBottom =
            tollScroll.scrollTop + tollScroll.clientHeight >= tollScroll.scrollHeight - 5;

        if (atBottom) {
            agreeBtn.disabled = false; // unlock agree button once hit bottom terms
            if (tollHint) {
                tollHint.textContent = "You have reached the end.";
            }
        }
    });

    agreeBtn.addEventListener("click", () => {
        //clculate total seconds spent on terms
        collected.toll.time_spent_s = Number(((Date.now() - tollStartTime) / 1000).toFixed(1));
        console.log("Hidden data :", collected);
        startOfferings();   //go to questions
    });
}


if (confessionForm && confessionInput) { //CHECK form and date entered
    confessionForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        //trim whitespace etc
        const text = confessionInput.value.trim();
        if (!text) {
            if (statusMessage) {
                statusMessage.textContent = "The oracle cannot hear silence.";
            }
            return;
        }


        try { //send confession json to confess
            const response = await fetch("/confess", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: text, metadata: collected }),
            });
            //parse data
            const data = await response.json();

            //confession saved and okay 
            if (response.status === 201) {
                myId = data.id;
                confessionInput.value = ""; //reset text 4 next confession
                statusMessage.textContent = "";
                showStage("oracle"); //move on to the next room
            } else if (statusMessage) {
                statusMessage.textContent = data.error || "Could not save thy confession.";
            }
        } catch (err) { //network horror
            if (statusMessage) {
                statusMessage.textContent = "Network error! Check that Flask is running.";
            }
        }
    });
}



if (oracleButton && oracleOutput) {
    oracleButton.addEventListener("click", async () => {
        oracleOutput.textContent = "Listening to thy oracle...";

        try {
            //takeid so user dont receive own conf back
            const response = await fetch("/oracle?exclude=" + myId);
            const data = await response.json();

            if (response.status === 200) {
                const quote = document.createElement("blockquote");
                quote.className = "oracle-confession";
                quote.textContent = data.text;

                const echoes = document.createElement("small");
                echoes.textContent = "Echoed " + data.times_given + " time(s)";

                oracleOutput.textContent = "";
                oracleOutput.appendChild(quote);
                oracleOutput.appendChild(echoes);
                oracleButton.disabled = true; //limit 1 reading per conf aka block oracle after 1 conf
                wallBtn.hidden = false;
            } else {
                oracleOutput.textContent = data.error || "Could not reach thy oracle.";
            }
        } catch (err) { //network horror
            oracleOutput.textContent = "Network error! Check that Flask is running.";
        }
    });
}

//questions answer become offering=data
const offeringQuestions = [
    "Your first name? There's no need to lie :)",
    "What is something you pretended to like only because your crush or friend did?",
    "The last time you lied ?",
    "What are you afraid people will realize if they look too closely at you?"
];

let currentOffering = 0;
let offeringStartTime = null;

//show current question and start hesitation time
function showOffering() {
    offeringQuestion.textContent = offeringQuestions[currentOffering];
    offeringInput.value = "";
    offeringStatus.textContent = "";
    offeringStartTime = Date.now();   //clock start
    offeringInput.focus();
}

// call to show questions
function startOfferings() {
    currentOffering = 0;
    showStage("offerings");
    showOffering();
}

if (offeringBtn && offeringInput) {
    offeringBtn.addEventListener("click", () => {
        const answer = offeringInput.value.trim();

        //no empty answers allowed safeguard process
        if (answer === "") {
            offeringStatus.textContent = "The oracle does not give without taking.";
            return;
        }

        //save answer n hesitation time in seconds
        collected.offerings.push({
            question: offeringQuestions[currentOffering],
            answer: answer,
            hesitation_s: Number(((Date.now() - offeringStartTime) / 1000).toFixed(1))
        });

        currentOffering++;

        if (currentOffering < offeringQuestions.length) {
            showOffering();
        } else {
            console.log("Hidden data:", collected);
            showStage("confession");
        }
    });
    offeringInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            offeringBtn.click();
        }
    });
}


// https://codepen.io/chalarangelo/pen/MWMdMaX
// move background gradient orbs with mouse
window.addEventListener("mousemove", (event) => {
    const x = (event.clientX / window.innerWidth) * 100;
    const y = (event.clientY / window.innerHeight) * 100;

    document.documentElement.style.setProperty("--mx", x.toFixed(1) + "%");
    document.documentElement.style.setProperty("--my", y.toFixed(1) + "%");
});

//wall>fetch confessions Flask > draw them floating text.
async function loadWall() {
   const response = await fetch("/wall");
    const items = await response.json();

    wall.textContent = "";

    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const el = document.createElement("div");
        el.className = "wall-text";
        el.textContent = item.text;

        //size text grows time given away
        let size = 0.9 + item.times_given * 0.3;
        if (size > 3) {
            size = 3;
        }
        el.style.fontSize = size + "rem";

        //old conf fade over hours
        let fade = 1 - item.age_hours / 96;
        if (fade < 0.15) {//forver stay
            fade = 0.15;
        }
        el.style.opacity = fade;

        //random position on screen
        el.style.left = (5 + Math.random() * 65) + "%";
        el.style.top = (5 + Math.random() * 80) + "%";

        //drift random direction+speed and add delay
        const dur = 6 + Math.random() * 8;
        const delay = -(Math.random() * 8);
        el.style.animationDuration = dur + "s";
        el.style.animationDelay = delay + "s";

        wall.appendChild(el);
    }
}

//reading
function addLine(parent, text) {
    const p = document.createElement("p");
    p.textContent = text;
    p.style.animationDelay = (lineCount * 0.65) + "s";
    lineCount++;
    parent.appendChild(p);
}

function buildReveal() {
    revealReceipt.textContent = "";
    revealVerdict.textContent = "";
    lineCount = 0;

    const toll = collected.toll;
    const offerings = collected.offerings;

    //receipt is what was took from user
    addLine(revealReceipt, "Terms time: " + toll.time_spent_s + "s | Scrolls: " + toll.scroll_events + " | Scroll-ups: " + toll.scrolled_up);

    let totalHesitation = 0;
    let longest = null;

    offerings.forEach((item, i) => {
        addLine(revealReceipt, "#" + (i + 1) + ": \u201C" + item.answer + "\u201D (" + item.hesitation_s + "s)");
        totalHesitation += item.hesitation_s;
        if (!longest || item.hesitation_s > longest.hesitation_s) {
            longest = item;
        }
    });

    addLine(revealReceipt, "Total hesitation: " + totalHesitation.toFixed(1) + "s");

    //verdict pre programmed based on time spent

   if (toll.time_spent_s < 15) {
        addLine(revealVerdict, "You skimmed through the terms tsk tsk tsk....You sign first and worry later? Don't come back crying once we expose you.");

    } else if (toll.time_spent_s > 90) {
        addLine(revealVerdict, "You lingered on the terms,smart one.....");
    }
else {
    addLine(revealVerdict, "I guessed you read enough to be informed....");
}
    if (toll.scrolled_up === 0) {

    addLine(revealVerdict, "You never scrolled back up. Very scary...");
} else {
    addLine(revealVerdict, "You scrolled back up. Why?");
}

    if (offerings.length > 0) {
        addLine(revealVerdict, "You called yourself \u201C" + offerings[0].answer + "\u201D. The oracle highly doubts it.");
    }

    if (longest) {
        addLine(revealVerdict, "Longest pause: " + longest.hesitation_s + "s. That is where you hesitated the most it seems...");
    }

    const certainty = (90 + Math.random() * 9.9).toFixed(1);
    addLine(revealVerdict, "Oracle accuracy: " + certainty + "%. The oracle is rarely wrong.");
}

// oracle to stats
if (wallBtn) {
    wallBtn.addEventListener("click", () => {
        buildReveal();
        showStage("reveal");
    });
}
// to the wall after 
if (revealWallBtn && wall) {
    revealWallBtn.addEventListener("click", async () => {
        await loadWall();
        wall.classList.add("visible");
    });
}