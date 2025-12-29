// Camera elements
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const captureBtn = document.getElementById("captureBtn");
const resultDiv = document.getElementById("result");

let imageBase64 = null;
let lastData = null;

// Start camera
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => video.srcObject = stream)
  .catch(() => alert("Camera access denied ❌"));

// Capture image
captureBtn.onclick = async () => {
  const ctx = canvas.getContext("2d");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0);

  imageBase64 = canvas.toDataURL("image/jpeg");

  resultDiv.innerHTML = "🔍 Identifying...";
  identifyImage();
};

// Send image to backend
async function identifyImage() {
  try {
    const res = await fetch("/api/identify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: imageBase64 })
    });

    lastData = await res.json();
    showEasy();

  } catch {
    showFallback();
  }
}

// Easy Mode
document.getElementById("easyBtn").onclick = showEasy;
document.getElementById("advancedBtn").onclick = showAdvanced;

function showEasy() {
  if (!lastData) return;
  resultDiv.innerHTML = `
    <h3>🌱 Easy Mode</h3>
    <p>${lastData.easy}</p>
  `;
}

function showAdvanced() {
  if (!lastData) return;
  resultDiv.innerHTML = `
    <h3>🔬 Advanced Mode</h3>
    <p>${lastData.advanced}</p>
  `;
}

// Fallback if AI fails
function showFallback() {
  resultDiv.innerHTML = `
    <h3>🌿 Demo Result</h3>
    <p>This looks like a common plant or animal found in nature.</p>
  `;
}
