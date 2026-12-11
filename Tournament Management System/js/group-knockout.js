// ==========================================
// GROUP-KNOCKOUT.JS
// ==========================================

let groupConfiguration = {};
let generatedGroups = [];


// ==========================================
// OPEN GROUP CONFIGURATION
// ==========================================

function showGroupKnockoutConfiguration() {

    const section =
        document.getElementById(
            "group-knockout-section"
        );

    section.classList.remove("hidden");


    setupGroupConfiguration();


    section.scrollIntoView({
        behavior: "smooth"
    });
}
// ==========================================
// GROUP DISTRIBUTION
// ==========================================

function calculateGroupDistribution(
    participantCount,
    groupCount
) {

    const baseSize =
        Math.floor(
            participantCount / groupCount
        );


    const remainder =
        participantCount % groupCount;


    const groups = [];


    for (
        let i = 0;
        i < groupCount;
        i++
    ) {

        if (i < remainder) {

            groups.push(
                baseSize + 1
            );

        }

        else {

            groups.push(
                baseSize
            );
        }
    }


    return groups;
}
// ==========================================
// UPDATE GROUP DISTRIBUTION PREVIEW
// ==========================================

function updateGroupDistribution() {

    const groupCount =
        parseInt(
            document.getElementById(
                "number-of-groups"
            ).value
        );


    if (!groupCount) {
        return;
    }


    const distribution =
        calculateGroupDistribution(
            participants.length,
            groupCount
        );


    const preview =
        document.getElementById(
            "group-distribution-preview"
        );


    preview.innerHTML = `
        <h4>Group Distribution</h4>
    `;


    distribution.forEach(
        function(size, index) {

            const row =
                document.createElement("div");

            row.className =
                "group-preview-row";


            row.innerHTML = `
                <strong>
                    Group ${String.fromCharCode(65 + index)}
                </strong>

                <span>
                    ${size} teams
                </span>
            `;


            preview.appendChild(row);
        }
    );


    updateQualificationOptions(
        distribution
    );
}
// ==========================================
// QUALIFICATION OPTIONS
// ==========================================

function updateQualificationOptions(
    distribution
) {

    const select =
        document.getElementById(
            "qualifiers-per-group"
        );


    select.innerHTML = `
        <option value="">
            Select qualification
        </option>
    `;


    const smallestGroup =
        Math.min(...distribution);


    for (
        let i = 1;
        i <= smallestGroup;
        i++
    ) {

        const option =
            document.createElement("option");


        option.value = i;


        option.textContent =
            `Top ${i} from each group`;


        select.appendChild(option);
    }


    select.onchange =
        updateQualificationPreview;
}
// ==========================================
// QUALIFICATION PREVIEW
// ==========================================

function updateQualificationPreview() {

    const qualifiers =
        parseInt(
            document.getElementById(
                "qualifiers-per-group"
            ).value
        );


    const groupCount =
        parseInt(
            document.getElementById(
                "number-of-groups"
            ).value
        );


    const preview =
        document.getElementById(
            "qualification-preview"
        );


    if (!qualifiers) {

        preview.innerHTML = "";

        return;
    }


    const total =
        groupCount * qualifiers;


    preview.innerHTML = `
        <div class="qualification-box">

            <strong>
                ${total} teams will qualify
            </strong>

            <span>
                ${groupCount} groups ×
                ${qualifiers} qualifiers
            </span>

        </div>
    `;
}
// ==========================================
// GENERATE RECOMMENDATION
// ==========================================

