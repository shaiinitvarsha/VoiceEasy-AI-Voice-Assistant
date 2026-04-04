const langMap = {
  'en-IN': 'en',
  'hi-IN': 'hi',
  'te-IN': 'te',
  'ta-IN': 'ta'
};

function startVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { alert("Browser not supported! Use Chrome."); return; }

  const rec = new SR();
  rec.lang = document.getElementById('inputLang').value;
  rec.start();

  document.getElementById('status').textContent = "Listening...";

  rec.onresult = e => {
    document.getElementById('inputText').value = e.results[0][0].transcript;
    document.getElementById('status').textContent = "Got it! Now click Translate.";
  };

  rec.onerror = () => {
    document.getElementById('status').textContent = "Mic error! Allow mic permission.";
  };
}

function translateText() {
  const text = document.getElementById('inputText').value.trim();
  if (!text) { alert("Please type or speak something first!"); return; }

  const from = langMap[document.getElementById('inputLang').value] || 'en';
  const to = document.getElementById('outputLang').value;

  document.getElementById('status').textContent = "Translating...";
  document.getElementById('outputText').value = "Please wait...";

  // Google Translate free API
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;

  fetch(url)
    .then(r => r.json())
    .then(data => {
      // Google returns nested array - extract translated text
      let translated = '';
      data[0].forEach(item => {
        if (item[0]) translated += item[0];
      });

      document.getElementById('outputText').value = translated;
      document.getElementById('status').textContent = "Translation done! ✅";
    })
    .catch(() => {
      document.getElementById('status').textContent = "Failed! Check internet connection.";
      document.getElementById('outputText').value = "Translation failed. Try again.";
    });
}

function listenInput() {
  const text = document.getElementById('inputText').value;
  const lang = langMap[document.getElementById('inputLang').value];
  if (!text) { alert("Nothing to speak!"); return; }
  speak(text, lang);
}

function listenOutput() {
  const text = document.getElementById('outputText').value;
  const lang = document.getElementById('outputLang').value;
  if (!text || text === "Please wait...") { alert("Translate first!"); return; }
  speak(text, lang);
}

function speak(text, lang) {
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
  document.getElementById('status').textContent = "Speaking... 🔊";
}

function stopAudio() {
  window.speechSynthesis.cancel();
  document.getElementById('status').textContent = "Stopped.";
}

function clearAll() {
  document.getElementById('inputText').value = '';
  document.getElementById('outputText').value = '';
  document.getElementById('status').textContent = "Cleared!";
}