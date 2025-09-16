const socket = io("/", { path: "/real-time" });
let playerName = "";

// Join game
function joinGame() {
    const name = document.getElementById("name").value.trim();
    if (!name) {
        showError("Enter your name");
        return;
    }
    
    playerName = name;
    socket.emit("join", { name: name });
    
    document.getElementById("login").style.display = "none";
    document.getElementById("game").style.display = "block";
    document.getElementById("playerName").textContent = name;
}

// Make move
function makeMove(move) {
    socket.emit("move", { move: move });
    document.getElementById("status").textContent = `You selected: ${move}!`;
    
    // Disable all move buttons
    document.getElementById("rockBtn").disabled = true;
    document.getElementById("paperBtn").disabled = true;
    document.getElementById("scissorsBtn").disabled = true;
}

// Show error
function showError(msg) {
    document.getElementById("error").textContent = msg;
}

// Socket events
socket.on("update", (data) => {
    // Update round
    document.getElementById("round").textContent = data.roundNumber;
    
    // Update players list
    const playersDiv = document.getElementById("players");
    playersDiv.innerHTML = "";
    data.players.forEach(player => {
        const div = document.createElement("div");
        div.textContent = `${player.name}: ${player.score}`;
        if (player.id === socket.id) {
            div.style.fontWeight = "bold";
        }
        playersDiv.appendChild(div);
    });
    
    // Update my score
    const myPlayer = data.players.find(p => p.id === socket.id);
    if (myPlayer) {
        document.getElementById("score").textContent = myPlayer.score;
    }
    
    // Update status - but don't override if player just made a move
    const currentStatus = document.getElementById("status").textContent;
    const justMadeMove = currentStatus.includes("You selected:");
    
    if (!justMadeMove) {
        if (data.currentMoves.length === 0) {
            document.getElementById("status").textContent = "Make your move!";
            // Re-enable buttons for new round
            document.getElementById("rockBtn").disabled = false;
            document.getElementById("paperBtn").disabled = false;
            document.getElementById("scissorsBtn").disabled = false;
        } else if (data.currentMoves.length === 1) {
            document.getElementById("status").textContent = "Waiting for other player...";
        }
    }
});

socket.on("result", (data) => {
    let resultText = `Round ${data.round} Results:<br>`;
    
    data.moves.forEach(move => {
        resultText += `${move.playerName} played: ${move.move}<br>`;
    });
    
    if (data.winner === "tie") {
        resultText += "It's a tie!";
    } else {
        const winner = data.winner === "player1" ? data.moves[0].playerName : data.moves[1].playerName;
        resultText += `${winner} wins!`;
    }
    
    document.getElementById("result").innerHTML = resultText;
    document.getElementById("status").textContent = "Round complete!";
    
    // Re-enable buttons for next round
    document.getElementById("rockBtn").disabled = false;
    document.getElementById("paperBtn").disabled = false;
    document.getElementById("scissorsBtn").disabled = false;
});