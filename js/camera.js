/*=========================================================
    Cotton Grader
    Camera Module
    Version : 1.0
=========================================================*/

//==============================
// DOM Elements
//==============================

const video         = document.getElementById("video");
const canvas        = document.getElementById("canvas");
const capturedImage = document.getElementById("capturedImage");

const btnCamera  = document.getElementById("btnCamera");
const btnCapture = document.getElementById("btnCapture");

const ctx = canvas.getContext("2d");

//==============================
// Camera Variables
//==============================

let stream        = null;
let imageCaptured = false;

//==============================
// Open Camera
//==============================

async function openCamera() {

    try {

        stopCamera();

        stream = await navigator.mediaDevices.getUserMedia({

            video: {

                facingMode: { ideal: "environment" },

                width:  { ideal: 1280 },

                height: { ideal: 720  }

            },

            audio: false

        });

        video.srcObject = stream;

        // ✅ إظهار الفيديو وإخفاء الصورة الملتقطة عند فتح الكاميرا
        video.style.display         = "block";
        capturedImage.style.display = "none";

        // ✅ استنى الـ metadata تتحمل قبل play() لتجنب AbortError
        await new Promise((resolve) => {
            video.onloadedmetadata = resolve;
        });

        await video.play();

        console.log("Camera Started");

    } catch (error) {

        console.error("Camera error:", error);

        alert("Cannot open camera: " + error.message);

    }

}

//==============================
// Capture Image
//==============================

function captureImage() {

    if (!stream) {

        alert("Open camera first.");

        return;

    }

    const width  = video.videoWidth;
    const height = video.videoHeight;

    // ✅ التحقق من إن الفيديو شغال فعلاً وبيبث فريمات
    if (width === 0 || height === 0) {

        alert("Camera is not ready yet. Please wait.");

        return;

    }

    canvas.width  = width;
    canvas.height = height;

    ctx.drawImage(video, 0, 0, width, height);

    capturedImage.src           = canvas.toDataURL("image/png");
    capturedImage.style.display = "block";

    imageCaptured = true;

    // ✅ إيقاف الكاميرا بعد الالتقاط لتوفير البطارية على الموبايل
    stopCamera();

    video.style.display = "none";

    console.log("Image Captured: " + width + "x" + height);

}

//==============================
// Stop Camera
//==============================

function stopCamera() {

    if (!stream) return;

    stream.getTracks().forEach(track => track.stop());

    stream = null;

    console.log("Camera Stopped");

}

//==============================
// Retake Image
//==============================

function retakeImage() {

    capturedImage.src           = "";
    capturedImage.style.display = "none";

    imageCaptured = false;

    // ✅ مسح الـ canvas كمان
    ctx.clearRect(0, 0, canvas.width, canvas.height);

}

//==============================
// Check Image
//==============================

function hasCapturedImage() {

    return imageCaptured;

}

//==============================
// Return Canvas
//==============================

function getCanvas() {

    return canvas;

}

//==============================
// Return Image Element
//==============================

function getCapturedImage() {

    return capturedImage;

}

//==============================
// Events
//==============================

btnCamera.addEventListener("click", openCamera);

btnCapture.addEventListener("click", captureImage);

//==============================
// Close Camera on Exit
//==============================

window.addEventListener("beforeunload", stopCamera);