function generateGroupRecommendation() {

    const count =
        participants.length;


    let bestSetup = null;


    for (
        let groups = 2;
        groups <= Math.min(count, 16);
        groups++
    ) {

        const distribution =
            calculateGroupDistribution(
                count,
                groups
            );


        const smallestGroup =
            Math.min(...distribution);


        for (
            let qualifiers = 1;
            qualifiers <= smallestGroup;
            qualifiers++
        ) {

            const totalQualifiers =
                groups * qualifiers;


            /*
                We prefer knockout sizes
                that are powers of two.

                4, 8, 16, 32, 64...
            */

            const nextPower =
                getNextPowerOfTwo(
                    totalQualifiers
                );


            const byes =
                nextPower -
                totalQualifiers;


            /*
                Score the setup.

                Fewer BYEs = better.
                Balanced groups = better.
            */

            const largestGroup =
                Math.max(...distribution);


            const balancePenalty =
                largestGroup -
                smallestGroup;


            const score =
                byes * 10 +
                balancePenalty * 3;


            if (
                bestSetup === null ||
                score < bestSetup.score
            ) {

                bestSetup = {

                    groups:
                        groups,

                    distribution:
                        distribution,

                    qualifiers:
                        qualifiers,

                    totalQualifiers:
                        totalQualifiers,

                    knockoutSize:
                        nextPower,

                    byes:
                        byes,

                    score:
                        score
                };
            }
        }
    }


    displayRecommendation(
        bestSetup
    );
}
// ==========================================
// DISPLAY RECOMMENDATION
// ==========================================

function displayRecommendation(
    setup
) {

    const container =
        document.getElementById(
            "recommended-group-content"
        );


    let distributionText = "";


    setup.distribution.forEach(
        function(size, index) {

            distributionText += `
                <div class="recommendation-row">

                    <span>
                        Group ${String.fromCharCode(65 + index)}
                    </span>

                    <strong>
                        ${size} teams
                    </strong>

                </div>
            `;
        }
    );


    container.innerHTML = `

        <div class="recommendation-summary">

            <p>
                <strong>
                    ${setup.groups} Groups
                </strong>
            </p>

            <p>
                ${setup.qualifiers}
                team${setup.qualifiers > 1 ? "s" : ""}
                qualify from each group.
            </p>

            <p>
                <strong>
                    ${setup.totalQualifiers}
                    teams
                </strong>
                advance to knockout.
            </p>

            <div class="recommendation-groups">

                ${distributionText}

            </div>

            <p class="recommendation-knockout">

                Knockout stage:
                <strong>
                    Round of ${setup.knockoutSize}
                </strong>

                ${
                    setup.byes > 0
                    ? `(${setup.byes} BYE${setup.byes > 1 ? "s" : ""})`
                    : "— No BYEs"
                }

            </p>

        </div>

    `;
}
// ==========================================
// SETUP GROUP CONFIGURATION
// ==========================================

function setupGroupConfiguration() {

    const groupSelect =
        document.getElementById("number-of-groups");

    const qualificationSelect =
        document.getElementById("qualifiers-per-group");


    if (!groupSelect || !qualificationSelect) {
        console.error("Group configuration elements not found.");
        return;
    }


    // Clear old options
    groupSelect.innerHTML = `
        <option value="">
            Select number of groups
        </option>
    `;


    // Create possible group counts
    const maxGroups =
        Math.min(participants.length, 16);


    for (
        let groups = 2;
        groups <= maxGroups;
        groups++
    ) {

        const option =
            document.createElement("option");

        option.value = groups;

        option.textContent =
            `${groups} Groups`;

        groupSelect.appendChild(option);
    }


    // When number of groups changes
    groupSelect.onchange =
        updateGroupDistribution;


    // Generate recommendation
    generateGroupRecommendation();
}


// ==========================================
// USE RECOMMENDED GROUP SETUP
// ==========================================

