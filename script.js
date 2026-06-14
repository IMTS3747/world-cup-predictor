const groupsData = {
    A: ["Mexico", "South Korea", "South Africa", "Czechia"],
    B: ["Canada", "Bosnia and Herzegovina", "Qatar", "Switzerland"],
    C: ["Brazil", "Morocco", "Haiti", "Scotland"],
    D: ["United States", "Paraguay", "Australia", "Turkiye"],
    E: ["Germany", "Ivory Coast", "Ecuador", "Curacao"],
    F: ["Netherlands", "Japan", "Sweden", "Tunisia"],
    G: ["Belgium", "Egypt", "IR Iran", "New Zealand"],
    H: ["Spain", "Uruguay", "Saudi Arabia", "Cabo Verde"],
    I: ["France", "Senegal", "Norway", "Iraq"],
    J: ["Argentina", "Algeria", "Austria", "Jordan"],
    K: ["Portugal", "Colombia", "Uzbekistan", "Congo DR"],
    L: ["England", "Croatia", "Ghana", "Panama"]
};

const bracketStructure = {
    r32: [
        { id: "M73", label: "Match 73", t1: "2A", t2: "2B", next: "M89", slot: 1 },
        { id: "M75", label: "Match 75", t1: "1E", t2: "3A/B/C/D/F", next: "M89", slot: 2 },
        { id: "M74", label: "Match 74", t1: "1C", t2: "2F", next: "M90", slot: 1 },
        { id: "M77", label: "Match 77", t1: "2E", t2: "2I", next: "M90", slot: 2 },

        { id: "M83", label: "Match 83", t1: "1H", t2: "2J", next: "M94", slot: 1 },
        { id: "M84", label: "Match 84", t1: "2K", t2: "2L", next: "M94", slot: 2 },
        { id: "M81", label: "Match 81", t1: "1G", t2: "3A/E/H/I/J", next: "M93", slot: 1 },
        { id: "M82", label: "Match 82", t1: "1D", t2: "3B/E/F/I/J", next: "M93", slot: 2 },

        { id: "M76", label: "Match 76", t1: "1F", t2: "2C", next: "M91", slot: 1 },
        { id: "M78", label: "Match 78", t1: "1I", t2: "3C/D/F/G/H", next: "M91", slot: 2 },
        { id: "M79", label: "Match 79", t1: "1A", t2: "3C/E/F/H/I", next: "M92", slot: 1 },
        { id: "M80", label: "Match 80", t1: "1L", t2: "3E/H/I/J/K", next: "M92", slot: 2 },

        { id: "M86", label: "Match 86", t1: "2D", t2: "2G", next: "M95", slot: 1 },
        { id: "M88", label: "Match 88", t1: "1K", t2: "3D/E/I/J/L", next: "M95", slot: 2 },
        { id: "M85", label: "Match 85", t1: "1B", t2: "3E/F/G/I/J", next: "M96", slot: 1 },
        { id: "M87", label: "Match 87", t1: "1J", t2: "2H", next: "M96", slot: 2 }
    ],
    r16: [
        { id: "M89", label: "Match 89", parents: ["M73", "M75"], next: "M97", slot: 1 },
        { id: "M90", label: "Match 90", parents: ["M74", "M77"], next: "M97", slot: 2 },
        { id: "M94", label: "Match 94", parents: ["M83", "M84"], next: "M98", slot: 1 },
        { id: "M93", label: "Match 93", parents: ["M81", "M82"], next: "M98", slot: 2 },

        { id: "M91", label: "Match 91", parents: ["M76", "M78"], next: "M99", slot: 1 },
        { id: "M92", label: "Match 92", parents: ["M79", "M80"], next: "M99", slot: 2 },
        { id: "M95", label: "Match 95", parents: ["M86", "M88"], next: "M100", slot: 1 },
        { id: "M96", label: "Match 96", parents: ["M85", "M87"], next: "M100", slot: 2 }
    ],
    qf: [
        { id: "M97", label: "Quarter 97", parents: ["M89", "M90"], next: "M101", slot: 1 },
        { id: "M98", label: "Quarter 98", parents: ["M94", "M93"], next: "M101", slot: 2 },
        { id: "M99", label: "Quarter 99", parents: ["M91", "M92"], next: "M102", slot: 1 },
        { id: "M100", label: "Quarter 100", parents: ["M95", "M96"], next: "M102", slot: 2 }
    ],
    sf: [
        { id: "M101", label: "Semi 101", parents: ["M97", "M98"], next: "M104", slot: 1 },
        { id: "M102", label: "Semi 102", parents: ["M99", "M100"], next: "M104", slot: 2 }
    ],
    final: [{ id: "M104", label: "Final", parents: ["M101", "M102"] }],
    thirdPlace: [{ id: "M103", label: "3rd Place", parents: ["M101", "M102"] }]
};

