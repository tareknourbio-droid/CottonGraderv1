/*=========================================================
    Cotton Grader
    classifier.js
    Version 1.1 — Updated Grade Table Structure
=========================================================*/

//==================================================
// Grade Table
//==================================================

const gradeTable = [
    {
        grade: "Good/Fully Good",
        whiteness: { min: 95, max: 100 },
        yellow:    { min: 0,  max: 2 },
        trash:     { min: 0,  max: 1 }
    },
    {
        grade: "Good + 3/8",
        whiteness: { min: 85, max: 94 },
        yellow:    { min: 2,  max: 4 },
        trash:     { min: 1,  max: 3 }
    },
    {
        grade: "Good + 1/4",
        whiteness: { min: 75, max: 84 },
        yellow:    { min: 4,  max: 6 },
        trash:     { min: 3,  max: 5 }
    },
    {
        grade: "Good + 1/8",
        whiteness: { min: 65, max: 74 },
        yellow:    { min: 6,  max: 8 },
        trash:     { min: 5,  max: 7 }
    },
    {
        grade: "Good",
        whiteness: { min: 55, max: 64 },
        yellow:    { min: 8,  max: 10 },
        trash:     { min: 7,  max: 9 }
    },
    {
        grade: "Good - 1/8",
        whiteness: { min: 45, max: 54 },
        yellow:    { min: 10, max: 12 },
        trash:     { min: 9,  max: 11 }
    },
    {
        grade: "Good - 1/4",
        whiteness: { min: 35, max: 44 },
        yellow:    { min: 12, max: 14 },
        trash:     { min: 11, max: 13 }
    },
    {
        grade: "Fully Good Fair / Good",
        whiteness: { min: 25, max: 34 },
        yellow:    { min: 14, max: 16 },
        trash:     { min: 13, max: 15 }
    },
    {
        grade: "Fully Good Fair",
        whiteness: { min: 0,  max: 24 },
        yellow:    { min: 16, max: 18 },
        trash:     { min: 15, max: 17 }
    }
];

//==================================================
// Result Variables
//==================================================

let whiteness  = 0;
let yellow     = 0;
let trash      = 0;
let grade      = "";
let confidence = 0;

//==================================================
// Main Function
//==================================================

function classifyImage() {

    calculateWhiteness();

    calculateYellow();

    calculateTrash();

    determineGrade();

    updateReport();

}

//==================================================
// Calculate Whiteness
//==================================================

function calculateWhiteness() {

    let roi = getCottonROI();

    if (!roi || roi.empty()) {
        console.warn("calculateWhiteness: ROI is null or empty");
        return;
    }

    let rgb = new cv.Mat();
    let lab = new cv.Mat();

    // ✅ تحويل على مرحلتين — COLOR_RGBA2Lab غير موجود في OpenCV.js
    cv.cvtColor(roi, rgb, cv.COLOR_RGBA2RGB);
    cv.cvtColor(rgb, lab, cv.COLOR_RGB2Lab);

    let mean = cv.mean(lab);

    // قناة L في Lab نطاقها 0-255 في OpenCV
    whiteness = Math.round((mean[0] / 255) * 100);

    rgb.delete();
    lab.delete();

}

//==================================================
// Calculate Yellow
//==================================================

function calculateYellow() {

    let roi = getCottonROI();

    if (!roi || roi.empty()) {
        console.warn("calculateYellow: ROI is null or empty");
        return;
    }

    let rgb = new cv.Mat();
    let hsv = new cv.Mat();

    // ✅ تحويل على مرحلتين — COLOR_RGBA2HSV غير موجود في OpenCV.js
    cv.cvtColor(roi, rgb, cv.COLOR_RGBA2RGB);
    cv.cvtColor(rgb, hsv, cv.COLOR_RGB2HSV);

    let mean = cv.mean(hsv);

    // Hue نطاقه 0-180 في OpenCV — نحوّله لنطاق 0-18 بحسب جدول الدرجات
    yellow = Math.round((mean[0] / 180) * 18);

    rgb.delete();
    hsv.delete();

}

//==================================================
// Calculate Trash
//==================================================

function calculateTrash() {

    let roi = getCottonROI();

    if (!roi || roi.empty()) {
        console.warn("calculateTrash: ROI is null or empty");
        return;
    }

    let gray   = new cv.Mat();
    let binary = new cv.Mat();

    cv.cvtColor(roi, gray, cv.COLOR_RGBA2GRAY);

    cv.threshold(
        gray,
        binary,
        0,
        255,
        cv.THRESH_BINARY_INV + cv.THRESH_OTSU
    );

    let dirty = cv.countNonZero(binary);
    let total = binary.rows * binary.cols;

    trash = total > 0 ? Math.round((dirty / total) * 100) : 0;

    if (trash > 17) trash = 17;

    gray.delete();
    binary.delete();

}

//==================================================
// Determine Grade
//==================================================

function determineGrade() {

    grade      = "Unknown";
    confidence = 60;

    // المحاولة الأولى: تطابق تام للقيم الثلاثة مع بعض
    for (let g of gradeTable) {

        if (
            whiteness >= g.whiteness.min && whiteness <= g.whiteness.max &&
            yellow    >= g.yellow.min    && yellow    <= g.yellow.max &&
            trash     >= g.trash.min     && trash     <= g.trash.max
        ) {

            grade      = g.grade;
            confidence = 95;

            console.log(`Grade: ${grade} | W:${whiteness} Y:${yellow} T:${trash} | Confidence:${confidence}%`);

            return;

        }

    }

    // لو مفيش تطابق تام، نختار أقرب رتبة بناءً على درجة التطابق
    let bestGrade = gradeTable[0];
    let bestScore = -Infinity;

    for (let g of gradeTable) {

        let whiteScore  = scoreRange(whiteness, g.whiteness);
        let yellowScore = scoreRange(yellow, g.yellow);
        let trashScore  = scoreRange(trash, g.trash);

        let totalScore = whiteScore + yellowScore + trashScore;

        if (totalScore > bestScore) {
            bestScore = totalScore;
            bestGrade = g;
        }

    }

    grade = bestGrade.grade;

    // الثقة بتقل كل ما القيم كانت بعيدة عن نطاقات الرتبة المختارة
    confidence = Math.max(40, Math.min(80, Math.round(60 + bestScore)));

    console.log(`Grade (best match): ${grade} | W:${whiteness} Y:${yellow} T:${trash} | Confidence:${confidence}%`);

}

// Score how close a value is to a {min,max} range
// 0  = inside the range
// <0 = outside the range, the further the lower
function scoreRange(value, range) {

    if (value >= range.min && value <= range.max) {
        return 0;
    }

    let distance = value < range.min
        ? (range.min - value)
        : (value - range.max);

    return -distance;

}

//==================================================
// Get Results
//==================================================

function getResults() {

    return { whiteness, yellow, trash, grade, confidence };

}
