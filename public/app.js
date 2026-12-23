//board
let board;
let canvas;
let context;

//drawing
let isDrawing = false;
let lastX = 0;
let lastY = 0;

let penColor = "#173768";
let penSize = 3;


let eraserSize = 50;
let currTool = "pen";
let toolButtons; //the dock

window.onload = function() {
    board = document.getElementById("whiteboard");
    canvas = document.getElementById("drawing");
    context = canvas.getContext("2d"); // for drawing on canvas

    toolButtons = document.getElementsByClassName("tool-button");
    for (let button of toolButtons) {
        button.addEventListener("click", changeTool);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    canvas.addEventListener("mousedown", startDrawing);
    canvas.addEventListener("mousemove", draw);
    window.addEventListener("mouseup", stopDrawing);   
}

function resizeCanvas () {
    canvas.width = board.clientWidth;
    canvas.height = board.clientHeight; //ooh, resizing wipes the board... will fix it later
}

function startDrawing(e) {
    isDrawing = true;
    lastX = e.offsetX;
    lastY = e.offsetY;
    draw(e); //for dot drawing
}

function changeTool() {
    currTool = this.getAttribute("data-tool");
    for (let button of toolButtons) {
        button.classList.remove("active-tool");
    }
    this.classList.add("active-tool");
}

function draw(e) {
    if (!isDrawing) {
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

function stopDrawing() {
    isDrawing = false;
}
