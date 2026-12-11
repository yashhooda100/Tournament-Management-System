// ==========================================
// KNOCKOUT.JS
// ==========================================

let selectedSeedingMethod = "";

let participantRatings = [];
let generatedSeeds = [];


// ==========================================
// SEEDING METHOD SELECTION
// ==========================================

function selectSeedingMethod(method) {

    selectedSeedingMethod = method;

    console.log("Seeding Method:", method);

    // Hide all sections first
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
    // NO SEEDING
    // ======================================

    if (method === "none") {

        generateNoSeedingBracket();

    }


    // ======================================
    // MANUAL SEEDING
    // ======================================

    else if (method === "manual") {

        showManualSeeding();

    }


    // ======================================
    // AUTOMATIC SEEDING
    // ======================================

    else if (method === "automatic") {

        showAutomaticSeeding();

        document
            .getElementById("automatic-seeding-section")
            .scrollIntoView({
                behavior: "smooth"
            });
    }
}

// ==========================================
// MANUAL SEEDING
// ==========================================

function showManualSeeding() {

    const section =
        document.getElementById("manual-seeding-section");

    section.classList.remove("hidden");


    // Clear old content
    section.innerHTML = `

        <h3>📋 Manual Seeding</h3>

        <p>
            Choose the seed for each participant.
        </p>

        <div id="manual-seeding-list"></div>

        <button
            type="button"
            class="continue-button"
            onclick="generateManualSeeds()"
        >
            Generate Seeds →
        </button>

    `;


    const list =
        document.getElementById("manual-seeding-list");


    // Create one row for every participant
    participants.forEach(function(participant, index) {

        const row =
            document.createElement("div");

        row.className = "rating-row";


        // Create options 1 → number of participants
        let options = "";

        for (
            let seed = 1;
            seed <= participants.length;
            seed++
        ) {

            options += `
                <option value="${seed}">
                    Seed ${seed}
                </option>
            `;
        }


        row.innerHTML = `

            <strong>
                ${participant.name}
            </strong>

            <select
                id="manual-seed-${index}"
            >
                <option value="">
                    Choose Seed
                </option>

                ${options}

            </select>

        `;


        list.appendChild(row);

    });


    section.scrollIntoView({
        behavior: "smooth"
    });
}

// ==========================================
// GENERATE MANUAL SEEDS
// ==========================================

function generateManualSeeds() {

    generatedSeeds = [];

    const usedSeeds = [];


    // ======================================
    // CHECK EVERY PARTICIPANT
    // ======================================

    for (
        let i = 0;
        i < participants.length;
        i++
    ) {

        const select =
            document.getElementById(
                `manual-seed-${i}`
            );


        const seed =
            parseInt(select.value);


        // No seed selected
        if (!seed) {

            alert(
                "Please select a seed for every participant."
            );

            return;
        }


        // Duplicate seed
        if (usedSeeds.includes(seed)) {

            alert(
                "Two participants cannot have the same seed."
            );

            return;
        }


        usedSeeds.push(seed);


        generatedSeeds.push({

            seed: seed,

            id: participants[i].id,

            name: participants[i].name,

            strength: null

        });

    }


    // Sort by seed number
    generatedSeeds.sort(
        function(a, b) {

            return a.seed - b.seed;

        }
    );


    console.log(
        "Manual Seeds:",
        generatedSeeds
    );


    displayManualSeedingResults();
}

// ==========================================
// DISPLAY MANUAL SEEDING RESULTS
// ==========================================