function useRecommendedGroupSetup() {

    const count =
        participants.length;


    let bestSetup =
        null;


    // Find the same recommendation
    // used by generateGroupRecommendation()

    for (
        let groups = 2;
        groups <= Math.min(count, 16);
        groups++
    ) {

        const distribution =
            calculateGroupDistribution(
                count,
                groups
            );


        const smallestGroup =
            Math.min(...distribution);


        for (
            let qualifiers = 1;
            qualifiers <= smallestGroup;
            qualifiers++
        ) {

            const totalQualifiers =
                groups * qualifiers;


            const knockoutSize =
                getNextPowerOfTwo(
                    totalQualifiers
                );


            const byes =
                knockoutSize -
                totalQualifiers;


            const largestGroup =
                Math.max(...distribution);


            const balancePenalty =
                largestGroup -
                smallestGroup;


            const score =
                byes * 10 +
                balancePenalty * 3;


            if (
                bestSetup === null ||
                score < bestSetup.score
            ) {

                bestSetup = {

                    groups:
                        groups,

                    distribution:
                        distribution,

                    qualifiers:
                        qualifiers,

                    totalQualifiers:
                        totalQualifiers,

                    knockoutSize:
                        knockoutSize,

                    byes:
                        byes,

                    score:
                        score

                };

            }

        }

    }


    groupConfiguration = {

        groups:
            bestSetup.groups,

        distribution:
            bestSetup.distribution,

        qualifiers:
            bestSetup.qualifiers,

        totalQualifiers:
            bestSetup.totalQualifiers,

        knockoutSize:
            bestSetup.knockoutSize,

        byes:
            bestSetup.byes

    };


    console.log(
        "Recommended Group Configuration:",
        groupConfiguration
    );


    generateGroupsFromConfiguration();
}


// ==========================================
// GENERATE GROUP CONFIGURATION
// (custom setup, not the recommendation)
// ==========================================

function generateGroupConfiguration() {

    const groupCount =
        parseInt(
            document.getElementById(
                "number-of-groups"
            ).value
        );


    const qualifiers =
        parseInt(
            document.getElementById(
                "qualifiers-per-group"
            ).value
        );


    if (!groupCount) {

        alert(
            "Please select the number of groups."
        );

        return;
    }


    if (!qualifiers) {

        alert(
            "Please select how many teams qualify from each group."
        );

        return;
    }


    const distribution =
        calculateGroupDistribution(
            participants.length,
            groupCount
        );


    const totalQualifiers =
        groupCount * qualifiers;


    const knockoutSize =
        getNextPowerOfTwo(
            totalQualifiers
        );


    const byes =
        knockoutSize -
        totalQualifiers;


    // ======================================
    // SAVE CONFIGURATION
    // ======================================

    groupConfiguration = {

        groups:
            groupCount,

        distribution:
            distribution,

        qualifiers:
            qualifiers,

        totalQualifiers:
            totalQualifiers,

        knockoutSize:
            knockoutSize,

        byes:
            byes

    };


    console.log(
        "Group Configuration:",
        groupConfiguration
    );


    // ======================================
    // GENERATE GROUPS
    // ======================================

    generateGroupsFromConfiguration();
}
// ==========================================
// CREATE GROUPS
// ==========================================

function generateGroupsFromConfiguration() {

    const groupCount =
        groupConfiguration.groups;

    const distribution =
        groupConfiguration.distribution;


    generatedGroups = [];


    let participantIndex = 0;


    for (
        let i = 0;
        i < groupCount;
        i++
    ) {

        const groupParticipants = [];


        for (
            let j = 0;
            j < distribution[i];
            j++
        ) {

            if (
                participantIndex <
                participants.length
            ) {

                groupParticipants.push(
                    participants[participantIndex]
                );

                participantIndex++;
            }
        }


        generatedGroups.push({

            name:
                `Group ${String.fromCharCode(65 + i)}`,

            participants:
                groupParticipants,

            qualifiers:
                groupConfiguration.qualifiers

        });
    }


    console.log(
        "Generated Groups:",
        generatedGroups
    );


    displayGroups();
}
// ==========================================
// DISPLAY GROUPS
// ==========================================

