/*=========================================================
    Cotton Grader
    report.js
    Version 1.0 MVP
=========================================================*/

//==================================================
// DOM Elements
//==================================================

const whiteValue = document.getElementById("whiteValue");
const yellowValue = document.getElementById("yellowValue");
const trashValue = document.getElementById("trashValue");
const gradeValue = document.getElementById("gradeValue");
const confidenceValue = document.getElementById("confidenceValue");

//==================================================
// Update Report
//==================================================

function updateReport(){

    let result = getResults();

    whiteValue.innerHTML = result.whiteness + " %";

    yellowValue.innerHTML = result.yellow + " %";

    trashValue.innerHTML = result.trash + " %";

    gradeValue.innerHTML = result.grade;

    confidenceValue.innerHTML = result.confidence + " %";

    colorGrade(result.grade);

}

//==================================================
// Grade Color
//==================================================

function colorGrade(grade){

    gradeValue.style.fontWeight = "bold";

    switch(grade){

        case "Good/Fully Good":

            gradeValue.style.color = "#00C853";
            break;

        case "Good + 3/8":

            gradeValue.style.color = "#4CAF50";
            break;

        case "Good + 1/4":

            gradeValue.style.color = "#8BC34A";
            break;

        case "Good + 1/8":

            gradeValue.style.color = "#CDDC39";
            break;

        case "Good":

            gradeValue.style.color = "#FFC107";
            break;

        case "Good - 1/8":

            gradeValue.style.color = "#FF9800";
            break;

        case "Good - 1/4":

            gradeValue.style.color = "#FF5722";
            break;

        case "Fully Good Fair / Good":

            gradeValue.style.color = "#F44336";
            break;

        case "Fully Good Fair":

            gradeValue.style.color = "#B71C1C";
            break;

        default:

            gradeValue.style.color = "#FFFFFF";

    }

}

//==================================================
// Reset Report
//==================================================

function resetReport(){

    whiteValue.innerHTML = "--";

    yellowValue.innerHTML = "--";

    trashValue.innerHTML = "--";

    gradeValue.innerHTML = "--";

    confidenceValue.innerHTML = "--";

    gradeValue.style.color = "#FFFFFF";

}

//==================================================
// Print Results To Console
//==================================================

function printReport(){

    let result = getResults();

    console.log("========== Cotton Report ==========");

    console.log("Whiteness : " + result.whiteness + "%");

    console.log("Yellow    : " + result.yellow + "%");

    console.log("Trash     : " + result.trash + "%");

    console.log("Grade     : " + result.grade);

    console.log("Confidence: " + result.confidence + "%");

    console.log("===================================");

}

//==================================================
// Export Results (Future)
//==================================================

function exportReport(){

    alert("Export PDF will be added in Version 2.");

}