function displayManualSeedingResults() {

    // Remove old results
    const oldResults =
        document.getElementById(
            "manual-seeding-results"
        );

    if (oldResults) {

        oldResults.remove();

    }


    const section =
        document.getElementById(
            "manual-seeding-section"
        );


    const results =
        document.createElement("div");


    results.id =
        "manual-seeding-results";


    results.innerHTML = `

        <hr>

        <h3>🏆 Seeding Results</h3>

        <p>
            Your manually selected seeds.
        </p>

    `;


    generatedSeeds.forEach(
        function(participant) {

            const row =
                document.createElement("div");


            row.className =
                "seed-result-row";


            row.innerHTML = `

                <strong>
                    Seed ${participant.seed}
                </strong>

                <span>
                    ${participant.name}
                </span>

            `;


            results.appendChild(row);

        }
    );


    // Generate bracket button
    const bracketButton =
        document.createElement("button");


    bracketButton.type =
        "button";


    bracketButton.className =
        "continue-button";


    bracketButton.textContent =
        "Generate Bracket →";


    bracketButton.onclick =
        generateKnockoutBracket;


    results.appendChild(
        bracketButton
    );


    section.appendChild(
        results
    );


    results.scrollIntoView({
        behavior: "smooth"
    });
}

// ==========================================
// AUTOMATIC SEEDING UI
// ==========================================

function showAutomaticSeeding() {

    const section =
        document.getElementById(
            "automatic-seeding-section"
        );


    const list =
        document.getElementById(
            "strength-rating-list"
        );


    section.classList.remove("hidden");


    list.innerHTML = "";


    participantRatings = [];


    participants.forEach((participant, index) => {

        participantRatings[index] = 1;


        const row =
            document.createElement("div");


        row.className =
            "rating-row";


        row.innerHTML = `

            <strong>
                ${participant.name}
            </strong>


            <div class="rating-buttons">

                <button
                    type="button"
                    onclick="setRating(${index}, 1)"
                    id="rating-${index}-1"
                >
                    1
                </button>

                <button
                    type="button"
                    onclick="setRating(${index}, 2)"
                    id="rating-${index}-2"
                >
                    2
                </button>

                <button
                    type="button"
                    onclick="setRating(${index}, 3)"
                    id="rating-${index}-3"
                >
                    3
                </button>

                <button
                    type="button"
                    onclick="setRating(${index}, 4)"
                    id="rating-${index}-4"
                >
                    4
                </button>

                <button
                    type="button"
                    onclick="setRating(${index}, 5)"
                    id="rating-${index}-5"
                >
                    5
                </button>

            </div>
        `;


        list.appendChild(row);


        // Initially select 1

        updateRatingButtons(index, 1);
    });
}

// ==========================================
// NO SEEDING
// ==========================================

function generateNoSeedingBracket() {

    if (participants.length < 2) {

        alert(
            "You need at least 2 participants."
        );

        return;
    }


    // Copy participants
    let shuffled =
        [...participants];


    // ======================================
    // RANDOM SHUFFLE
    // ======================================

    for (
        let i = shuffled.length - 1;
        i > 0;
        i--
    ) {

        const j =
            Math.floor(
                Math.random() * (i + 1)
            );


        [
            shuffled[i],
            shuffled[j]
        ] =
        [
            shuffled[j],
            shuffled[i]
        ];

    }


    // ======================================
    // ASSIGN RANDOM SEEDS
    // ======================================

    generatedSeeds =
        shuffled.map(
            function(participant, index) {

                return {

                    seed: index + 1,

                    id: participant.id,

                    name: participant.name,

                    strength: null

                };

            }
        );


    console.log(
        "Random Seeds:",
        generatedSeeds
    );


    // Directly generate bracket
    generateKnockoutBracket();
}

// ==========================================
// SET PARTICIPANT RATING
// ==========================================

function setRating(index, rating) {

    participantRatings[index] = rating;


    updateRatingButtons(
        index,
        rating
    );


    console.log(
        participants[index].name,
        "rating:",
        rating
    );
}


// ==========================================
// UPDATE RATING BUTTON VISUALS
// ==========================================

function updateRatingButtons(
    participantIndex,
    rating
) {

    for (let i = 1; i <= 5; i++) {

        const button =
            document.getElementById(
                `rating-${participantIndex}-${i}`
            );


        if (!button) {
            continue;
        }


        if (i === rating) {

            button.classList.add("selected");

        }

        else {

            button.classList.remove("selected");
        }
    }
}


