//board
let board;
let canvas;
let context;

//drawing
let isDrawing = false;
let lastX = 0;
let lastY = 0;

//every thing on the board is saved here, so we can draw it again anytime (like when resizing the canvas)
let strokes = [];
let currStroke = null;

let zoom = 1;
let panX = 0;
let panY = 0;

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
let zoomText;
let dockCurrent;

let askForm;
let questionInput;
let sendButton;
let answerBox;

let highlighterColor = "rgba(255, 200, 0, 0.4)"; // its yello, you can see through
let highlighterSize = 22;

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
    dockCurrent = document.getElementById("dock-current");

    askForm = document.getElementById("ask");
    questionInput = document.getElementById("question");
    sendButton = document.getElementById("send");
    answerBox = document.getElementById("answer");

    askForm.addEventListener("submit", askQuestion);
    answerBox.addEventListener("click", function() {answerBox.classList.remove("show"); }); //click the answer to close it

    clearButton = document.getElementById("clear");
    clearButton.addEventListener("click", clearBoard);
    themeButton = document.getElementById("theme");
    themeButton.addEventListener("click", changeTheme);
    
    for (let button of toolButtons) {
        button.addEventListener("click", changeTool);
    }

    zoomText = document.getElementById("zoom-reset");
    zoomText.addEventListener("click", resetView);
    document.getElementById("zoom-in").addEventListener("click", function() {zoomAt(board.clientWidth / 2, board.clientHeight / 2, 1.25); });
    document.getElementById("zoom-out").addEventListener("click", function() {zoomAt(board.clientWidth / 2, board.clientHeight / 2, 0.8); });
    canvas.addEventListener("wheel", handleWheel, {passive : false});

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    canvas.addEventListener("pointerdown", startDrawing);
    canvas.addEventListener("pointermove", draw);
    window.addEventListener("pointerup", stopDrawing);   
}

function resizeCanvas () {
    canvas.width = board.clientWidth;
    canvas.height = board.clientHeight;
    redraw(); //no more comying old ones, just dray every thing again

    // // doing copy for the drawing first bacause changing the size wipes the whole canvas
    // let oldDrawing = document.createElement("canvas");
    // oldDrawing.width = canvas.width;
    // oldDrawing.height = canvas.height;
    // oldDrawing.getContext("2d").drawImage(canvas, 0, 0);

}

function startDrawing(e) {

    canvas.setPointerCapture(e.pointerId); //keep drawing even if fingers leaves the canvas
    isDrawing = true;
    lastX = e.offsetX;//screen position for the hand tools 
    lastY = e.offsetY;
    
    //hand tool moves the board
    if (currTool == "hand") {
        canvas.style.cursor = "grabbing";
        return;
    }

    let start = screenToWorld(e.offsetX, e.offsetY);
    if (currTool =="square" || currTool == "triangle") {
        currStroke = {
            tool : currTool,
            color : penColor,
            size : penSize,
            x : start.x,
            y : start.y,
            w : 0,
            h : 0
        }
    }
    else if (currTool == "circle") {
        currStroke = {
            tool : "circle",
            color : penColor,
            size : penSize,
            x : start.x, //the center btw
            y : start.y,
            r : 0
        }
    }
    else if (currTool == "line") {
        currStroke = {
            tool : "line",
            color : penColor,
            size : penSize,
            x : start.x,
            y : start.y,
            x2 : start.x,
            y2 : start.y
        }
    }
    else {
        let color = penColor;
        let size = penSize;
        if (currTool == "eraser") {
            size = eraserSize;
        }
        else if (currTool == "highlighter") {
            color = highlighterColor;
            size = highlighterSize;

        }

        currStroke = {
            tool : currTool,
            color : color,
            size : size,
            points : [start]
        }
    }
    strokes.push(currStroke);
    redraw();

}

function changeTool() {
    currTool = this.getAttribute("data-tool");
    for (let button of toolButtons) {
        button.classList.remove("active-tool");
    }
    this.classList.add("active-tool");
    canvas.style.cursor = (currTool == "hand") ? "grab" : "crosshair";
    dockCurrent.innerHTML = this.innerHTML;// this displays the selected tool in the circle
}

function changeTheme () {
    let currTheme = document.documentElement.getAttribute("data-theme");
    let newTheme = (currTheme == "dark") ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme); //remember it please
}

function clearBoard() {
    strokes = [];
    redraw();
}

