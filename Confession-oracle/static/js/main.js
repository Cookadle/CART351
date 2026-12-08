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

//stage get put into list
const stages = document.querySelectorAll(".stage");

//stage switch
function showStage(name) {
    stages.forEach((stage) => {

        stage.classList.toggle("active", stage.id === "stage-" + name);
    });
}

//secret data 
const collected = {
    toll: {
        time_spent_ms: 0,
        scroll_events: 0,
        scrolled_up: 0
    },
    offerings: []
};

let tollStartTime = null;

// enter button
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
        //clculate total milliseconds spent on terms
        collected.toll.time_spent_ms = Date.now() - tollStartTime;
        console.log("Secret data:", collected);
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
                body: JSON.stringify({ text }),
            });
            //parse data
            const data = await response.json();

            //confession saved and okay 
            if (response.status === 201) {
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
            //fetch confession
            const response = await fetch("/oracle");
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

    //save answer n hesitation time
    collected.offerings.push({
      question: offeringQuestions[currentOffering],
      answer: answer,
      hesitation_ms: Date.now() - offeringStartTime
    });

    currentOffering++;

    if (currentOffering < offeringQuestions.length) {
      showOffering();
    } else {
      console.log("Hidden data so far:", collected);
      showStage("confession");
    }
  });
  offeringInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      offeringBtn.click();
    }
  });
}