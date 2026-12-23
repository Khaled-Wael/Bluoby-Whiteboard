//board
let board;
let canvas;
let context;

//drawing
let isDrawing = false;
let lastX = 0;
let lastY = 0;

let startX = 0; //for starting squar draw
let startY = 0;
let snapshot;

let penColor = "#173768";
let penSize = 3;


let eraserSize = 50;
let currTool = "pen";
let toolButtons; //the dock
let clearButton;
let themeButton;


window.onload = function() {
    let savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
        document.documentElement.setAttribute("data-theme", savedTheme);
    }

    else if (window.matchMedia("(prefers-color-scheme: light)").matches) {
        document.documentElement.setAttribute("data-theme", "light");
    }

    board = document.getElementById("whiteboard");
    canvas = document.getElementById("drawing");
    context = canvas.getContext("2d"); // for drawing on canvas

    toolButtons = document.getElementsByClassName("tool-button");
    clearButton = document.getElementById("clear");
    clearButton.addEventListener("click", clearBoard);
    themeButton = document.getElementById("theme");
    themeButton.addEventListener("click", changeTheme);
    
    for (let button of toolButtons) {
        button.addEventListener("click", changeTool);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    canvas.addEventListener("pointerdown", startDrawing);
    canvas.addEventListener("pointermove", draw);
    window.addEventListener("pointerup", stopDrawing);   
}

function resizeCanvas () {
    // doing copy for the drawing first bacause changing the size wipes the whole canvas
    let oldDrawing = document.createElement("canvas");
    oldDrawing.width = canvas.width;
    oldDrawing.height = canvas.height;
    oldDrawing.getContext("2d").drawImage(canvas, 0, 0);

    canvas.width = board.clientWidth;
    canvas.height = board.clientHeight;
    context.drawImage(oldDrawing, 0, 0); //put it back
}

function startDrawing(e) {

    canvas.setPointerCapture(e.pointerId); //keep drawing even if fingers leaves the canvas

    isDrawing = true;
    lastX = e.offsetX;
    lastY = e.offsetY;

    startX = e.offsetX;
    startY = e.offsetY;
    if (currTool == "square") {
        snapshot = context.getImageData(0, 0, canvas.width, canvas.height); //take a snapshot of the board
    }
    draw(e); //for dot drawing
}

function changeTool() {
    currTool = this.getAttribute("data-tool");
    for (let button of toolButtons) {
        button.classList.remove("active-tool");
    }
    this.classList.add("active-tool");
}

function changeTheme () {
    let currTheme = document.documentElement.getAttribute("data-theme");
    let newTheme = (currTheme == "dark") ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme); //remember it please
}

function clearBoard() {
    context.clearRect(0, 0, canvas.width, canvas.height);
}

function draw(e) {
    if (!isDrawing) {
        return;
    }

    if (currTool == "square") {
        drawSquare(e);
        return;
    }

    if (currTool == "eraser") {
        context.globalCompositeOperation = "destination-out"; //erase whatever under the line
        context.lineWidth = eraserSize;
    }
    else {
        context.globalCompositeOperation = "source-over";
        context.strokeStyle = penColor;
        context.lineWidth = penSize;
    }


    context.lineCap = "round";
    context.lineJoin = "round";

    context.beginPath();
    context.moveTo(lastX, lastY);
    context.lineTo(e.offsetX, e.offsetY);
    context.stroke();

    lastX = e.offsetX;
    lastY = e.offsetY;
    
}

function drawSquare(e) {
    context.putImageData(snapshot, 0, 0); //restore the snapshot
    
    context.globalCompositeOperation = "source-over";
    context.strokeStyle = penColor;
    context.lineWidth = penSize;
    context.lineJoin = "round";
    context.strokeRect(startX, startY, e.offsetX - startX, e.offsetY - startY); //it's a rectangle actually... don't tell anyone :)
}




function stopDrawing() {
    isDrawing = false;
}
