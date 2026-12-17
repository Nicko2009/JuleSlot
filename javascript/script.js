const symbols = [
    { name: "7", img: "/images/7.png", points: 30 },
    { name: "Lilla BAR", img: "/images/Bar lilla.png", points: 25 },
    { name: "GUL BAR", img: "/images/Bar gul 1.png", points: 20 },
    { name: "GRØNN BAR", img: "/images/Bar grønn.png", points: 15 },
    { name: "GRÅ BAR", img: "/images/Bar grå.png", points: 10 },
];

const spinButton = document.getElementById("spinButton");
const resultText = document.getElementById("result");
const balanceText = document.getElementById("balance");
const betAmount = document.getElementById("betAmount");

let currentBalance = 200;

const paylines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],   
    [0, 1, 5], [0, 4, 5], [6, 7, 5],   
    [3, 7, 8],[3, 4, 8],
    [0, 4, 8], [6, 4, 2]               
];

async function spin() {

    spinButton.disabled = true;

    const bet = Number(betAmount.value);

    if (bet > currentBalance || bet < 0) {
        resultText.textContent = "Du har ikke nok saldo!";
        spinButton.disabled = false;
        return;
    }

    currentBalance -= bet;
    balanceText.textContent = currentBalance;

    const result = [];

    const symbolHeight = 97;
    const symbolsPerReel = 30;

    for (let i = 0; i < 9; i++) {

        const selectedSymbol = symbols[Math.floor(Math.random() * symbols.length)];
        result.push(selectedSymbol);
    }

await Promise.all([
        animateSpin(0, [result[0], result[3], result[6]], symbolHeight, symbolsPerReel),
        animateSpin(1, [result[1], result[4], result[7]], symbolHeight, symbolsPerReel),
        animateSpin(2, [result[2], result[5], result[8]], symbolHeight, symbolsPerReel)
    ]);

    checkPaylines(result);
    spinButton.disabled = false;
}


function animateSpin(i, selectedSymbols, symbolHeight, symbolsPerReel) {
    return new Promise((resolve) => {

        const slot = document.getElementById("reel" + (i + 1));
        const reel = document.createElement("div");
        reel.className = "reel";

        selectedSymbols.forEach((symbol) => {
            const cell = document.createElement("div");
            cell.className = "slot";

            const img = document.createElement("img");
            img.src = symbol.img;
            img.alt = symbol.name;

            cell.appendChild(img);
            reel.appendChild(cell);
        });

        for (let j = 0; j < symbolsPerReel; j++) {
            const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];

            const cell = document.createElement("div");
            cell.className = "slot";

            const img = document.createElement("img");
            img.src = randomSymbol.img;
            img.alt = randomSymbol.name;

            cell.appendChild(img);
            reel.appendChild(cell);
        }

        slot.innerHTML = "";
        slot.appendChild(reel);

        const distance = symbolsPerReel * symbolHeight;
        const duration = 2200 + i * 700;

        reel.animate(
            [
                { transform: `translateY(-${distance}px)` },
                { transform: "translateY(0)" }
            ],
            {
                duration: duration,
                easing: "cubic-bezier(0.12, 0.7, 0.2, 1)",
                fill: "forwards"
            }
        ).onfinish = () => {
            reel.style.transform = "translateY(0)";
            resolve();
        };
    });
}

function checkPaylines(results) {

    console.log(results.map(symbol => symbol.name));

    let pointsThisSpin = 0;
    let winningLines = 0;

    const betAmount = document.getElementById("betAmount");

    paylines.forEach((line) => {

        const first = results[line[0]];
        const second = results[line[1]];
        const third = results[line[2]];

        if (first.name === second.name && second.name === third.name) {

            console.log("VINNERLINJE:", line);
            pointsThisSpin += first.points;
            winningLines++;
        }
    });

    currentBalance += pointsThisSpin;
    balanceText.textContent =  + currentBalance;
    
    if (winningLines > 0) {
        resultText.textContent = "Du fikk " + winningLines + " treff og " + pointsThisSpin + " poeng!";
    } else {
        resultText.textContent = "Ingen treff denne gangen";
    }
}

spinButton.addEventListener("click", spin);
