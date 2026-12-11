// ==========================================
// GLOBAL VARIABLES
// (shared across every format's file)
// ==========================================

let selectedSport = "";
let selectedFormat = "";

let selectedTournamentFormat = "";

let participants = [];


// ==========================================
// SPORT SELECTION
// ==========================================

function selectSport(sport) {

    selectedSport = sport;

    const formatSection =
        document.getElementById("format-section");

    const selectedSportHeading =
        document.getElementById("selected-sport");

    const formatOptions =
        document.getElementById("format-options");


    formatSection.classList.remove("hidden");


    if (sport === "badminton") {

        selectedSportHeading.textContent = "🏸 Badminton";

        formatOptions.innerHTML = `
            <button onclick="selectFormat('singles')">
                Singles (1v1)
            </button>

            <button onclick="selectFormat('doubles')">
                Doubles (2v2)
            </button>
        `;
    }


    else if (sport === "cricket") {

        selectedSportHeading.textContent = "🏏 Cricket";

        formatOptions.innerHTML = `
            <button onclick="selectFormat('team')">
                Team vs Team
            </button>
        `;
    }


    else if (sport === "football") {

        selectedSportHeading.textContent = "⚽ Football";

        formatOptions.innerHTML = `
            <button onclick="selectFormat('5v5')">
                5v5
            </button>

            <button onclick="selectFormat('7v7')">
                7v7
            </button>

            <button onclick="selectFormat('11v11')">
                11v11
            </button>
        `;
    }


    formatSection.scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// MATCH FORMAT SELECTION
// ==========================================

function selectFormat(format) {

    selectedFormat = format;

    const tournamentSection =
        document.getElementById("tournament-section");

    tournamentSection.classList.remove("hidden");

    tournamentSection.scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// TOURNAMENT FORM SUBMISSION
// ==========================================

document
    .getElementById("tournament-form")
    .addEventListener("submit", function(event) {

        event.preventDefault();


        const tournamentName =
            document.getElementById("tournament-name").value;

        const tournamentLevel =
            document.getElementById("tournament-level").value;

        const venue =
            document.getElementById("venue").value;

        const date =
            document.getElementById("tournament-date").value;

        const startTime =
            document.getElementById("start-time").value;


        console.log("Tournament Information:");
        console.log("Name:", tournamentName);
        console.log("Sport:", selectedSport);
        console.log("Format:", selectedFormat);
        console.log("Level:", tournamentLevel);
        console.log("Venue:", venue);
        console.log("Date:", date);
        console.log("Start Time:", startTime);


        showParticipantSection();
    });


// ==========================================
// SHOW PARTICIPANT SECTION
// ==========================================

function showParticipantSection() {

    const participantSection =
        document.getElementById("participant-section");

    const title =
        document.getElementById("participant-title");

    const label =
        document.getElementById("participant-count-label");


    participantSection.classList.remove("hidden");


    if (selectedFormat === "singles") {

        title.textContent = "👥 Players";

        label.textContent =
            "Number of players";
    }

    else {

        title.textContent = "👥 Teams";

        label.textContent =
            "Number of teams";
    }


    participantSection.scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// GENERATE PARTICIPANT INPUTS
// ==========================================

function generateParticipantInputs() {

    const count =
        parseInt(
            document.getElementById("participant-count").value
        );


    const container =
        document.getElementById("participant-inputs");


    const continueButton =
        document.getElementById("participant-continue");


    container.innerHTML = "";

    continueButton.classList.add("hidden");


    if (!count || count < 2) {

        alert("Please enter at least 2 participants.");

        return;
    }


    if (selectedFormat === "doubles") {

        generateDoublesTeams(
            count,
            container
        );
    }

    else {

        generateSingleParticipantInputs(
            count,
            container
        );
    }


    continueButton.classList.remove("hidden");
}


// ==========================================
// NORMAL PLAYER / TEAM INPUTS
// ==========================================

function generateSingleParticipantInputs(
    count,
    container
) {

    for (let i = 1; i <= count; i++) {

        const row =
            document.createElement("div");

        row.className =
            "participant-row";


        let placeholder;


        if (selectedSport === "badminton") {

            placeholder =
                `Enter player ${i} name`;
        }

        else {

            placeholder =
                `Enter team ${i} name`;
        }


        row.innerHTML = `
            <span class="participant-number">
                ${i}.
            </span>

            <input
                type="text"
                placeholder="${placeholder}"
                required
            >
        `;


        container.appendChild(row);
    }
}


// ==========================================
// BADMINTON DOUBLES TEAMS
// ==========================================

function generateDoublesTeams(
    count,
    container
) {

    for (let i = 1; i <= count; i++) {

        const team =
            document.createElement("div");

        team.className =
            "team-container";


        team.innerHTML = `
            <h3>Team ${i}</h3>

            <div class="team-player">

                <label>
                    Player 1
                </label>

                <input
                    type="text"
                    placeholder="Player 1 name"
                    required
                >

            </div>


            <div class="team-player">

                <label>
                    Player 2
                </label>

                <input
                    type="text"
                    placeholder="Player 2 name"
                    required
                >

            </div>
        `;


        container.appendChild(team);
    }
}


// ==========================================
// CONTINUE TO TOURNAMENT FORMAT
// ==========================================

function continueToTournamentFormat() {

    collectParticipants();


    if (participants.length < 2) {

        alert("Please enter at least 2 participants.");

        return;
    }


    console.log("Participants:", participants);


    const tournamentFormatSection =
        document.getElementById(
            "tournament-format-section"
        );


    tournamentFormatSection.classList.remove("hidden");


    tournamentFormatSection.scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// COLLECT PARTICIPANTS
// ==========================================

function collectParticipants() {

    participants = [];


    const container =
        document.getElementById("participant-inputs");


    // ======================================
    // DOUBLES
    // ======================================

    if (selectedFormat === "doubles") {

        const teams =
            container.querySelectorAll(".team-container");


        teams.forEach((team, index) => {

            const inputs =
                team.querySelectorAll("input");


            const player1 =
                inputs[0].value.trim();

            const player2 =
                inputs[1].value.trim();


            participants.push({
                id: index + 1,

                name:
                    player1 + " / " + player2
            });

        });
    }


    // ======================================
    // NORMAL PARTICIPANTS
    // ======================================

    else {

        const inputs =
            container.querySelectorAll(
                ".participant-row input"
            );


        inputs.forEach((input, index) => {

            participants.push({
                id: index + 1,

                name:
                    input.value.trim()
            });

        });
    }


    console.log(
        "Collected Participants:",
        participants
    );
}


// ==========================================
// TOURNAMENT FORMAT SELECTION
// (routes to the chosen format's own file:
//  knockout.js / league.js / group-knockout.js)
// ==========================================

function selectTournamentFormat(format) {

    selectedTournamentFormat = format;


    console.log(
        "Tournament Format:",
        selectedTournamentFormat
    );


    // Hide all knockout configuration sections
    // (league has no config sections yet)

    document
        .getElementById("knockout-section")
        .classList.add("hidden");


    document
        .getElementById("automatic-seeding-section")
        .classList.add("hidden");


    document
        .getElementById("manual-seeding-section")
        .classList.add("hidden");


    document
        .getElementById("no-seeding-section")
        .classList.add("hidden");


    // ======================================
    // STRAIGHT KNOCKOUT  -> js/knockout.js
    // ======================================

    if (format === "knockout") {

        const knockoutSection =
            document.getElementById(
                "knockout-section"
            );


        knockoutSection.classList.remove("hidden");


        knockoutSection.scrollIntoView({
            behavior: "smooth"
        });
    }


    // ======================================
    // LEAGUE / ROUND ROBIN  -> js/league.js
    // ======================================

    else if (format === "league") {

        showLeagueFormat();
    }


    // ======================================
    // GROUP + KNOCKOUT  -> js/group-knockout.js
    // ======================================

    else if (format === "group-knockout") {

        showGroupKnockoutConfiguration();
    }
}
function printTournamentFixtures() {
    window.print();
}