function displayGroups() {

    // Remove old display if it exists

    const oldDisplay =
        document.getElementById(
            "group-stage-display"
        );

    if (oldDisplay) {
        oldDisplay.remove();
    }


    const section =
        document.getElementById(
            "group-knockout-section"
        );


    const display =
        document.createElement("div");

    display.id =
        "group-stage-display";


    // ======================================
    // HEADER
    // ======================================

    display.innerHTML = `

        <div class="group-stage-header">

            <div class="group-trophy">
                🏆
            </div>

            <h2>
                Group Stage
            </h2>

            <p>
                ${generatedGroups.length}
                groups ·
                ${groupConfiguration.qualifiers}
                team${groupConfiguration.qualifiers > 1 ? "s" : ""}
                qualify from each group
            </p>

        </div>

        <div class="groups-container"></div>

    `;


    const container =
        display.querySelector(
            ".groups-container"
        );


    // ======================================
    // CREATE EACH GROUP
    // ======================================

    generatedGroups.forEach(
        function(group) {

            const card =
                document.createElement("div");

            card.className =
                "group-card";


            let participantHTML = "";


            group.participants.forEach(
                function(participant, index) {

                    participantHTML += `

                        <div class="group-participant">

                            <span class="group-participant-number">
                                ${index + 1}
                            </span>

                            <span class="group-participant-name">
                                ${participant.name}
                            </span>

                        </div>

                    `;
                }
            );


            card.innerHTML = `

                <div class="group-card-header">

                    <strong>
                        ${group.name}
                    </strong>

                    <span>
                        ${group.participants.length} teams
                    </span>

                </div>


                <div class="group-participants">

                    ${participantHTML}

                </div>


                <div class="group-qualification">

                    Top ${group.qualifiers}
                    qualify

                </div>

            `;


            container.appendChild(card);

        }
    );


    section.appendChild(display);


    display.scrollIntoView({
        behavior: "smooth"
    });


    // Now create the knockout preview
    generateGroupKnockoutPreview();
}
// ==========================================
// GROUP → KNOCKOUT PREVIEW
//
// Reuses the exact same bracket-tree engine as the straight
// knockout bracket (buildSideRounds-style rounds, TBD slots,
// SVG connector lines, exact pixel sizing) so this stage looks
// identical to the straight-knockout bracket. The only
// difference is what fills the very first round: instead of
// real seeded participants, each slot shows a qualifier label
// like "Group A Winner" / "Group B Runner-up" until the group
// stage results are entered.
// ==========================================

function generateGroupKnockoutPreview() {

    const oldPreview =
        document.getElementById(
            "group-knockout-preview"
        );

    if (oldPreview) {
        oldPreview.remove();
    }


    const display =
        document.getElementById(
            "group-stage-display"
        );


    if (!display) {
        return;
    }


    const preview =
        document.createElement("div");

    preview.id =
        "group-knockout-preview";


    preview.innerHTML = `

        <div class="group-knockout-preview-header">

            <div class="preview-trophy">
                🥊
            </div>

            <h2>
                Knockout Stage
            </h2>

            <p>
                Qualified positions will be filled
                after the group stage.
            </p>

        </div>

        <div id="group-bracket-container"></div>

    `;


    display.appendChild(preview);


    buildGroupKnockoutBracket();
}
// ==========================================
// BUILD QUALIFIER SLOT LABELS
//
// Builds one label per qualifying position, ordered so that
// seeding keeps a group's own qualifiers apart in the bracket.
//
// Instead of listing labels group-by-group (which put "Group A
// Winner" right next to "Group A Runner-up" and made them face
// each other in Match 1), this builds them in TIERS:
// all 1st-place finishers first (the strongest seeds), then all
// 2nd-place finishers, then all 3rd-place, and so on.
//
// Each label in that tiered list is then given a seed number
// (1 = strongest) and run through createSeedPositions() — the
// SAME seeded-bracket algorithm the straight-knockout bracket
// already uses (1 vs lowest seed, 2 vs second-lowest, ...).
// That's what actually keeps a group's winner away from its own
// runner-up, and matches strong qualifiers against weaker ones
// from other groups, e.g. for 2 groups / top 2 qualify:
//
//   Seeds: 1=A Winner, 2=B Winner, 3=A Runner-up, 4=B Runner-up
//   Bracket slot order (createSeedPositions(4)): 1, 4, 2, 3
//   -> Match 1: A Winner   vs B Runner-up
//   -> Match 2: B Winner   vs A Runner-up
//
// padded with "BYE" up to the next power of two.
// ==========================================

