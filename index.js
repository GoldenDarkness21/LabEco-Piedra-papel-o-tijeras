const express = require("express");
const path = require("path");
const { Server } = require("socket.io");
const { createServer } = require("http");

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  path: "/real-time",
  cors: { origin: "*" },
});

app.use(express.json());
app.use("/app1", express.static(path.join(__dirname, "app1")));
app.use("/app2", express.static(path.join(__dirname, "app2")));

// Simple game state
let players = [];
let currentMoves = [];
let roundNumber = 1;

// Simple game logic
function getWinner(move1, move2) {
  if (move1 === move2) return "tie";
  if ((move1 === "rock" && move2 === "scissors") ||
      (move1 === "paper" && move2 === "rock") ||
      (move1 === "scissors" && move2 === "paper")) {
    return "player1";
  }
  return "player2";
}

// Socket events
io.on("connection", (socket) => {
  console.log("Player connected:", socket.id);

  // Player joins
  socket.on("join", (data) => {
    const player = { id: socket.id, name: data.name, score: 0 };
    players.push(player);
    
    // Send current state to all
    io.emit("update", { players, currentMoves, roundNumber });
    console.log("Player joined:", data.name);
  });

  // Player makes move
  socket.on("move", (data) => {
    const player = players.find(p => p.id === socket.id);
    if (!player) return;

    // Add move
    currentMoves.push({ playerId: socket.id, playerName: player.name, move: data.move });
    
    // If we have 2 moves, calculate result
    if (currentMoves.length === 2) {
      const result = getWinner(currentMoves[0].move, currentMoves[1].move);
      
      // Update scores
      if (result === "player1") {
        players.find(p => p.id === currentMoves[0].playerId).score++;
      } else if (result === "player2") {
        players.find(p => p.id === currentMoves[1].playerId).score++;
      }

      // Send result
      io.emit("result", {
        round: roundNumber,
        moves: currentMoves,
        winner: result
      });

      // Reset for next round
      currentMoves = [];
      roundNumber++;
    }

    // Send update
    io.emit("update", { players, currentMoves, roundNumber });
  });

  // Player disconnects
  socket.on("disconnect", () => {
    players = players.filter(p => p.id !== socket.id);
    currentMoves = currentMoves.filter(m => m.playerId !== socket.id);
    io.emit("update", { players, currentMoves, roundNumber });
    console.log("Player disconnected:", socket.id);
  });
});

httpServer.listen(5050, () => {

  console.log("Server running at: http://localhost:5050");
  console.log("");
  console.log("Player Interface:");
  console.log("   http://localhost:5050/app1");
  console.log("");
  console.log(" Monitor Interface:");
  console.log("   http://localhost:5050/app2");

});