// ==========================================
// GENERATE AUTOMATIC SEEDS
// ==========================================

function generateAutomaticSeeds() {

    if (participants.length === 0) {

        alert(
            "No participants found."
        );

        return;
    }


    // ======================================
    // CREATE PARTICIPANT + RATING OBJECTS
    // ======================================

    let rankedParticipants =
        participants.map(
            (participant, index) => {

                return {

                    id: participant.id,

                    name: participant.name,

                    strength:
                        participantRatings[index]

                };

            }
        );


    // ======================================
    // SORT STRONGEST → WEAKEST
    // ======================================

    rankedParticipants.sort(
        function(a, b) {

            return b.strength - a.strength;
        }
    );


    // ======================================
    // ASSIGN SEEDS
    // ======================================

    generatedSeeds =
        rankedParticipants.map(
            function(participant, index) {

                return {

                    seed: index + 1,

                    id: participant.id,

                    name: participant.name,

                    strength:
                        participant.strength

                };

            }
        );


    console.log(
        "Generated Seeds:",
        generatedSeeds
    );


    displaySeedingResults();
}


// ==========================================
// DISPLAY SEEDING RESULTS
// ==========================================

function displaySeedingResults() {

    // Remove old results if they exist

    const oldResults =
        document.getElementById(
            "seeding-results"
        );


    if (oldResults) {
        oldResults.remove();
    }


    const section =
        document.getElementById(
            "automatic-seeding-section"
        );


    const results =
        document.createElement("div");


    results.id =
        "seeding-results";


    results.innerHTML = `

        <hr>

        <h3>🏆 Seeding Results</h3>

        <p>
            Strongest participants receive the highest seeds.
        </p>

    `;


    generatedSeeds.forEach(
        function(participant) {

            const row =
                document.createElement("div");


            row.className =
                "seed-result-row";


            row.innerHTML = `

                <strong>
                    Seed ${participant.seed}
                </strong>

                <span>
                    ${participant.name}
                </span>

                <span>
                    Strength:
                    ${participant.strength}/5
                </span>

            `;


            results.appendChild(row);
        }
    );


    // ======================================
    // GENERATE BRACKET BUTTON
    // ======================================

    const bracketButton =
        document.createElement("button");


    bracketButton.type =
        "button";


    bracketButton.className =
        "continue-button";


    bracketButton.textContent =
        "Generate Bracket →";


    bracketButton.onclick =
        generateKnockoutBracket;


    results.appendChild(
        bracketButton
    );


    section.appendChild(
        results
    );


    results.scrollIntoView({
        behavior: "smooth"
    });
}


// ==========================================================
// VISUAL KNOCKOUT BRACKET
//
// Renders a Champions-League-style bracket tree: the field is
// split in half (left side / right side), each side collapses
// round by round toward the middle, and both sides meet at a
// single final match in the center. Works for any participant
// count — it pads up to the next power of two with byes, and a
// side's rounds are generated in a loop, so 30, 50, 200+
// entrants all "just work" without any hardcoded round count.
// ==========================================================

