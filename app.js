// Enhanced JARVIS Virtual Assistant with Multi-language Support

/* ========== CONFIGURATION ========== */
const CONFIG = {
  defaultLanguage: 'uz',
  speechRate: 1,
  speechVolume: 1,
  speechPitch: 1
};

/* ========== LANGUAGE SUPPORT ========== */
const LANGUAGES = [
  { code: 'uz', name: 'Oʻzbekcha', flag: '🇺🇿', voiceCode: 'uz-UZ' },
  { code: 'en', name: 'English', flag: '🇬🇧', voiceCode: 'en-US' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺', voiceCode: 'ru-RU' },
  // ... (other languages with voice codes)
];

const TRANSLATIONS = {
  uz: {
    greeting: "Men Virtual Yordamchi JARVISman, Sizga qanday yordam bera olaman?",
    commands: "Buyruqlar:",
    listening: "Tinglanmoqda...",
    clickToSpeak: "Gapirish uchun bosing",
    morning: "Xayrli tong... Rahbariy",
    afternoon: "Xayrli kun... Janob",
    evening: "Xayrli kech... Janob",
    help: "Sizga qanday yordam bera olaman?",
    initializing: "JARVIS ishga tushirilmoqda...",
    hello: "Assalomu alaykum janob, sizga qanday yordam bera olaman?",
    master: "Siz mening egam va yaratuvchim bo'lsangiz kerak",
    opening: " ochilmoqda...",
    time: "Hozirgi vaqt ",
    date: "Bugun ",
    searching: " haqida qidiryapman",
    found: " haqida quyidagi ma'lumotlarni topdim",
    closing: "Dastur yopilmoqda, xayr!",
    notFound: "Tushunolmadim, qaytadan urinib ko'ring"
  },
  en: {
    // ... (English translations)
  },
  // ... (other language translations)
};

/* ========== DOM ELEMENTS ========== */
const elements = {
  btn: document.querySelector('.talk'),
  content: document.querySelector('.content'),
  languageMenu: document.querySelector('.language-menu'),
  hamburgerBtn: document.querySelector('.hamburger-btn'),
  currentLanguage: document.querySelector('.current-language'),
  languageDropdown: document.querySelector('.language-dropdown'),
  languageList: document.querySelector('.language-list'),
  searchInput: document.querySelector('.search-box input'),
  greetingText: document.getElementById('greeting-text'),
  commandsText: document.getElementById('commands-text'),
  listenText: document.getElementById('listen-text')
};

/* ========== STATE MANAGEMENT ========== */
let currentLang = CONFIG.defaultLanguage;
let isListening = false;
const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();

/* ========== SPEECH FUNCTIONS ========== */
function speak(text) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = CONFIG.speechRate;
  utterance.volume = CONFIG.speechVolume;
  utterance.pitch = CONFIG.speechPitch;
  
  try {
    const langData = LANGUAGES.find(l => l.code === currentLang);
    utterance.lang = langData?.voiceCode || 'en-US';
  } catch(e) {
    console.error("Voice language error:", e);
  }

  window.speechSynthesis.speak(utterance);
}

function wishMe() {
  const hour = new Date().getHours();
  const texts = TRANSLATIONS[currentLang];
  
  if (hour >= 0 && hour < 12) {
    speak(texts.morning);
  } else if (hour >= 12 && hour < 17) {
    speak(texts.afternoon);
  } else {
    speak(texts.evening);
  }
  speak(texts.help);
}

/* ========== VOICE RECOGNITION ========== */
function setupRecognition() {
  recognition.continuous = false;
  recognition.interimResults = false;
  
  try {
    const langData = LANGUAGES.find(l => l.code === currentLang);
    recognition.lang = langData?.voiceCode || 'en-US';
  } catch(e) {
    console.error("Recognition language error:", e);
  }

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    elements.content.textContent = transcript;
    takeCommand(transcript.toLowerCase());
  };

  recognition.onerror = (event) => {
    console.error("Recognition error:", event.error);
    elements.content.textContent = TRANSLATIONS[currentLang].notFound;
    isListening = false;
  };

  recognition.onend = () => {
    if (isListening) {
      recognition.start();
    }
  };
}

