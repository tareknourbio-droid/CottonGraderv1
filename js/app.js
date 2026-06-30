/*=========================================================
    Cotton Grader
    app.js
    Version 1.0 MVP
=========================================================*/

//=====================================
// DOM Elements
//=====================================

const btnAnalyze = document.getElementById("btnAnalyze");
const btnReset   = document.getElementById("btnReset");
const statusText = document.getElementById("statusText");

//=====================================
// Wait for OpenCV
//=====================================

// ✅ ننتظر DOMContentLoaded أولاً قبل أي شيء
document.addEventListener("DOMContentLoaded", () => {
    waitForOpenCV();
});

function waitForOpenCV() {

    if (typeof cv === "undefined") {

        statusText.innerHTML = "⏳ Loading OpenCV...";

        setTimeout(waitForOpenCV, 500);

        return;
    }

    statusText.innerHTML = "✅ OpenCV Ready";

    console.log("OpenCV Loaded");
}

//=====================================
// Analyze Button
//=====================================

btnAnalyze.addEventListener("click", async () => {   // ✅ async

    if (!hasCapturedImage()) {

        alert("Capture image first.");

        return;
    }

    statusText.innerHTML = "🔍 Processing...";

    statusText.classList.add("loading");

    try {

        await processImage();   // ✅ ننتظر انتهاء المعالجة

        statusText.innerHTML = "✅ Analysis Complete";

    } catch (err) {

        // ✅ error handling
        statusText.innerHTML = "❌ Analysis Failed";

        console.error("processImage error:", err);

    } finally {

        statusText.classList.remove("loading");   // ✅ دايماً بتتنفذ
    }

});

//=====================================
// Reset Button
//=====================================

btnReset.addEventListener("click", resetApplication);

//=====================================
// Reset
//=====================================

function resetApplication() {

    try {

        releaseMemory();

        resetReport();

        // ✅ إخفاء الصورة بدل ما تفضل broken icon
        const capturedImage = document.getElementById("capturedImage");
        capturedImage.src = "";
        capturedImage.style.display = "none";

        const canvas = document.getElementById("processedCanvas");

        const ctx = canvas.getContext("2d");

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        statusText.innerHTML = "Ready";

    } catch (err) {

        console.error("Reset error:", err);

        statusText.innerHTML = "❌ Reset Failed";
    }
}

//=====================================
// Keyboard Shortcuts
//=====================================

document.addEventListener("keydown", (e) => {

    // ✅ تجاهل الاختصارات لو المستخدم بيكتب في input
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

    switch (e.key) {

        case "c":
            openCamera();
            break;

        case "p":
            captureImage();
            break;

        case "a":
            // ✅ نفس التحقق الموجود في الزرار
            if (!hasCapturedImage()) {
                alert("Capture image first.");
                return;
            }
            processImage();
            break;

        case "r":
            resetApplication();
            break;
    }
});

//=====================================
// Welcome
//=====================================

console.log("===================================");
console.log(" Cotton Grader V1.0 ");
console.log(" Developed with OpenCV.js ");
console.log("===================================");