function generateKnockoutBracket() {

    if (generatedSeeds.length < 2) {
        alert("You need at least 2 participants.");
        return;
    }

    // Remove any previously rendered bracket
    const oldBracket = document.getElementById("knockout-bracket");
    if (oldBracket) {
        oldBracket.remove();
    }

    // Next power of two that fits every participant
    let bracketSize = 1;
    while (bracketSize < generatedSeeds.length) {
        bracketSize *= 2;
    }

    // Seeded slot order (1 vs 8, 4 vs 5, 2 vs 7, 3 vs 6, ...)
    const positions = createSeedPositions(bracketSize);

    const bracketParticipants = positions.map(function(seedNumber) {

        return generatedSeeds.find(function(participant) {
            return participant.seed === seedNumber;
        }) || null;

    });


    // ----- Build the DOM -----

    const bracketSection = document.createElement("div");
    bracketSection.id = "knockout-bracket";

    const header = document.createElement("div");
    header.className = "bracket-header";
    header.innerHTML = `
        <div class="bracket-trophy">🏆</div>
        <h2>Knockout Bracket</h2>
        <p>${generatedSeeds.length} participant${generatedSeeds.length === 1 ? "" : "s"} · Round of ${bracketSize}</p>
    `;
    bracketSection.appendChild(header);

    const scrollWrap = document.createElement("div");
    scrollWrap.className = "bracket-scroll";

    const board = document.createElement("div");
    board.className = "bracket-board";

    // SVG layer for the connector lines between matches
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.classList.add("bracket-connectors");
    board.appendChild(svg);

    if (bracketSize === 2) {

        // Just two participants — a single final, no side rounds
        board.classList.add("bracket-board-final-only");

        const center = document.createElement("div");
        center.className = "bracket-center";
        center.innerHTML = `<div class="final-title">FINAL</div>`;
        center.appendChild(
            buildFinalMatch(bracketParticipants[0], bracketParticipants[1])
        );

        board.appendChild(center);

    } else {

        const half = bracketSize / 2;

        const leftParticipants = bracketParticipants.slice(0, half);
        const rightParticipants = bracketParticipants.slice(half);

        const leftSide = document.createElement("div");
        leftSide.className = "bracket-side bracket-left";

        const leftRounds = document.createElement("div");
        leftRounds.className = "bracket-rounds";
        leftSide.appendChild(leftRounds);

        const rightSide = document.createElement("div");
        rightSide.className = "bracket-side bracket-right";

        const rightRounds = document.createElement("div");
        rightRounds.className = "bracket-rounds";
        rightSide.appendChild(rightRounds);

        const leftSemiId = buildSideRounds(leftRounds, leftParticipants, bracketSize, "left");
        const rightSemiId = buildSideRounds(rightRounds, rightParticipants, bracketSize, "right");

        const center = document.createElement("div");
        center.className = "bracket-center";
        center.innerHTML = `<div class="final-title">FINAL</div>`;

        const finalMatch = buildFinalMatch(null, null);
        finalMatch.dataset.matchId = "final";
        finalMatch.dataset.source1 = leftSemiId;
        finalMatch.dataset.source2 = rightSemiId;
        center.appendChild(finalMatch);

        board.appendChild(leftSide);
        board.appendChild(center);
        board.appendChild(rightSide);

        // Compute exact pixel widths instead of relying on the browser's
        // max-content grid sizing, which can behave inconsistently —
        // this also guarantees the whole bracket is actually reachable
        // by scrolling, with no "dead zone" on either side.
        const roundCount = Math.log2(bracketSize) - 1;
        const ROUND_WIDTH = 190;
        const ROUND_GAP = 20;
        const CENTER_WIDTH = 200;
        const COLUMN_GAP = 20;

        const sideWidth = (roundCount * ROUND_WIDTH) + ((roundCount - 1) * ROUND_GAP);
        const totalWidth = (sideWidth * 2) + CENTER_WIDTH + (COLUMN_GAP * 2);

        board.style.gridTemplateColumns = `${sideWidth}px ${CENTER_WIDTH}px ${sideWidth}px`;
        board.style.width = `${totalWidth}px`;
    }

    scrollWrap.appendChild(board);
    bracketSection.appendChild(scrollWrap);

    const knockoutSection = document.getElementById("knockout-section");
    knockoutSection.appendChild(bracketSection);

    bracketSection.scrollIntoView({ behavior: "smooth" });

    // Always open showing the start of the bracket rather than
    // wherever the browser happens to land by default
    scrollWrap.scrollLeft = 0;

    // Wait a frame so the browser has laid everything out before
    // we measure positions for the connector lines
    requestAnimationFrame(function() {
        drawBracketConnectors("knockout-bracket");
    });
}