const groupPlacements = {};
let selectedThirdPlaced = [];
const bracketWinners = {};
const bracketLosers = {};

function initGroups() {
    const container = document.getElementById("groups-container");
    Object.keys(groupsData).forEach(g => {
        groupPlacements[g] = [...groupsData[g]];

        const card = document.createElement("div");
        card.className = "group-card";
        card.innerHTML = `<div class="group-header">Group ${g}</div>`;

        const list = document.createElement("div");
        list.className = "team-list";
        list.dataset.group = g;

        groupPlacements[g].forEach((team) => {
            const item = document.createElement("div");
            item.className = "draggable-team";
            item.draggable = true;
            item.dataset.team = team;
            item.innerHTML = `<span class="pos-badge"></span> <span class="name">${team}</span>`;

            item.addEventListener('dragstart', () => item.classList.add('dragging'));
            item.addEventListener('dragend', () => {
                item.classList.remove('dragging');
                saveGroupOrder(g);
            });

            list.appendChild(item);
        });

        list.addEventListener('dragover', (e) => {
            e.preventDefault();
            const draggingItem = document.querySelector('.dragging');
            if (!draggingItem) return;

            // FIX ISSUE 1: Block dragging teams into alternative groups
            if (draggingItem.parentElement.dataset.group !== list.dataset.group) return;

            const afterElement = getDragAfterElement(list, e.clientY);
            if (afterElement == null) {
                list.appendChild(draggingItem);
            } else {
                list.insertBefore(draggingItem, afterElement);
            }
            updateBadges(list);
        });

        card.appendChild(list);
        container.appendChild(card);
        updateBadges(list);
    });
}

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.draggable-team:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function updateBadges(list) {
    const items = list.querySelectorAll('.draggable-team');
    items.forEach((item, index) => {
        item.querySelector('.pos-badge').innerText = index + 1;
    });
}

function saveGroupOrder(groupLetter) {
    const list = document.querySelector(`.team-list[data-group="${groupLetter}"]`);
    const items = [...list.querySelectorAll('.draggable-team')];
    groupPlacements[groupLetter] = items.map(item => item.dataset.team);

    updateThirdPlacePills();
    evaluateAll();
}

function updateThirdPlacePills() {
    const container = document.getElementById("third-pills-container");
    container.innerHTML = "";

    let availableThirds = [];
    Object.keys(groupPlacements).forEach(g => {
        availableThirds.push({ group: g, team: groupPlacements[g][2] });
    });

    selectedThirdPlaced = selectedThirdPlaced.filter(t => availableThirds.some(a => a.team === t.team && a.group === t.group));

    availableThirds.forEach(item => {
        const isSelected = selectedThirdPlaced.some(x => x.team === item.team && x.group === item.group);
        const pill = document.createElement("div");
        pill.className = `third-pill ${isSelected ? 'selected' : ''}`;
        if (!isSelected && selectedThirdPlaced.length >= 8) pill.className += " disabled";

        pill.innerText = `(${item.group}) ${item.team}`;
        pill.onclick = () => {
            if (isSelected) {
                selectedThirdPlaced = selectedThirdPlaced.filter(x => !(x.team === item.team && x.group === item.group));
            } else if (selectedThirdPlaced.length < 8) {
                selectedThirdPlaced.push(item);
            }
            updateThirdPlacePills();
            evaluateAll();
        };
        container.appendChild(pill);
    });
}

