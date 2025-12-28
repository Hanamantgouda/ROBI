const recordBtn = document.querySelector(".record"),
  result = document.querySelector(".result"),
  downloadBtn = document.querySelector(".download-text"),
  clearBtn = document.querySelector(".clear"),
  inputLanguage = document.querySelector("#language");

let SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition,  // SpeechRecignition is set of browsers implementation of speech recognise.
  recognition,
  recording = false,
  caretRange = null;

function populateLanguages() {
  languages.forEach((lang) => {
    const option = document.createElement("option");
    option.value = lang.code;
    option.innerHTML = lang.name;
    inputLanguage.appendChild(option);
  });
}

populateLanguages(); // populates the languages in dropdown box.

function speechToText() {
  try {
    recognition = new SpeechRecognition();
    recognition.lang = inputLanguage.value;
    recognition.interimResults = true;
    recordBtn.classList.add("recording");
    recordBtn.querySelector("p").innerHTML = "Listening...";
    recognition.start();

    recognition.onresult = (event) => {
      let finalTranscript = "";

      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        if (caretRange) {
          const span = document.createElement("span");
          span.textContent = finalTranscript;
          caretRange.deleteContents();
          caretRange.insertNode(span);
          caretRange = document.createRange();
          caretRange.setStartAfter(span);
          caretRange.setEndAfter(span);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(caretRange);
        } else {
          result.innerHTML += finalTranscript;
        }

        downloadBtn.disabled = false;
      }
    };

    recognition.onspeechend = () => {
      stopRecording();
    };

    recognition.onerror = (event) => {
      stopRecording();
      handleRecognitionError(event.error);
    };

  } catch (error) {
    recording = false;
    console.log(error);
  }
}

function handleRecognitionError(error) {
  if (error === "no-speech") {
    alert("No speech was detected. Stopping...");
  } else if (error === "audio-capture") {
    alert("No microphone was found. Ensure that a microphone is installed.");
  } else if (error === "not-allowed") {
    alert("Permission to use microphone is blocked.");
  } else if (error === "aborted") {
    alert("Listening Stopped.");
  } else {
    alert("Error occurred in recognition: " + error); 
  }
}

// Record speech button click event listener
recordBtn.addEventListener("click", () => {
  if (!recording) {
    speechToText();
    recording = true;
  } else {
    stopRecording();
  }
});

// Stop recording function
function stopRecording() {
  if (recognition) {
    recognition.stop();
  }
  recordBtn.querySelector("p").innerHTML = "Start Listening";
  recordBtn.classList.remove("recording");
  recording = false;
}

// Save the cursor position when the user clicks in the editable div
result.addEventListener("click", () => {
  const sel = window.getSelection();
  if (sel.rangeCount > 0) {
    caretRange = sel.getRangeAt(0);
  }
});

// Download text button click event listener
downloadBtn.addEventListener("click", () => {
  const textToDownload = getTextContent(result);
  const filename = "speech.txt";
  const blob = new Blob([textToDownload], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();

  setTimeout(() => {
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }, 0);
});

// Function to get clean text content from result
function getTextContent(element) {
  let textContent = "";
  element.childNodes.forEach(node => {
    if (node.nodeType === Node.TEXT_NODE) {
      textContent += node.textContent;
    } else if (node.nodeType === Node.ELEMENT_NODE && node.nodeName === "SPAN") {
      textContent += node.textContent;
    } else if (node.nodeType === Node.ELEMENT_NODE && node.nodeName === "BR") {
      textContent += "\n"; // Handle line breaks
    }
  });
  return textContent.trim();
}

// Clear button click event listener
clearBtn.addEventListener("click", () => {
  result.innerHTML = "";
  downloadBtn.disabled = true;
});