// ==========================================
// BUILD ONE SIDE OF THE BRACKET (rounds only,
// up to and including that side's semifinal).
// Returns the match id of that side's last
// (semifinal) match, so the final can connect
// to it.
// ==========================================

function buildSideRounds(container, sideParticipants, bracketSize, side) {

    // Number of rounds this side plays before the final
    // (bracketSize=4 -> 1 round [semifinal], 16 -> 3, 32 -> 4, ...)
    const roundCount = Math.log2(bracketSize) - 1;

    // First round matches, built directly from the seeded slots
    let matches = [];

    for (let i = 0; i < sideParticipants.length; i += 2) {

        matches.push({
            id: `${side}-r0-m${i / 2}`,
            player1: sideParticipants[i],
            player2: sideParticipants[i + 1],
            sourceIds: null
        });
    }

    for (let round = 0; round < roundCount; round++) {

        const totalMatchesThisRound = bracketSize / Math.pow(2, round + 1);
        const roundLabel = getRoundLabel(totalMatchesThisRound);

        const roundEl = document.createElement("div");
        roundEl.className = "bracket-round";

        const title = document.createElement("h3");
        title.textContent = roundLabel;
        roundEl.appendChild(title);

        const matchesWrap = document.createElement("div");
        matchesWrap.className = "round-matches";
        roundEl.appendChild(matchesWrap);

        matches.forEach(function(match, index) {

            const matchBox = document.createElement("div");
            matchBox.className = "visual-match";
            matchBox.dataset.matchId = match.id;

            if (match.sourceIds) {
                matchBox.dataset.source1 = match.sourceIds[0];
                matchBox.dataset.source2 = match.sourceIds[1];
                matchBox.dataset.side = side;
            }

            const isPlaceholder = match.sourceIds !== null;

            matchBox.innerHTML = `
                <div class="visual-match-number">Match ${index + 1}</div>
                ${renderPlayerRow(match.player1, isPlaceholder)}
                ${renderPlayerRow(match.player2, isPlaceholder)}
            `;

            matchesWrap.appendChild(matchBox);
        });

        container.appendChild(roundEl);

        // Build the placeholder matches for the next round, unless
        // this was that side's last round (its semifinal)
        if (round < roundCount - 1) {

            const nextMatches = [];

            for (let i = 0; i < matches.length; i += 2) {

                nextMatches.push({
                    id: `${side}-r${round + 1}-m${i / 2}`,
                    player1: null,
                    player2: null,
                    sourceIds: [matches[i].id, matches[i + 1].id]
                });
            }

            matches = nextMatches;
        }
    }

    // matches now holds this side's single semifinal match
    return matches[0].id;
}


// ==========================================
// RENDER A SINGLE PLAYER ROW
// ==========================================

function renderPlayerRow(participant, isPlaceholder) {

    if (isPlaceholder) {
        return `<div class="visual-player tbd">TBD</div>`;
    }

    if (!participant) {
        return `<div class="visual-player bye">BYE</div>`;
    }

    return `<div class="visual-player">Seed ${participant.seed} · ${participant.name}</div>`;
}


// ==========================================
// BUILD THE FINAL MATCH CARD
// ==========================================

function buildFinalMatch(player1, player2) {

    const final = document.createElement("div");
    final.className = "final-match";

    final.innerHTML = `
        ${renderFinalPlayerRow(player1)}
        <div class="final-vs">VS</div>
        ${renderFinalPlayerRow(player2)}
    `;

    return final;
}

function renderFinalPlayerRow(participant) {

    if (!participant) {
        return `<div class="final-player tbd">TBD</div>`;
    }

    return `<div class="final-player">Seed ${participant.seed} · ${participant.name}</div>`;
}


// ==========================================
// (used by the "Generate Bracket →" button
// inside the No-Seeding panel in index.html)
// ==========================================

function generateRandomBracket() {
    generateNoSeedingBracket();
}