function evaluateAll() {
    const slots = {};
    Object.keys(groupPlacements).forEach(g => {
        slots[`1${g}`] = groupPlacements[g][0];
        slots[`2${g}`] = groupPlacements[g][1];
    });

    const pools = {
        "3A/B/C/D/F": ["A", "B", "C", "D", "F"], "3C/D/F/G/H": ["C", "D", "F", "G", "H"],
        "3C/E/F/H/I": ["C", "E", "F", "H", "I"], "3E/H/I/J/K": ["E", "H", "I", "J", "K"],
        "3A/E/H/I/J": ["A", "E", "H", "I", "J"], "3B/E/F/I/J": ["B", "E", "F", "I", "J"],
        "3E/F/G/I/J": ["E", "F", "G", "I", "J"], "3D/E/I/J/L": ["D", "E", "I", "J", "L"]
    };

    let allocated = [];

    // Pass 1: Try to allocate strictly by matching pools
    Object.keys(pools).forEach(key => {
        const found = selectedThirdPlaced.find(t => pools[key].includes(t.group) && !allocated.includes(t.team));
        if (found) {
            slots[key] = found.team;
            allocated.push(found.team);
        } else {
            slots[key] = null;
        }
    });

    // FIX ISSUE 2: Pass 2 Fallback allocation so slots are never left empty if 8 teams are active
    Object.keys(pools).forEach(key => {
        if (!slots[key]) {
            const fallback = selectedThirdPlaced.find(t => !allocated.includes(t.team));
            if (fallback) {
                slots[key] = fallback.team;
                allocated.push(fallback.team);
            } else {
                slots[key] = `3rd (${key.substring(1)})`;
            }
        }
    });

    renderRound32(slots);
    buildDependentRound("r16", bracketStructure.r16, "r16-block");
    buildDependentRound("qf", bracketStructure.qf, "qf-block");
    buildDependentRound("sf", bracketStructure.sf, "sf-block");

    if (!document.getElementById("match-M104").innerHTML) {
        document.getElementById("match-M104").innerHTML = `<div class="matchup-title">Final</div><div id="m104-team1" class="matchup-team"></div><div id="m104-team2" class="matchup-team"></div>`;
    }
    if (!document.getElementById("match-M103").innerHTML) {
        document.getElementById("match-M103").innerHTML = `<div class="matchup-title">3rd Place Playoff</div><div id="m103-team1" class="matchup-team"></div><div id="m103-team2" class="matchup-team"></div>`;
    }

    renderMatchBox("M104", getPairFromIds("M101", "M102", false), "Final");
    renderMatchBox("M103", getPairFromIds("M101", "M102", true), "3rd Place Playoff");

    const champ = bracketWinners["M104"];
    document.getElementById("champion-display").innerText = champ && !champ.startsWith("Win") && !champ.startsWith("3rd") && !champ.startsWith("Loser") ? champ : "???";

    setTimeout(drawLines, 60);
}

function getPairFromIds(id1, id2, getLosers = false) {
    const src = getLosers ? bracketLosers : bracketWinners;
    return [src[id1] || `${getLosers ? 'Loser' : 'Winner'} ${id1}`, src[id2] || `${getLosers ? 'Loser' : 'Winner'} ${id2}`];
}

function renderRound32(slots) {
    const listElement = document.getElementById("r32-list");
    listElement.innerHTML = "";
    bracketStructure.r32.forEach(m => {
        const block = document.createElement("div");
        block.className = "r32-block";

        const box = document.createElement("div");
        box.className = "matchup-box";
        box.id = `match-${m.id}`;
        box.style.width = "100%";

        block.appendChild(box);
        listElement.appendChild(block);
        renderMatchBox(m.id, [slots[m.t1], slots[m.t2]], m.label);
    });
}

