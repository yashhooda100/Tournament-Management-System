// ==========================================================
// BRACKET-SHARED.JS
//
// Generic helpers used to build/draw a Champions-League-style
// bracket tree. Both js/knockout.js (real participants) and
// js/group-knockout.js (qualifier label slots) build their
// bracket DOM using the same conventions (.visual-match,
// data-match-id, data-source1/2, data-side, .final-match), and
// then hand off to drawBracketConnectors() here to draw the
// SVG lines between matches. Keeping this format-agnostic here
// means both bracket types always stay visually identical.
// ==========================================================


/* ==========================================
   CREATE SEED POSITIONS
========================================== */
//
// Example for 8 players:
//
// 1 vs 8
// 4 vs 5
// 2 vs 7
// 3 vs 6
//
// This helps strong seeds stay apart.
// ==========================================

function createSeedPositions(size) {

    if (size === 2) {
        return [1, 2];
    }

    let positions = [1, 2];

    while (positions.length < size) {

        const newPositions = [];
        const currentSize = positions.length * 2;

        positions.forEach(function(seed) {

            newPositions.push(seed);
            newPositions.push(currentSize + 1 - seed);

        });

        positions = newPositions;
    }

    return positions;
}


// ==========================================
// NEXT POWER OF TWO
// ==========================================

function getNextPowerOfTwo(number) {

    let power = 1;


    while (power < number) {

        power *= 2;
    }


    return power;
}


// ==========================================
// ROUND LABELS
// ==========================================

function getRoundLabel(totalMatchesInRound) {

    if (totalMatchesInRound === 1) {
        return "FINAL";
    }

    if (totalMatchesInRound === 2) {
        return "SEMI-FINALS";
    }

    if (totalMatchesInRound === 4) {
        return "QUARTER-FINALS";
    }

    return `ROUND OF ${totalMatchesInRound * 2}`;
}


/* ==========================================
   DRAW BRACKET CONNECTORS
   (works for both #knockout-bracket and
   #group-knockout-bracket — pass the id)
========================================== */

function drawBracketConnectors(bracketId) {

    const bracket = document.getElementById(bracketId || "knockout-bracket");
    if (!bracket) {
        return;
    }

    const board = bracket.querySelector(".bracket-board");
    const svg = bracket.querySelector(".bracket-connectors");
    if (!board || !svg) {
        return;
    }

    svg.innerHTML = "";

    const boardRect = board.getBoundingClientRect();
    svg.setAttribute("width", boardRect.width);
    svg.setAttribute("height", boardRect.height);

    // ======================================
    // WITHIN-SIDE CONNECTIONS
    // (round N -> round N+1, same side)
    // ======================================

    const placeholderMatches = board.querySelectorAll(".visual-match[data-source1]");

    placeholderMatches.forEach(function(target) {
        connectToTarget(board, svg, boardRect, target, target.dataset.side);
    });

    // ======================================
    // SEMIFINALS -> FINAL
    // ======================================

    const finalMatch = board.querySelector(".final-match");

    if (finalMatch && finalMatch.dataset.source1 && finalMatch.dataset.source2) {

        // The final sits between two sides, so each source feeds in
        // from its own edge of the board
        const source1 = board.querySelector(`[data-match-id="${finalMatch.dataset.source1}"]`);
        const source2 = board.querySelector(`[data-match-id="${finalMatch.dataset.source2}"]`);

        if (source1) {
            connectPair(svg, boardRect, source1.getBoundingClientRect(), finalMatch.getBoundingClientRect(), "left");
        }

        if (source2) {
            connectPair(svg, boardRect, source2.getBoundingClientRect(), finalMatch.getBoundingClientRect(), "right");
        }
    }
}


// Connects a match's two source matches into it (same side, round to round)
function connectToTarget(board, svg, boardRect, target, side) {

    const source1 = board.querySelector(`[data-match-id="${target.dataset.source1}"]`);
    const source2 = board.querySelector(`[data-match-id="${target.dataset.source2}"]`);

    if (!source1 || !source2) {
        return;
    }

    const targetRect = target.getBoundingClientRect();
    const source1Rect = source1.getBoundingClientRect();
    const source2Rect = source2.getBoundingClientRect();

    let startX1, startX2, endX;

    if (side === "left") {

        startX1 = source1Rect.right - boardRect.left;
        startX2 = source2Rect.right - boardRect.left;
        endX = targetRect.left - boardRect.left;

    } else {

        startX1 = source1Rect.left - boardRect.left;
        startX2 = source2Rect.left - boardRect.left;
        endX = targetRect.right - boardRect.left;
    }

    const y1 = source1Rect.top + source1Rect.height / 2 - boardRect.top;
    const y2 = source2Rect.top + source2Rect.height / 2 - boardRect.top;
    const targetY = targetRect.top + targetRect.height / 2 - boardRect.top;

    const middleX = (Math.max(startX1, startX2) + Math.min(startX1, startX2)) / 2;

    drawLine(svg, startX1, y1, middleX, y1);
    drawLine(svg, startX2, y2, middleX, y2);
    drawLine(svg, middleX, y1, middleX, y2);
    drawLine(svg, middleX, targetY, endX, targetY);
}


// Connects one semifinal match into the final match card
function connectPair(svg, boardRect, sourceRect, targetRect, side) {

    const sourceX = side === "left" ? sourceRect.right - boardRect.left : sourceRect.left - boardRect.left;
    const targetX = side === "left" ? targetRect.left - boardRect.left : targetRect.right - boardRect.left;

    const sourceY = sourceRect.top + sourceRect.height / 2 - boardRect.top;
    const targetY = targetRect.top + targetRect.height / 2 - boardRect.top;

    const middleX = (sourceX + targetX) / 2;

    drawLine(svg, sourceX, sourceY, middleX, sourceY);
    drawLine(svg, middleX, sourceY, middleX, targetY);
    drawLine(svg, middleX, targetY, targetX, targetY);
}


/* ==========================================
   DRAW ONE SVG LINE
========================================== */

function drawLine(svg, x1, y1, x2, y2) {

    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");

    line.setAttribute("x1", x1);
    line.setAttribute("y1", y1);
    line.setAttribute("x2", x2);
    line.setAttribute("y2", y2);

    line.classList.add("bracket-connector");

    svg.appendChild(line);
}


/* ==========================================
   REDRAW WHEN WINDOW RESIZES
   (safe to call even if a bracket isn't on
   the page yet — drawBracketConnectors just
   returns early if the element isn't found)
========================================== */

window.addEventListener("resize", function() {
    drawBracketConnectors("knockout-bracket");
    drawBracketConnectors("group-knockout-bracket");
});