function buildQualifierSlots() {

    // Highest number of qualifiers any single group sends —
    // determines how many tiers ("Winner", "Runner-up", ...) exist.
    const maxQualifiers =
        Math.max(
            ...generatedGroups.map(function(group) {
                return group.qualifiers;
            })
        );


    // Build the tiered label list: all position-1 finishers first,
    // then all position-2 finishers, etc.
    const tieredLabels = [];

    for (
        let position = 1;
        position <= maxQualifiers;
        position++
    ) {

        generatedGroups.forEach(function(group) {

            // This group doesn't send a qualifier at this position
            if (position > group.qualifiers) {
                return;
            }

            if (position === 1) {
                tieredLabels.push(`${group.name} Winner`);
            }
            else if (position === 2) {
                tieredLabels.push(`${group.name} Runner-up`);
            }
            else {
                tieredLabels.push(`${group.name} Position ${position}`);
            }

        });
    }


    const bracketSize =
        getNextPowerOfTwo(tieredLabels.length);

    while (tieredLabels.length < bracketSize) {
        tieredLabels.push("BYE");
    }


    // Assign seed numbers based on tier order (1 = strongest,
    // i.e. first-place finishers), then arrange them into bracket
    // slots using the same seeded-position algorithm as the
    // straight-knockout bracket.
    const seededLabels =
        tieredLabels.map(function(label, index) {

            if (label === "BYE") {
                return "BYE";
            }

            const seed = index + 1;

            return `Seed ${seed} · ${label}`;
        });

    const positions =
        createSeedPositions(bracketSize);

    return positions.map(function(seedNumber) {
        return seededLabels[seedNumber - 1];
    });
}


// ==========================================
// BUILD GROUP KNOCKOUT BRACKET
//
// Mirrors generateKnockoutBracket() in js/knockout.js exactly
// — same classes, same layout math, same connector-drawing
// pass — but seeds round 1 with qualifier label strings
// instead of participant objects.
// ==========================================