function buildDependentRound(roundId, matches, blockClass) {
    const listElement = document.getElementById(`${roundId}-list`);
    listElement.innerHTML = "";
    matches.forEach(m => {
        const block = document.createElement("div");
        block.className = blockClass;

        const box = document.createElement("div");
        box.className = "matchup-box";
        box.id = `match-${m.id}`;
        box.style.width = "100%";

        block.appendChild(box);
        listElement.appendChild(block);

        renderMatchBox(m.id, getPairFromIds(m.parents[0], m.parents[1]), m.label);
    });
}

function renderMatchBox(matchId, [t1, t2], label) {
    const box = document.getElementById(`match-${matchId}`);
    if (!box) return;

    let winner = bracketWinners[matchId];
    if (winner !== t1 && winner !== t2) {
        winner = null;
        delete bracketWinners[matchId];
        delete bracketLosers[matchId];
    }

    const isSpecial = matchId === "M104" || matchId === "M103";
    const titleHtml = isSpecial ? `<div class="matchup-title">${label}</div>` : '';

    // Safeguard single quotes (like Ivory Coast / Côte d'Ivoire if updated) inside the inline HTML parameters
    const safeT1 = t1 ? t1.replace(/'/g, "\\'") : "";
    const safeT2 = t2 ? t2.replace(/'/g, "\\'") : "";

    box.innerHTML = `
        ${titleHtml}
        <div class="matchup-team ${winner === t1 ? 'winner' : ''}" onclick="selectWinner('${matchId}', '${safeT1}', '${safeT2}')">${t1}</div>
        <div class="matchup-team ${winner === t2 ? 'winner' : ''}" onclick="selectWinner('${matchId}', '${safeT2}', '${safeT1}')">${t2}</div>
    `;
}

window.selectWinner = function (matchId, winner, loser) {
    if (
        winner.startsWith("Winner") ||
        winner.startsWith("Loser") ||
        winner.startsWith("3rd")
    ) {
        return;
    }
    bracketWinners[matchId] = winner;
    bracketLosers[matchId] = loser;
    evaluateAll();
};

function drawLines() {
    const svg = document.getElementById("bracket-edges");
    svg.innerHTML = "";

    const wrapperRect = document.querySelector('.bracket-wrapper').getBoundingClientRect();

    for (let round in bracketStructure) {
        if (round === "final" || round === "thirdPlace") continue;
        bracketStructure[round].forEach(m => {
            if (!m.next) return;

            const currentBox = document.getElementById(`match-${m.id}`);
            const targetBox = document.getElementById(`match-${m.next}`);

            if (currentBox && targetBox) {
                const curRect = currentBox.getBoundingClientRect();
                const tarRect = targetBox.getBoundingClientRect();

                const startX = curRect.right - wrapperRect.left;
                const startY = curRect.top + (curRect.height / 2) - wrapperRect.top;
                const endX = tarRect.left - wrapperRect.left;

                let targetOffset = m.slot === 1 ? (tarRect.height * 0.25) : (tarRect.height * 0.75);
                const endY = tarRect.top + targetOffset - wrapperRect.top;

                const midX = startX + (endX - startX) / 2;

                const hasWinner = bracketWinners[m.id];
                const strokeColor = hasWinner ? 'var(--line-active)' : 'var(--line-color)';
                const strokeWidth = hasWinner ? '2.5' : '1.5';

                const pathData = `M ${startX} ${startY} L ${midX} ${startY} L ${midX} ${endY} L ${endX} ${endY}`;

                const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                path.setAttribute("d", pathData);
                path.setAttribute("fill", "none");
                path.setAttribute("stroke", strokeColor);
                path.setAttribute("stroke-width", strokeWidth);
                svg.appendChild(path);
            }
        });
    }
}

initGroups();
Object.keys(groupsData).forEach(g => saveGroupOrder(g));
window.addEventListener('resize', drawLines);