/*=========================================================
    Cotton Grader
    processor.js
    Version 1.0
=========================================================*/

//==============================
// Global Variables
//==============================

let src = null;
let resized = null;
let blurred = null;
let gray = null;
let binary = null;

let cottonROI = null;
let cottonMask = null;

let contours = null;
let hierarchy = null;

let cottonRect = null;

//==============================
// Main Function
//==============================

function processImage() {

    if (typeof cv === "undefined") {

        alert("OpenCV is not loaded.");

        return;

    }

    if (!hasCapturedImage()) {

        alert("Capture an image first.");

        return;

    }

    releaseMemory();

    //==============================
    // Read Image
    //==============================

    // ✅ القراءة من canvas مباشرة — أسرع وأضمن من <img>
    // لأن <img> ممكن تكون لسه بتتحمل وقت ما cv.imread بيشتغل
    src = cv.imread(getCanvas());

    //==============================
    // Resize
    //==============================

    resized = new cv.Mat();

    let size = new cv.Size(800, 600);

    cv.resize(
        src,
        resized,
        size,
        0,
        0,
        cv.INTER_AREA
    );

    //==============================
    // Blur
    //==============================

    blurred = new cv.Mat();

    cv.GaussianBlur(
        resized,
        blurred,
        new cv.Size(5, 5),
        0
    );

    //==============================
    // Gray
    //==============================

    gray = new cv.Mat();

    cv.cvtColor(
        blurred,
        gray,
        cv.COLOR_RGBA2GRAY
    );

    //==============================
    // OTSU Threshold
    //==============================

    binary = new cv.Mat();

    cv.threshold(
        gray,
        binary,
        0,
        255,
        cv.THRESH_BINARY_INV + cv.THRESH_OTSU
    );

    //==============================
    // Morphology
    //==============================

    let kernel = cv.Mat.ones(5, 5, cv.CV_8U);

    cv.morphologyEx(
        binary,
        binary,
        cv.MORPH_OPEN,
        kernel
    );

    cv.morphologyEx(
        binary,
        binary,
        cv.MORPH_CLOSE,
        kernel
    );

    kernel.delete();

    //==============================
    // Find Contours
    //==============================

    contours = new cv.MatVector();

    hierarchy = new cv.Mat();

    cv.findContours(
        binary,
        contours,
        hierarchy,
        cv.RETR_EXTERNAL,
        cv.CHAIN_APPROX_SIMPLE
    );

    let largestArea = 0;

    let largestIndex = -1;

    for (let i = 0; i < contours.size(); i++) {

        let area = cv.contourArea(contours.get(i));

        if (area > largestArea) {

            largestArea = area;

            largestIndex = i;

        }

    }

    if (largestIndex === -1) {

        alert("Cotton sample not detected.");

        return;

    }

    // ✅ إزالة التكرار — كانت بتتحسب مرتين
    cottonRect = cv.boundingRect(contours.get(largestIndex));

    //====================================
    // Crop Cotton ROI
    //====================================

    let roi = new cv.Rect(
        cottonRect.x,
        cottonRect.y,
        cottonRect.width,
        cottonRect.height
    );

    cottonROI = resized.roi(roi);

    // ✅ التحقق من ROI قبل المتابعة
    if (!cottonROI || cottonROI.empty()) {

        alert("Failed to extract cotton region.");

        return;

    }

    //====================================
    // Create Mask
    //====================================

    // ✅ إزالة new — cv.Mat.zeros ليست constructor
    cottonMask = cv.Mat.zeros(
        resized.rows,
        resized.cols,
        cv.CV_8UC1
    );

    cv.drawContours(
        cottonMask,
        contours,
        largestIndex,
        new cv.Scalar(255),
        -1
    );

    //====================================
    // Draw Rectangle
    //====================================

    cv.rectangle(
        resized,
        new cv.Point(cottonRect.x, cottonRect.y),
        new cv.Point(
            cottonRect.x + cottonRect.width,
            cottonRect.y + cottonRect.height
        ),
        new cv.Scalar(0, 255, 0, 255),
        3
    );

    //====================================
    // Show Processed Image
    //====================================

    cv.imshow("processedCanvas", resized);

    console.log("Cotton ROI Detected");

    //====================================
    // Start Classification
    //====================================

    classifyImage();

}

//====================================
// Get Cotton ROI
//====================================

function getCottonROI() {

    return cottonROI;

}

//====================================
// Get Cotton Mask
//====================================

function getCottonMask() {

    return cottonMask;

}

//====================================
// Release Memory
//====================================

function releaseMemory() {

    if (src) { src.delete(); src = null; }

    if (resized) { resized.delete(); resized = null; }

    if (blurred) { blurred.delete(); blurred = null; }

    if (gray) { gray.delete(); gray = null; }

    if (binary) { binary.delete(); binary = null; }

    if (contours) { contours.delete(); contours = null; }

    if (hierarchy) { hierarchy.delete(); hierarchy = null; }

    if (cottonROI) { cottonROI.delete(); cottonROI = null; }

    if (cottonMask) { cottonMask.delete(); cottonMask = null; }

}

//====================================
// Auto Cleanup
//====================================

window.addEventListener("beforeunload", releaseMemory);