function draw(e) {
    if (!isDrawing) {
        return;
    }

    //moving the board
    if (currTool == "hand") {
        panX += e.offsetX - lastX;
        panY += e.offsetY - lastY;
        lastX = e.offsetX;
        lastY = e.offsetY;
        redraw();
        return;
    }
    
    let point = screenToWorld(e.offsetX, e.offsetY);
    if (currTool == "square" || currTool == "triangle") {
        currStroke.w = point.x - currStroke.x;
        currStroke.h = point.y - currStroke.y;
    }
    else if (currTool == "circle") {
        currStroke.r = Math.hypot(point.x - currStroke.x, point.y - currStroke.y); //the distancec from the center
    }
    else if (currTool == "line") {
        currStroke.x2 = point.x;
        currStroke.y2 = point.y;
    }
    else {
        currStroke.points.push(point);
    }
    redraw();
}

// function drawSquare(e) {
//     context.putImageData(snapshot, 0, 0); //restore the snapshot
    
//     context.globalCompositeOperation = "source-over";
//     context.strokeStyle = penColor;
//     context.lineWidth = penSize;
//     context.lineJoin = "round";
//     context.strokeRect(startX, startY, e.offsetX - startX, e.offsetY - startY); //it's a rectangle actually... don't tell anyone :)
// }


function stopDrawing() {
    isDrawing = false;
    currStroke = null;
    if (currTool == "hand") {
        canvas.style.cursor = "grab";
    }
}

function drawStroke(stroke) {
    context.lineWidth = stroke.size;
    context.strokeStyle = stroke.color;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.globalCompositeOperation = (stroke.tool == "eraser") ? "destination-out" : "source-over";

    if (stroke.tool == "square") {
        context.strokeRect(stroke.x, stroke.y, stroke.w, stroke.h);
        return;
    }
    if (stroke.tool == "triangle") {
        context.beginPath();
        context.moveTo(stroke.x + stroke.w / 2, stroke.y); //the top point
        context.lineTo(stroke.x + stroke.w, stroke.y + stroke.h); //the bottom right point
        context.lineTo(stroke.x, stroke.y + stroke.h); //the bottom left point
        context.closePath();
        context.stroke();
        return;
    }

    if (stroke.tool == "circle") {
        context.beginPath();
        context.arc(stroke.x, stroke.y, stroke.r, 0, Math.PI *2);
        context.stroke();
        return;
    }
    if (stroke.tool == "line") {
        context.beginPath();
        context.moveTo(stroke.x, stroke.y);
        context.lineTo(stroke.x2, stroke.y2);
        context.stroke();
        return;
    }

    //pen and eraser 
    context.beginPath();
    context.moveTo(stroke.points[0].x, stroke.points[0].y);
    for (let point of stroke.points) {
        context.lineTo(point.x, point.y);
    }
    context.stroke();
}

function redraw() {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.setTransform(zoom, 0, 0, zoom, panX, panY);
    
    for (let stroke of strokes) {
        drawStroke(stroke);
    }

    //moving the dots with the board
    let dotSize = 22 * zoom;
    board.style.backgroundSize = dotSize + "px " + dotSize + "px";
    board.style.backgroundPosition = panX + "px " + panY + "px";
    zoomText.innerText = Math.round(zoom * 100) + "%";
}

function screenToWorld(x, y) {
    return {x: (x - panX) / zoom, y : (y - panY) / zoom};
}


function zoomAt(x, y, factor) {
    let newZoom = Math.min(Math.max(zoom * factor, 0.2), 5); //between 20% and 500%
    factor = newZoom / zoom; // in case we hit the linits

    panX = x - (x - panX) * factor;
    panY = y - (y - panY) * factor;     
    zoom = newZoom;
    redraw();
}

function handleWheel(e) {
    e.preventDefault();
    zoomAt(e.offsetX, e.offsetY, Math.exp(-e.deltaY * 0.0015)); // smooth zoom
}

function resetView() {
    zoom = 1;
    panX = 0;
    panY = 0;
    redraw();
}

async function askQuestion(e) {
    e.preventDefault(); //do not reload the page
    let question = questionInput.value.trim();
    if (question == "") {
        return;
    }

    //thinking...
    sendButton.disabled = true;
    showAnswer("Thinking...", false);
    try { 
        let response = await fetch("/api/ask", {
            method : "POST", 
            headers : {"Content-Type" : "application/json"},
            body : JSON.stringify({question : question})
        });
        let data = await response.json();

        if (!response.ok) {
            showAnswer(data.error || "Something went wrong", true);
        }
        else { 
            showAnswer(data.answer, false);
            questionInput.value = "";
        }
    }
    catch {
        showAnswer("Can't reach the server, is it running?!", true);
    }
    sendButton.disabled = false;
}

function showAnswer(text, isError) {
    answerBox.innerText = text;
    answerBox.classList.add("show");
    answerBox.classList.toggle("error", isError);
}