const enterBtn = document.getElementById("enter-btn");
const confessionForm = document.getElementById("confession-form");
const confessionInput = document.getElementById("confession-input");
const statusMessage = document.getElementById("status-message");
const oracleButton = document.getElementById("oracle-button");
const oracleOutput = document.getElementById("oracle-output");
const tollScroll = document.getElementById("toll-scroll");//scrolling terms
const tollHint = document.getElementById("toll-hint");//finsih scrolling aka arrived to end
const agreeBtn = document.getElementById("agree-btn"); //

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
    }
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
        showStage("confession");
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