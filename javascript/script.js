const symbols = [
    { name: "7", img: "/images/7.png", points: 30 },
    { name: "Lilla BAR", img: "/images/Bar lilla.png", points: 25 },
    {name: "GUL BAR", img: "/images/Bar gul 1.png", points: 20 },
    {name: "GRØNN BAR", img: "/images/Bar grønn.png", points: 15 },
    {name: "GRÅ BAR", img: "/images/Bar grå.png", points: 10 },
]

const spinButton = document.getElementById("spinButton");
const resultText = document.getElementById("result");
const balanceText = document.getElementById("balance");

let currentBalance = 0;

const paylines = [
    [0, 1, 2], 
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

function spin() {
    const result = [];

    for (let i = 0; i < 9; i++) {
        const randomIndex = Math.floor(Math.random() * symbols.length
    );

        const selectedSymbol = symbols[randomIndex];
        result.push(selectedSymbol);
        
        const slot = document.getElementById("slot" + (i + 1));
        
        slot.innerHTML = `<img src="${selectedSymbol.img}" alt="${selectedSymbol.name}">`; 
    }
    
    checkPaylines(result);
}

function checkPaylines(results) {
    let pointsThisSpin = 0;
    let winningLines = 0;

    paylines.forEach((line) => {

        const first = results[line[0]];
        const second = results[line[1]];
        const third = results[line[2]];

        if (first.name === second.name && second.name === third.name) {

            pointsThisSpin = first.points;
            winningLines++;
        }
    });

    if (winningLines > 0) {
        resultText.textContent ="Du fikk " + winningLines + " treff og " + pointsThisSpin + " poeng!"; }
    else {
        resultText.textContent = "Ingen treff denne gangen";
    }
}

spinButton.addEventListener("click", spin);