/* ========== COMMAND PROCESSING ========== */
function takeCommand(message) {
  const texts = TRANSLATIONS[currentLang];
  
  if (!message) {
    speak(texts.notFound);
    return;
  }

  const commands = [
    {
      keywords: ['salom', 'assalomu alaykum', 'hello', 'hey'],
      action: () => speak(texts.hello)
    },
    {
      keywords: ['men kimman', 'seni kim yaratdi', 'sening egang kim', 'who am i', 'who created you'],
      action: () => speak(texts.master)
    },
    {
      keywords: ['google', 'googil'],
      action: () => {
        window.open("https://google.com", "_blank");
        speak(texts.opening + "Google");
      }
    },
    {
      keywords: ['youtube', 'yutub'],
      action: () => {
        window.open("https://youtube.com", "_blank");
        speak(texts.opening + "YouTube");
      }
    },
    {
      keywords: ['vaqt', 'soat', 'time'],
      action: () => {
        const time = new Date().toLocaleString(currentLang, { 
          hour: "numeric", 
          minute: "numeric",
          second: "numeric"
        });
        speak(texts.time + time);
      }
    },
    {
      keywords: ['yopish', 'chiqish', 'close', 'exit'],
      action: () => {
        speak(texts.closing);
        setTimeout(() => window.close(), 2000);
      }
    }
    // ... (other commands)
  ];

  const matchedCommand = commands.find(cmd => 
    cmd.keywords.some(keyword => message.includes(keyword))
  );

  if (matchedCommand) {
    matchedCommand.action();
  } else {
    // Default action for unknown commands
    window.open(`https://www.google.com/search?q=${encodeURIComponent(message)}`, "_blank");
    speak(`${texts.searching} "${message}"`);
  }
}

/* ========== LANGUAGE SELECTION ========== */
function populateLanguages() {
  elements.languageList.innerHTML = '';
  
  LANGUAGES.forEach(lang => {
    const item = document.createElement('div');
    item.className = `language-item ${lang.code === currentLang ? 'active' : ''}`;
    item.innerHTML = `
      <span class="language-flag">${lang.flag}</span>
      <span class="language-name">${lang.name}</span>
      <span class="language-code">${lang.code.toUpperCase()}</span>
    `;
    item.addEventListener('click', () => changeLanguage(lang.code));
    elements.languageList.appendChild(item);
  });
}

function changeLanguage(langCode) {
  currentLang = langCode;
  localStorage.setItem('preferredLanguage', langCode);
  
  const langData = LANGUAGES.find(l => l.code === langCode);
  elements.currentLanguage.textContent = langCode.toUpperCase();
  
  updateTexts();
  setupRecognition();
  populateLanguages();
  
  // Close dropdown
  elements.languageMenu.classList.remove('active');
}

function updateTexts() {
  const texts = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  elements.greetingText.textContent = texts.greeting;
  elements.commandsText.textContent = texts.commands;
  elements.listenText.textContent = texts.clickToSpeak;
}

/* ========== EVENT LISTENERS ========== */
elements.btn.addEventListener('click', () => {
  if (isListening) {
    recognition.stop();
    isListening = false;
    elements.content.textContent = TRANSLATIONS[currentLang].clickToSpeak;
  } else {
    elements.content.textContent = TRANSLATIONS[currentLang].listening;
    recognition.start();
    isListening = true;
  }
});

elements.hamburgerBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  elements.languageMenu.classList.toggle('active');
});

document.addEventListener('click', () => {
  elements.languageMenu.classList.remove('active');
});

elements.searchInput.addEventListener('input', () => {
  const term = elements.searchInput.value.toLowerCase();
  document.querySelectorAll('.language-item').forEach(item => {
    const name = item.querySelector('.language-name').textContent.toLowerCase();
    const code = item.querySelector('.language-code').textContent.toLowerCase();
    item.style.display = (name.includes(term) || code.includes(term)) ? 'flex' : 'none';
  });
});

/* ========== INITIALIZATION ========== */
function init() {
  // Load preferred language from storage or use default
  const savedLang = localStorage.getItem('preferredLanguage') || CONFIG.defaultLanguage;
  changeLanguage(savedLang);
  
  // Initialize speech recognition
  setupRecognition();
  
  // Initial greeting
  window.addEventListener('load', () => {
    speak(TRANSLATIONS[currentLang].initializing);
    wishMe();
  });
}

// Start the application
document.addEventListener('DOMContentLoaded', init);