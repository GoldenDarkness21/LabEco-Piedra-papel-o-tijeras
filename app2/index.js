const socket = io("/", { path: "/real-time" });

// Socket events
socket.on("update", (data) => {
    // Update round
    document.getElementById("round").textContent = data.roundNumber;
    
    // Update status
    if (data.players.length < 2) {
        document.getElementById("status").textContent = "Waiting for players...";
    } else if (data.currentMoves.length === 0) {
        document.getElementById("status").textContent = "Players can make moves";
    } else if (data.currentMoves.length === 1) {
        document.getElementById("status").textContent = "Waiting for second player...";
    } else {
        document.getElementById("status").textContent = "Round complete!";
    }
    
    // Update moves
    const movesDiv = document.getElementById("moves");
    if (data.currentMoves.length === 0) {
        movesDiv.textContent = "No moves yet";
    } else {
        movesDiv.innerHTML = "";
        data.currentMoves.forEach(move => {
            const div = document.createElement("div");
            div.textContent = `${move.playerName} played: ${move.move}`;
            movesDiv.appendChild(div);
        });
    }
    
    // Update players
    const playersDiv = document.getElementById("players");
    if (data.players.length === 0) {
        playersDiv.textContent = "No players connected";
    } else {
        playersDiv.innerHTML = "";
        data.players.forEach(player => {
            const div = document.createElement("div");
            div.textContent = `${player.name}: ${player.score}`;
            playersDiv.appendChild(div);
        });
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
});