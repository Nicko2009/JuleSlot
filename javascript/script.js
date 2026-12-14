const symbols = [
    { name: "7", img: "img/7.png", points: 30 },
    { name: "Lilla BAR", img: "img/Lilla Bar.png", points: 25 },
    {name: "GUL BAR", img: "img/Gul Bar.png", points: 20 },
    {name: "GRØNN BAR", img: "img/Grønn Bar.png", points: 15 },
    {name: "GRÅ BAR", img: "img/Grå Bar.png", points: 10 },
]

const spinButton = document.getElementById("spin-button");
const result = document.getElementById("result");
const balance = document.getElementById("balance");

let currentBalance = 0;

const paylines = [
    [0, 1, 2], 
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8]
    [0, 4, 8],
    [2, 4, 6]
    [0, 4, 2],
];