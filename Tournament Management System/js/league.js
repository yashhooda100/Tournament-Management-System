// ==========================================
// LEAGUE / ROUND ROBIN
// ==========================================

// Stores the generated league fixtures
let leagueFixtures = [];

// Stores the current league settings
let leagueSettings = {
    matchesPerOpponent: 1
};


// ==========================================
// SHOW LEAGUE FORMAT
// ==========================================

function showLeagueFormat() {

    const leagueSection = document.getElementById("league-section");

    if (!leagueSection) {
        console.error("League section not found.");
        return;
    }

    leagueSection.classList.remove("hidden");

    // Make sure old generated fixtures are cleared
    const fixtureContainer = document.getElementById("league-fixtures");

    if (fixtureContainer) {
        fixtureContainer.innerHTML = "";
    }

    const standingsContainer = document.getElementById("league-standings");

    if (standingsContainer) {
        standingsContainer.innerHTML = "";
    }

    // Scroll to League section
    leagueSection.scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================
// GENERATE LEAGUE
// ==========================================

function generateLeague() {

    const matchesPerOpponent =
        parseInt(document.getElementById("league-matches").value);

    if (!participants || participants.length < 2) {
        alert("At least 2 participants are required.");
        return;
    }

    leagueSettings.matchesPerOpponent = matchesPerOpponent;

    leagueFixtures = generateRoundRobinFixtures(
        participants,
        matchesPerOpponent
    );

    renderLeagueFixtures();
    renderLeagueStandings();

    document.getElementById("league-results").classList.remove("hidden");

    document.getElementById("league-results").scrollIntoView({
        behavior: "smooth"
    });
}
// ==========================================
// GET PARTICIPANT NAME
// ==========================================

function getLeagueParticipantName(participant) {

    if (participant === "BYE") {
        return "BYE";
    }

    // If participant is already a string
    if (typeof participant === "string") {
        return participant;
    }

    // Participant is an object
    return participant.name;
}

// ==========================================
// ROUND ROBIN FIXTURE GENERATOR
// ==========================================

function generateRoundRobinFixtures(players, matchesPerOpponent) {

    let teams = [...players];

    // If odd number of participants,
    // add a BYE.
    if (teams.length % 2 !== 0) {
        teams.push("BYE");
    }

    const numberOfTeams = teams.length;

    // Number of rounds for single round robin
    const rounds = numberOfTeams - 1;

    // Matches in each round
    const matchesPerRound = numberOfTeams / 2;

    let fixtures = [];

    // Circle method
    let rotation = [...teams];

    for (let round = 1; round <= rounds; round++) {

        let roundMatches = [];

        for (let i = 0; i < matchesPerRound; i++) {

            const team1 = rotation[i];
            const team2 = rotation[numberOfTeams - 1 - i];

            // Ignore BYE matches
            if (team1 !== "BYE" && team2 !== "BYE") {

                roundMatches.push({
                    round: round,
                    participant1: team1,
                    participant2: team2,
                    played: false,
                    score1: null,
                    score2: null
                });

            }
        }

        fixtures.push({
            round: round,
            matches: roundMatches
        });

        // Rotate everything except first participant
        rotation = [
            rotation[0],
            rotation[numberOfTeams - 1],
            ...rotation.slice(1, numberOfTeams - 1)
        ];
    }


    // --------------------------------------
    // DOUBLE ROUND ROBIN
    // --------------------------------------

    if (matchesPerOpponent === 2) {

        const secondHalf = fixtures.map(roundData => {

            return {
                round: roundData.round + rounds,
                matches: roundData.matches.map(match => {

                    return {
                        round: roundData.round + rounds,
                        participant1: match.participant2,
                        participant2: match.participant1,
                        played: false,
                        score1: null,
                        score2: null
                    };

                })
            };

        });

        fixtures = [...fixtures, ...secondHalf];
    }

    return fixtures;
}


// ==========================================
// RENDER FIXTURES
// ==========================================

function renderLeagueFixtures() {

    const container = document.getElementById("league-fixtures");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (leagueFixtures.length === 0) {

        container.innerHTML = `
            <p class="league-empty">
                No fixtures generated.
            </p>
        `;

        return;
    }


    leagueFixtures.forEach(roundData => {

        const roundCard = document.createElement("div");

        roundCard.className = "league-round";

        let matchesHTML = "";

        roundData.matches.forEach((match, index) => {

            matchesHTML += `
                <div class="league-match">

                    <span class="match-number">
                        Match ${index + 1}
                    </span>

                    <div class="league-teams">

                        <span>
                            ${escapeLeagueHTML(getLeagueParticipantName(match.participant1))}
                        </span>

                        <strong>VS</strong>

                        <span>
                            ${escapeLeagueHTML(getLeagueParticipantName(match.participant1))}
                        </span>

                    </div>

                </div>
            `;
        });


        roundCard.innerHTML = `

            <div class="league-round-header">
                <h3>Round ${roundData.round}</h3>

                <span>
                    ${roundData.matches.length}
                    ${roundData.matches.length === 1 ? "match" : "matches"}
                </span>
            </div>

            <div class="league-round-matches">
                ${matchesHTML}
            </div>

        `;

        container.appendChild(roundCard);

    });
}


// ==========================================
// INITIAL STANDINGS
// ==========================================

function renderLeagueStandings() {

    const container = document.getElementById("league-standings");

    if (!container) {
        return;
    }

    container.innerHTML = "";


    let standings = participants.map((participant, index) => {

        return {
            position: index + 1,
            participant: participant,
            played: 0,
            won: 0,
            drawn: 0,
            lost: 0,
            points: 0
        };

    });


    let tableHTML = `

        <table class="standings-table">

            <thead>

                <tr>
                    <th>#</th>
                    <th>Participant</th>
                    <th>P</th>
                    <th>W</th>
                    <th>D</th>
                    <th>L</th>
                    <th>Pts</th>
                </tr>

            </thead>

            <tbody>
    `;


    standings.forEach(team => {

        tableHTML += `

            <tr>

                <td>${team.position}</td>

                <td class="standing-name">
                    ${escapeLeagueHTML(getLeagueParticipantName(team.participant))}
                </td>

                <td>${team.played}</td>

                <td>${team.won}</td>

                <td>${team.drawn}</td>

                <td>${team.lost}</td>

                <td><strong>${team.points}</strong></td>

            </tr>

        `;

    });


    tableHTML += `

            </tbody>

        </table>

    `;


    container.innerHTML = tableHTML;
}


// ==========================================
// HTML ESCAPE HELPER
// ==========================================

function escapeLeagueHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}