const subjectInput = document.getElementById("subject-input");
const recallInput = document.getElementById("recall-input");
const overlay = document.getElementById("overlay");
const hideShowBtn = document.getElementById("hide-show-btn");
const showIncorrectBtn = document.getElementById("show-incorrect-btn");
const checkBtn = document.getElementById("check-btn");
const toggleSpacesBtn = document.getElementById("toggle-spaces");
const toggleCaseBtn = document.getElementById("toggle-case");
const togglePunctBtn = document.getElementById("toggle-punct");
const resultDiv = document.getElementById("result");

let ignoreSpaces = false;
let ignoreCase = false;
let ignorePunct = false;
let showIncorrectEnabled = false;

// Hide / Show left text (exactly like before)
hideShowBtn.addEventListener("click", () => {
  const isHidden = subjectInput.classList.toggle("hidden-text");
  subjectInput.classList.toggle("grey-box", isHidden);
  hideShowBtn.textContent = isHidden ? "Show Left Text" : "Hide Left Text";
});

// Toggle Show Incorrect Text
showIncorrectBtn.addEventListener("click", () => {
  showIncorrectEnabled = !showIncorrectEnabled;
  showIncorrectBtn.textContent = `Show Incorrect Text: ${
    showIncorrectEnabled ? "On" : "Off"
  }`;

  recallInput.classList.toggle("recall-hidden", showIncorrectEnabled);
  updateOverlay();
});

// Show only missing/wrong characters in red; missing spaces shown as red underscore
function updateOverlay() {
  if (!showIncorrectEnabled) {
    overlay.innerHTML = "";
    recallInput.style.color = "";
    return;
  }

  // Hide recall text underneath
  recallInput.style.color = "transparent";
  recallInput.style.caretColor = "black";

  const correctRaw = subjectInput.value;
  const userRaw = recallInput.value;

  // Helper: decide if char should be ignored
  function isIgnored(char) {
    if (ignoreSpaces && /\s/.test(char)) return true;
    if (ignorePunct && /[,\.!:;\(\)]/.test(char)) return true;
    return false;
  }

  // Build filtered arrays WITH original index tracking
  function buildFiltered(text) {
    const arr = [];
    for (let i = 0; i < text.length; i++) {
      if (!isIgnored(text[i])) {
        arr.push({
          char: ignoreCase ? text[i].toLowerCase() : text[i],
          rawChar: text[i],
          index: i,
        });
      }
    }
    return arr;
  }

  const correctFiltered = buildFiltered(correctRaw);
  const userFiltered = buildFiltered(userRaw);

  let mismatchIndex = correctFiltered.length; // assume all correct

  // Find first mismatch
  for (let i = 0; i < correctFiltered.length; i++) {
    if (!userFiltered[i] || correctFiltered[i].char !== userFiltered[i].char) {
      mismatchIndex = i;
      break;
    }
  }

  // Render overlay using ORIGINAL left text
  let html = "";
  let filteredPos = 0;

  for (let i = 0; i < correctRaw.length; i++) {
    const ch = correctRaw[i];

    if (isIgnored(ch)) {
      // Ignored chars always shown in black
      html += `<span class="correct">${escapeHtml(ch)}</span>`;
      continue;
    }

    if (filteredPos < mismatchIndex) {
      html += `<span class="correct">${escapeHtml(ch)}</span>`;
    } else {
      const displayChar = ch === " " ? "_" : ch;
      html += `<span class="incorrect">${escapeHtml(displayChar)}</span>`;
    }

    filteredPos++;
  }

  overlay.innerHTML = html;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Real-time updates
recallInput.addEventListener("input", updateOverlay);
subjectInput.addEventListener("input", updateOverlay);
recallInput.addEventListener(
  "scroll",
  () => (overlay.scrollTop = recallInput.scrollTop)
);
function updateToggleButton(btn, isOn, label) {
  btn.textContent = `${label}: ${isOn ? "On" : "Off"}`;
  btn.classList.remove("btn-success", "btn-danger");
  btn.classList.add(isOn ? "btn-success" : "btn-danger");
}

// Tolerance buttons
toggleSpacesBtn.addEventListener("click", () => {
  ignoreSpaces = !ignoreSpaces;
  updateToggleButton(toggleSpacesBtn, ignoreSpaces, "Ignore Spaces");
  updateOverlay();
});

toggleCaseBtn.addEventListener("click", () => {
  ignoreCase = !ignoreCase;
  updateToggleButton(toggleCaseBtn, ignoreCase, "Ignore Capitalization");
  updateOverlay();
});

togglePunctBtn.addEventListener("click", () => {
  ignorePunct = !ignorePunct;
  updateToggleButton(
    togglePunctBtn,
    ignorePunct,
    "Ignore Punctuation (, . ! : ; )"
  );
  updateOverlay();
});
updateToggleButton(toggleSpacesBtn, false, "Ignore Spaces");
updateToggleButton(toggleCaseBtn, false, "Ignore Capitalization");
updateToggleButton(togglePunctBtn, false, "Ignore Punctuation (, . ! : ; )");

// Check Match (with tolerances)
checkBtn.addEventListener("click", () => {
  let a = subjectInput.value;
  let b = recallInput.value;

  if (ignoreCase) {
    a = a.toLowerCase();
    b = b.toLowerCase();
  }
  if (ignoreSpaces) {
    a = a.replace(/\s+/g, "");
    b = b.replace(/\s+/g, "");
  }
  if (ignorePunct) {
    a = a.replace(/[,\.!:;\(\)]/g, "");
    b = b.replace(/[,\.!:;\(\)]/g, "");
  }

  if (a === b && a.trim() !== "") {
    resultDiv.textContent = "Perfect Match!";
    resultDiv.className = "mt-3 text-center alert alert-success";
  } else {
    resultDiv.textContent = "Not quite right yet. Keep trying!";
    resultDiv.className = "mt-3 text-center alert alert-danger";
  }
  resultDiv.style.display = "block";
  updateOverlay();
});
const wipNotice = document.getElementById("wip-notice");
const wipCloseBtn = wipNotice.querySelector(".btn-close");

if (localStorage.getItem("hideWipNotice")) {
  wipNotice.style.display = "none";
}

wipCloseBtn.addEventListener("click", () => {
  wipNotice.style.display = "none";
  localStorage.setItem("hideWipNotice", "true");
});
function autoResizeTextareas() {
  const textareas = [subjectInput, recallInput];

  // Reset heights so scrollHeight is accurate
  textareas.forEach(t => (t.style.height = "auto"));

  // Calculate used height (everything except textareas)
  const container = document.querySelector(".container");
  const containerRect = container.getBoundingClientRect();
  const viewportHeight = window.innerHeight;

  // Space left for textareas
  const availableHeight = viewportHeight - containerRect.top - 40;

  // Split space evenly between the two boxes
  const maxTextareaHeight = Math.max(150, availableHeight / 2);

  textareas.forEach(t => {
    const desiredHeight = t.scrollHeight;
    t.style.height = Math.min(desiredHeight, maxTextareaHeight) + "px";
  });

  // Keep overlay in sync
  overlay.style.height = recallInput.style.height;
}

// Resize on input
subjectInput.addEventListener("input", autoResizeTextareas);
recallInput.addEventListener("input", autoResizeTextareas);

// Resize on window change
window.addEventListener("resize", autoResizeTextareas);

// Initial sizing
autoResizeTextareas();