function buildGroupKnockoutBracket() {

    const container =
        document.getElementById("group-bracket-container");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    const qualifierSlots = buildQualifierSlots();
    const bracketSize = qualifierSlots.length;

    const bracketSection = document.createElement("div");
    bracketSection.id = "group-knockout-bracket";

    const header = document.createElement("div");
    header.className = "bracket-header";
    header.innerHTML = `
        <div class="bracket-trophy">🥊</div>
        <h2>Knockout Bracket</h2>
        <p>${groupConfiguration.totalQualifiers} qualifier${groupConfiguration.totalQualifiers === 1 ? "" : "s"} · Round of ${bracketSize}</p>
    `;
    bracketSection.appendChild(header);

    const scrollWrap = document.createElement("div");
    scrollWrap.className = "bracket-scroll";

    const board = document.createElement("div");
    board.className = "bracket-board";

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.classList.add("bracket-connectors");
    board.appendChild(svg);

    if (bracketSize === 2) {

        board.classList.add("bracket-board-final-only");

        const center = document.createElement("div");
        center.className = "bracket-center";
        center.innerHTML = `<div class="final-title">FINAL</div>`;
        center.appendChild(
            buildGroupFinalMatch(qualifierSlots[0], qualifierSlots[1])
        );

        board.appendChild(center);

    } else {

        const half = bracketSize / 2;

        const leftSlots = qualifierSlots.slice(0, half);
        const rightSlots = qualifierSlots.slice(half);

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

        const leftSemiId = buildGroupSideRounds(leftRounds, leftSlots, bracketSize, "left");
        const rightSemiId = buildGroupSideRounds(rightRounds, rightSlots, bracketSize, "right");

        const center = document.createElement("div");
        center.className = "bracket-center";
        center.innerHTML = `<div class="final-title">FINAL</div>`;

        const finalMatch = buildGroupFinalMatch(null, null);
        finalMatch.dataset.matchId = "gk-final";
        finalMatch.dataset.source1 = leftSemiId;
        finalMatch.dataset.source2 = rightSemiId;
        center.appendChild(finalMatch);

        board.appendChild(leftSide);
        board.appendChild(center);
        board.appendChild(rightSide);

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

    container.appendChild(bracketSection);

    scrollWrap.scrollLeft = 0;

    requestAnimationFrame(function() {
        drawBracketConnectors("group-knockout-bracket");
    });
}


// ==========================================
// BUILD ONE SIDE OF THE GROUP-KNOCKOUT BRACKET
//
// Identical structure/classes to buildSideRounds() in
// js/knockout.js, except round 0 slots are qualifier label
// strings (e.g. "Group A Winner") instead of participant
// objects. Every later round still renders as TBD, exactly
// like the straight-knockout bracket, since those matches
// genuinely aren't decided yet.
// ==========================================

function buildGroupSideRounds(container, sideSlots, bracketSize, side) {

    const roundCount = Math.log2(bracketSize) - 1;

    let matches = [];

    for (let i = 0; i < sideSlots.length; i += 2) {

        matches.push({
            id: `gk-${side}-r0-m${i / 2}`,
            slot1: sideSlots[i],
            slot2: sideSlots[i + 1],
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

            const isPlaceholderRound = match.sourceIds !== null;

            let row1;
            let row2;

            if (isPlaceholderRound) {
                row1 = `<div class="visual-player tbd">TBD</div>`;
                row2 = `<div class="visual-player tbd">TBD</div>`;
            } else {
                row1 = renderQualifierRow(match.slot1);
                row2 = renderQualifierRow(match.slot2);
            }

            matchBox.innerHTML = `
                <div class="visual-match-number">Match ${index + 1}</div>
                ${row1}
                ${row2}
            `;

            matchesWrap.appendChild(matchBox);
        });

        container.appendChild(roundEl);

        if (round < roundCount - 1) {

            const nextMatches = [];

            for (let i = 0; i < matches.length; i += 2) {

                nextMatches.push({
                    id: `gk-${side}-r${round + 1}-m${i / 2}`,
                    slot1: null,
                    slot2: null,
                    sourceIds: [matches[i].id, matches[i + 1].id]
                });
            }

            matches = nextMatches;
        }
    }

    return matches[0].id;
}


// ==========================================
// RENDER A QUALIFIER SLOT ROW
// ("Group A Winner", "Group B Runner-up", or BYE)
// ==========================================

function renderQualifierRow(label) {

    if (label === "BYE") {
        return `<div class="visual-player bye">BYE</div>`;
    }

    return `<div class="visual-player qualifier-slot">${label}</div>`;
}


// ==========================================
// BUILD THE GROUP-KNOCKOUT FINAL MATCH CARD
// ==========================================

function buildGroupFinalMatch(label1, label2) {

    const final = document.createElement("div");
    final.className = "final-match";

    final.innerHTML = `
        ${renderGroupFinalPlayerRow(label1)}
        <div class="final-vs">VS</div>
        ${renderGroupFinalPlayerRow(label2)}
    `;

    return final;
}

function renderGroupFinalPlayerRow(label) {

    if (!label || label === "BYE") {
        return `<div class="final-player tbd">${label === "BYE" ? "BYE" : "TBD"}</div>`;
    }

    return `<div class="final-player">${label}</div>`;
}
