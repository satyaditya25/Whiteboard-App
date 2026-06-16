import { io } from "socket.io-client";
import { useRef, useEffect, useState } from "react";

const socket = io("http://localhost:5000");

function App() {
  const canvasRef = useRef(null);
  const [room, setRoom] = useState("demo");
  const [color, setColor] = useState("#070707");
  const [brushSize, setBrushSize] = useState(3);
  const [isEraser, setIsEraser] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    socket.emit("join-room", room);

    let drawing = false;

    const startDrawing = (e) => {
      drawing = true;
      draw(e);
    };

    const stopDrawing = () => {
      drawing = false;
      ctx.beginPath();
    };

    const draw = (e) => {
      if (!drawing) return;

      const rect = canvas.getBoundingClientRect();

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      ctx.lineWidth = brushSize;
      ctx.lineCap = "round";
      ctx.strokeStyle = isEraser ? "white" : color;

      ctx.lineTo(x, y);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, y);
      socket.emit("draw", {
        room,
        x,
        y,
        color,
        brushSize,
        isEraser,
      });
    };

    canvas.addEventListener("mousedown", startDrawing);
    canvas.addEventListener("mouseup", stopDrawing);
    canvas.addEventListener("mousemove", draw);
    socket.on("draw", (data) => {
      ctx.lineWidth = data.brushSize;
      ctx.lineCap = "round";
      ctx.strokeStyle = data.isEraser ? "white" : data.color;

      ctx.lineTo(data.x, data.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(data.x, data.y);
    });

    return () => {
      canvas.removeEventListener("mousedown", startDrawing);
      canvas.removeEventListener("mouseup", stopDrawing);
      canvas.removeEventListener("mousemove", draw);

      socket.off("draw");
    };
  }, [room, color, brushSize, isEraser]);
  const clearBoard = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  const downloadBoard = () => {
    const canvas = canvasRef.current;

    const link = document.createElement("a");
    link.download = "whiteboard.png";
    link.href = canvas.toDataURL();

    link.click();
  };

  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h1>🚀 Collaborative Whiteboard</h1>

      <input
        value={room}
        onChange={(e) => setRoom(e.target.value)}
        style={{
          padding: "10px",
          width: "300px",
          marginBottom: "20px",
        }}
      />
      <br />
      <br />

      <input
        type="color"
        value={color}
        onChange={(e) => setColor(e.target.value)}
      />

      <br />
      <br />
      <br />

      <input
        type="range"
        min="1"
        max="20"
        value={brushSize}
        onChange={(e) => setBrushSize(Number(e.target.value))}
      />

      <p>Brush Size: {brushSize}</p>
      <button
        onClick={clearBoard}
        style={{
          padding: "10px 20px",
          marginLeft: "10px",
          cursor: "pointer",
        }}
      >
        Clear Board
      </button>
      <button
        onClick={() => setIsEraser(!isEraser)}
        style={{
          padding: "10px 20px",
          marginLeft: "10px",
          cursor: "pointer",
        }}
      >
        {isEraser ? "Pen" : "Eraser"}
      </button>
      <button
        onClick={downloadBoard}
        style={{
          padding: "10px 20px",
          marginLeft: "10px",
          cursor: "pointer",
        }}
      >
        Download PNG
      </button>

      <canvas
        ref={canvasRef}
        width={1000}
        height={700}
        style={{
          border: "2px solid black",
          background: "white",
          cursor: "crosshair",
        }}
      />

      <h3>Room: {room}</h3>
    </div>
  );
}

export default App;
