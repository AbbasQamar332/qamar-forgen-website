/* ========================================
   API CONFIGURATION
======================================== */
const API_BASE = 'http://localhost:3000/api';

function resolveUrl(url) {
  if (!url) return url;
  if (url.startsWith('/uploads/')) return `http://localhost:3000${url}`;
  return url;
}

async function apiGet(endpoint) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`);
    if (!res.ok) throw new Error(`API Error: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`API fetch failed: ${endpoint}`, err);
    return null;
  }
}

/* ========================================
   STATE MANAGEMENT
======================================== */
const state = {
  hero: null,
  skills: [],
  projects: [],
  timelineItems: [],
  timelineImpacts: {},
  hobbies: [],
  socials: [],
  music: null,
  settings: null
};

/* ========================================
   DATA LOADING
======================================== */
async function loadAllData() {
  try {
    const [hero, skills, projects, timelineItems, timelineImpacts, hobbies, socials, music, settings] = 
      await Promise.all([
        apiGet('/hero').catch(() => null),
        apiGet('/skills').catch(() => []),
        apiGet('/projects').catch(() => []),
        apiGet('/timeline/items').catch(() => []),
        apiGet('/timeline/impacts').catch(() => []),
        apiGet('/hobbies').catch(() => []),
        apiGet('/socials').catch(() => []),
        apiGet('/music').catch(() => null),
        apiGet('/settings').catch(() => null)
      ]);

    state.hero = hero;
    state.skills = skills || [];
    state.projects = projects || [];
    state.timelineItems = timelineItems || [];
    state.timelineImpacts = Object.fromEntries((timelineImpacts || []).map(i => [i.project_id, i]));
    state.hobbies = hobbies || [];
    state.socials = socials || [];
    state.music = music;
    state.settings = settings;

    // If API returned no critical data, fall back to static
    if (!state.hero) {
      console.warn('API returned no hero data — using fallback');
      useFallbackData();
    }

    renderAll();
  } catch (err) {
    console.warn('API not available, using fallback static data:', err);
    useFallbackData();
    renderAll();
  }
}

function useFallbackData() {
  state.hero = {
    name: 'Befikir Shimelis',
    subtitle: 'Software Engineering Student, AASTU.',
    gpa: '3.9 GPA',
    photo_url: 'assets/your-photo.jpg',
    typing_phrases: ['I build digital experiences.', 'I love solving problems.', 'I write clean code.']
  };
  state.skills = [
    { name: 'JavaScript', icon_url: 'assets/icons/javascript.svg' },
    { name: 'Python', icon_url: 'assets/icons/python.svg' },
    { name: 'React', icon_url: 'assets/icons/react.svg' },
    { name: 'Node.js', icon_url: 'assets/icons/nodejs.svg' },
    { name: 'Firebase', icon_url: 'assets/icons/firebase.svg' },
    { name: 'C++', icon_url: 'assets/icons/cplusplus.svg' },
    { name: 'Bash', icon_url: 'assets/icons/bash.svg' },
    { name: 'Linux', icon_url: 'assets/icons/linux.svg' }
  ];
  state.projects = [
    { title: 'Archive', description: 'Community-powered library of books and past exams for students.', image_url: 'assets/project1.jpg', live_url: 'https://aastu-archive.web.app', github_url: 'https://github.com/squidward404' },
    { title: 'AASTU-SOCIAL', description: 'An in-campus social media website (Version 2 is under development).', image_url: 'assets/project2.jpg', live_url: 'https://aastu-social.web.app', github_url: 'https://github.com/squidward404' },
    { title: 'WIFI-Crasher', description: 'WiFi security testing suite written in Python. Built for ethical hacking learning.', image_url: 'assets/project3.jpg', live_url: null, github_url: 'https://github.com/squidward404/wifi-crasher' }
  ];
  state.hobbies = [
    { title: 'Drawing', description: 'If I am not working, I love to draw.', image_url: 'assets/drawing1.jpg' },
    { title: 'Football', description: 'I enjoy playing football in my free time.', image_url: 'assets/drawing2.jpg' },
    { title: 'Hiking', description: 'I love exploring nature and going on hiking trips.', image_url: 'assets/drawing3.jpg' }
  ];
  state.socials = [
    { platform: 'GitHub', url: 'https://github.com/squidward404' },
    { platform: 'Telegram', url: 'https://t.me/A_t_o_m_ic' },
    { platform: 'Gmail', url: 'mailto:befikirshimelis20@gmail.com' }
  ];
  state.music = { title: 'Für Elise', artist: 'Beethoven', audio_url: 'assets/music.mp3' };
  state.settings = { recruiter_mode: false, resume_url: 'assets/resume.pdf' };
}

/* ========================================
   RENDER FUNCTIONS
======================================== */
function renderAll() {
  renderHero();
  renderSkills();
  renderProjects();
  renderTimeline();
  renderHobbies();
  renderSocials();
  renderMusic();
  renderSettings();
}

function renderHero() {
  if (!state.hero) return;
  const nameEl = document.querySelector('.profile-name');
  const subtitleEl = document.querySelector('.profile-subtitle');
  const gpaEl = document.querySelector('.gpa-badge');
  const photoEl = document.querySelector('.profile-pic');

  if (nameEl) nameEl.textContent = state.hero.name;
  if (subtitleEl) subtitleEl.textContent = state.hero.subtitle;
  if (gpaEl) gpaEl.textContent = state.hero.gpa;
  if (photoEl) photoEl.src = resolveUrl(state.hero.photo_url);

  if (state.hero.typing_phrases && Array.isArray(state.hero.typing_phrases) && typingText) {
    phrases.length = 0;
    phrases.push(...state.hero.typing_phrases);
  }
}

function renderSkills() {
  const container = document.querySelector('.lang-tags');
  if (!container || !state.skills.length) return;

  container.innerHTML = state.skills.map(skill => `
    <div class="tech-icon" title="${skill.name}">
      <img src="${resolveUrl(skill.icon_url)}" alt="${skill.name}" />
    </div>
  `).join('');
}

function renderProjects() {
  const container = document.getElementById('bounceCards');
  if (!container || !state.projects.length) return;

  container.innerHTML = state.projects.map((project, i) => `
    <div class="bounce-card card-${i}" data-index="${i}" data-project="${project.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}">
      <div class="card-image">
        <img src="${resolveUrl(project.image_url)}" alt="${project.title}" />
      </div>
      <div class="card-content">
        <h3>${project.title}</h3>
        <p>${project.description}</p>
        <div class="card-links">
          <a href="${project.live_url || project.github_url}" target="_blank" class="btn btn-primary">Visit</a>
          <a href="${project.github_url}" target="_blank" class="btn btn-github" title="GitHub">
            <img src="assets/Github.svg" alt="GitHub" class="github-icon" />
          </a>
        </div>
    </div>
  `).join('');

  initBounceCards();
}

function renderTimeline() {
  const track = document.getElementById('timelineTrack');
  if (!track) return;

  const items = state.timelineItems.length ? state.timelineItems : [
    { project_id: 'archive', title: 'Archive — MVP Launch', description: 'Designed the base UI and released core upload/search flow for books and past exams.' },
    { project_id: 'archive', title: 'Archive — Community Contributions', description: 'Added contribution paths so students can submit and discover useful academic resources.' },
    { project_id: 'aastu-social', title: 'AASTU-SOCIAL — Initial Version', description: 'Built the first on-campus social feed and profile interactions for students.' },
    { project_id: 'aastu-social', title: 'AASTU-SOCIAL — Version 2 Planning', description: 'Prepared architecture and improvements for the upcoming iteration now in development.' },
    { project_id: 'wifi-crasher', title: 'WIFI-Crasher — Security Toolkit', description: 'Implemented practical Python workflows to learn and demonstrate ethical testing concepts.' },
    { project_id: 'wifi-crasher', title: 'WIFI-Crasher — Learning Focus', description: 'Refined the project to emphasize safe experimentation and security education.' }
  ];

  track.innerHTML = items.map((t, i) => {
    const projectSlug = (t.projects?.title || t.project_id || '').toLowerCase().replace(/[^a-z0-9]/g, '-');
    const isFirstOfProject = !items.slice(0, i).some(prev => (prev.projects?.title || prev.project_id || '').toLowerCase().replace(/[^a-z0-9]/g, '-') === projectSlug);
    return `
      <article class="timeline-item" data-project="${projectSlug}" ${!isFirstOfProject ? 'hidden' : ''}>
        <span class="timeline-dot"></span>
        <div class="timeline-content">
          <h3>${t.title}</h3>
          <p>${t.description}</p>
        </div>
      </article>
    `;
  }).join('');
}

function renderHobbies() {
  const container = document.getElementById('hobbyCards');
  if (!container || !state.hobbies.length) return;

  container.innerHTML = state.hobbies.map((hobby, i) => `
    <div class="hobby-card hobby-${i}" data-index="${i}">
      <div class="hobby-card-image">
        <img src="${resolveUrl(hobby.image_url)}" alt="${hobby.title}" />
      </div>
      <div class="hobby-card-content">
        <h3>${hobby.title}</h3>
        <p>${hobby.description}</p>
      </div>
  `).join('');

  initHobbyCards();
}

function renderSocials() {
  const container = document.querySelector('.socials');
  if (!container || !state.socials.length) return;

  container.innerHTML = state.socials.map(s => `
    <a href="${s.url}" target="${s.url.startsWith('mailto') ? '_self' : '_blank'}">${s.platform}</a>
  `).join('');
}

function renderMusic() {
  if (!state.music) return;
  const songTitle = document.getElementById('song-title');
  const artistName = document.getElementById('artist-name');
  const audioPlayer = document.getElementById('audio-player');

  if (songTitle) songTitle.textContent = state.music.artist || 'Beethoven';
  if (artistName) artistName.textContent = state.music.title || 'Für Elise';
  if (audioPlayer && state.music.audio_url) audioPlayer.src = resolveUrl(state.music.audio_url);
}

function renderSettings() {
  if (!state.settings) return;

  if (state.settings.recruiter_mode) {
    const toggle = document.getElementById('recruiter-toggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed', 'true');
      toggle.textContent = 'Recruiter Mode: On';
      document.body.classList.add('recruiter-mode');
    }
  }

  if (state.settings.resume_url) {
    const resumeLink = document.getElementById('resume-link');
    if (resumeLink) resumeLink.href = resolveUrl(state.settings.resume_url);
  }

  if (state.settings.theme_color) {
    document.documentElement.style.setProperty('--color-accent', state.settings.theme_color);
  }

  if (state.settings.spotify_color) {
    document.documentElement.style.setProperty('--spotify-green', state.settings.spotify_color);
  }
}

/* ========================================
   TYPING EFFECT
======================================== */
const typingText = document.getElementById('typing-text');
const phrases = [
  "I build digital experiences.",
  "I love solving problems.",
  "I write clean code."
];
let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typingDelay = 100;

function typeEffect() {
  const currentPhrase = phrases[phraseIndex];

  if (isDeleting) {
    typingText.textContent = currentPhrase.substring(0, charIndex - 1);
    charIndex--;
    typingDelay = 50;
  } else {
    typingText.textContent = currentPhrase.substring(0, charIndex + 1);
    charIndex++;
    typingDelay = 100;
  }

  if (!isDeleting && charIndex === currentPhrase.length) {
    isDeleting = true;
    typingDelay = 2000;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    typingDelay = 500;
  }

  setTimeout(typeEffect, typingDelay);
}

/* ========================================
   MUSIC PLAYER
======================================== */
const audioPlayer = document.getElementById('audio-player');
const playBtn = document.getElementById('play-btn');
const progressBar = document.getElementById('progress-bar');
const currentTimeEl = document.getElementById('current-time');
const totalTimeEl = document.getElementById('total-time');
const playingAnimation = document.getElementById('playing-animation');

let isPlaying = false;

function togglePlay() {
  if (!audioPlayer) return;
  if (isPlaying) {
    audioPlayer.pause();
    playBtn.innerHTML = '<path fill-rule="evenodd" d="M21.6 12a9.6 9.6 0 1 1-19.2 0 9.6 9.6 0 0 1 19.2 0ZM8.4 9.6a1.2 1.2 0 1 1 2.4 0v4.8a1.2 1.2 0 1 1-2.4 0V9.6Zm6-1.2a1.2 1.2 0 0 0-1.2 1.2v4.8a1.2 1.2 0 1 0 2.4 0V9.6a1.2 1.2 0 0 0-1.2-1.2Z" clip-rule="evenodd"></path>';
    playBtn.classList.remove('playing');
    playingAnimation.classList.add('paused');
  } else {
    audioPlayer.play();
    playBtn.innerHTML = '<path fill-rule="evenodd" d="M21.6 12a9.6 9.6 0 1 1-19.2 0 9.6 9.6 0 0 1 19.2 0ZM7.2 9.6a1.2 1.2 0 0 1 2.4 0v4.8a1.2 1.2 0 0 1-2.4 0V9.6Zm6 0a1.2 1.2 0 0 1 2.4 0v4.8a1.2 1.2 0 0 1-2.4 0V9.6Z" clip-rule="evenodd"></path>';
    playBtn.classList.add('playing');
    playingAnimation.classList.remove('paused');
  }
  isPlaying = !isPlaying;
}

function updateProgress() {
  if (!audioPlayer) return;
  const { currentTime, duration } = audioPlayer;
  if (duration) {
    const progressPercent = (currentTime / duration) * 100;
    progressBar.style.width = `${progressPercent}%`;
    currentTimeEl.textContent = formatTime(currentTime);
    totalTimeEl.textContent = formatTime(duration);
  }
}

function formatTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

if (playBtn) playBtn.addEventListener('click', togglePlay);
if (audioPlayer) {
  audioPlayer.addEventListener('timeupdate', updateProgress);
  audioPlayer.addEventListener('ended', () => {
    isPlaying = false;
    playBtn.innerHTML = '<path fill-rule="evenodd" d="M21.6 12a9.6 9.6 0 1 1-19.2 0 9.6 9.6 0 0 1 19.2 0ZM8.4 9.6a1.2 1.2 0 1 1 2.4 0v4.8a1.2 1.2 0 1 1-2.4 0V9.6Zm6-1.2a1.2 1.2 0 0 0-1.2 1.2v4.8a1.2 1.2 0 1 0 2.4 0V9.6a1.2 1.2 0 0 0-1.2-1.2Z" clip-rule="evenodd"></path>';
    playBtn.classList.remove('playing');
    playingAnimation.classList.add('paused');
  });
}

/* ========================================
   BOUNCE CARDS
======================================== */
function initBounceCards() {
  const container = document.getElementById('bounceCards');
  if (!container) return;
  const cards = container.querySelectorAll('.bounce-card');
  if (!cards.length) return;

  cards.forEach((card, i) => {
    const angle = (i / cards.length) * Math.PI * 0.5 - Math.PI * 0.25;
    const radius = 80;
    const x = Math.sin(angle) * radius;
    const y = Math.cos(angle) * radius * 0.3;
    const rotation = (i - 1) * 8;

    card.style.transform = `translate(${x}px, ${y}px) rotate(${rotation}deg)`;

    card.addEventListener('mouseenter', () => {
      cards.forEach((c, j) => {
        if (i === j) {
          c.style.transform = `translate(${x}px, ${y - 20}px) rotate(0deg) scale(1.05)`;
          c.style.zIndex = '10';
        } else {
          c.style.opacity = '0.6';
        }
      });
    });

    card.addEventListener('mouseleave', () => {
      cards.forEach((c, j) => {
        const a = (j / cards.length) * Math.PI * 0.5 - Math.PI * 0.25;
        const r = 80;
        const cx = Math.sin(a) * r;
        const cy = Math.cos(a) * r * 0.3;
        const rot = (j - 1) * 8;
        c.style.transform = `translate(${cx}px, ${cy}px) rotate(${rot}deg)`;
        c.style.zIndex = '1';
        c.style.opacity = '1';
      });
    });
  });
}

/* ========================================
   HOBBY CARDS
======================================== */
function initHobbyCards() {
  const container = document.getElementById('hobbyCards');
  if (!container) return;
  const cards = container.querySelectorAll('.hobby-card');
  if (!cards.length) return;

  cards.forEach((card, i) => {
    const angle = (i / cards.length) * Math.PI * 0.5 - Math.PI * 0.25;
    const radius = 60;
    const x = Math.sin(angle) * radius;
    const y = Math.cos(angle) * radius * 0.3;
    const rotation = (i - 1) * 10;

    card.style.transform = `translate(${x}px, ${y}px) rotate(${rotation}deg)`;

    card.addEventListener('mouseenter', () => {
      cards.forEach((c, j) => {
        if (i === j) {
          c.style.transform = `translate(${x}px, ${y - 20}px) rotate(0deg) scale(1.05)`;
          c.style.zIndex = '10';
        } else {
          c.style.opacity = '0.6';
        }
      });
    });

    card.addEventListener('mouseleave', () => {
      cards.forEach((c, j) => {
        const a = (j / cards.length) * Math.PI * 0.5 - Math.PI * 0.25;
        const r = 60;
        const cx = Math.sin(a) * r;
        const cy = Math.cos(a) * r * 0.3;
        const rot = (j - 1) * 10;
        c.style.transform = `translate(${cx}px, ${cy}px) rotate(${rot}deg)`;
        c.style.zIndex = '1';
        c.style.opacity = '1';
      });
    });
  });
}

/* ========================================
   SKILL BARS ANIMATION
======================================== */
function initSkillBars() {
  const skillFills = document.querySelectorAll('.skill-fill');
  if (!skillFills.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        const level = fill.dataset.level || '0';
        setTimeout(() => {
          fill.style.width = `${level}%`;
        }, 200);
        observer.unobserve(fill);
      }
    });
  }, { threshold: 0.3 });

  skillFills.forEach(fill => observer.observe(fill));
}

/* ========================================
   COMMAND PALETTE
======================================== */
const commandPalette = document.getElementById('command-palette-overlay');
const commandInput = document.getElementById('command-input');
const commandList = document.getElementById('command-list');

const commands = [
  { key: 'resume', label: 'Download Resume', action: () => document.getElementById('resume-link')?.click() },
  { key: 'github', label: 'Open GitHub', action: () => window.open('https://github.com/squidward404', '_blank') },
  { key: 'telegram', label: 'Open Telegram', action: () => window.open('https://t.me/A_t_o_m_ic', '_blank') },
  { key: 'email', label: 'Send Email', action: () => window.location.href = 'mailto:befikirshimelis20@gmail.com' },
  { key: 'recruiter', label: 'Toggle Recruiter Mode', action: () => document.getElementById('recruiter-toggle')?.click() },
  { key: 'skills', label: 'Go to Skills', action: () => document.getElementById('skills-experience')?.scrollIntoView({ behavior: 'smooth' }) },
  { key: 'projects', label: 'Go to Projects', action: () => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }) },
  { key: 'timeline', label: 'Go to Timeline', action: () => document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' }) },
  { key: 'hobbies', label: 'Go to Hobbies', action: () => document.getElementById('hobbies')?.scrollIntoView({ behavior: 'smooth' }) },
];

function openCommandPalette() {
  if (!commandPalette) return;
  commandPalette.hidden = false;
  commandInput.value = '';
  renderCommands(commands);
  commandInput.focus();
}

function closeCommandPalette() {
  if (commandPalette) commandPalette.hidden = true;
}

function renderCommands(filtered) {
  if (!commandList) return;
  commandList.innerHTML = '';
  filtered.forEach((cmd, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="cmd-key">${cmd.key}</span><span>${cmd.label}</span>`;
    if (i === 0) li.classList.add('active');
    li.addEventListener('click', () => {
      cmd.action();
      closeCommandPalette();
    });
    commandList.appendChild(li);
  });
}

if (commandInput) {
  commandInput.addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase();
    const filtered = commands.filter(c => c.key.includes(val) || c.label.toLowerCase().includes(val));
    renderCommands(filtered);
  });

  commandInput.addEventListener('keydown', (e) => {
    const items = commandList.querySelectorAll('li');
    let activeIdx = Array.from(items).findIndex(li => li.classList.contains('active'));

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (items[activeIdx]) items[activeIdx].classList.remove('active');
      activeIdx = (activeIdx + 1) % items.length;
      if (items[activeIdx]) items[activeIdx].classList.add('active');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (items[activeIdx]) items[activeIdx].classList.remove('active');
      activeIdx = (activeIdx - 1 + items.length) % items.length;
      if (items[activeIdx]) items[activeIdx].classList.add('active');
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (items[activeIdx]) items[activeIdx].click();
    } else if (e.key === 'Escape') {
      closeCommandPalette();
    }
  });
}

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    if (commandPalette?.hidden) openCommandPalette();
    else closeCommandPalette();
  } else if (e.key === 'Escape') {
    closeCommandPalette();
  }
});

/* ========================================
   RECRUITER MODE
======================================== */
const recruiterToggle = document.getElementById('recruiter-toggle');
if (recruiterToggle) {
  recruiterToggle.addEventListener('click', () => {
    const isActive = recruiterToggle.getAttribute('aria-pressed') === 'true';
    recruiterToggle.setAttribute('aria-pressed', !isActive);
    recruiterToggle.textContent = `Recruiter Mode: ${!isActive ? 'On' : 'Off'}`;
    document.body.classList.toggle('recruiter-mode', !isActive);
  });
}

/* ========================================
   TIMELINE TABS
======================================== */
const timelineTabs = document.getElementById('timelineTabs');
const timelineTrack = document.getElementById('timelineTrack');
const projectImpact = document.getElementById('projectImpact');

const impactData = {
  archive: {
    title: 'Archive Impact Snapshot',
    summary: 'A resource hub helping students quickly find books and past exams.',
    metrics: ['Fast search experience', 'Community submissions', 'Accessible from any device'],
    next: [
      'Add smarter resource filtering by semester and course.',
      'Introduce trusted uploader reputation and moderation tools.',
      'Improve analytics for most useful resources.'
    ]
  },
  'aastu-social': {
    title: 'AASTU-SOCIAL Impact Snapshot',
    summary: 'An in-campus social platform connecting students.',
    metrics: ['Student profiles', 'Social feed', 'Real-time interactions'],
    next: [
      'Rebuild with improved architecture for Version 2.',
      'Add event and group features.',
      'Enhance moderation and reporting tools.'
    ]
  },
  'wifi-crasher': {
    title: 'WIFI-Crasher Impact Snapshot',
    summary: 'A Python toolkit for learning ethical WiFi security testing.',
    metrics: ['Educational focus', 'Python automation', 'Security awareness'],
    next: [
      'Expand with more network scanning features.',
      'Add detailed reporting and logging.',
      'Create interactive learning guides.'
    ]
  }
};

if (timelineTabs) {
  timelineTabs.addEventListener('click', (e) => {
    if (!e.target.classList.contains('timeline-tab')) return;

    timelineTabs.querySelectorAll('.timeline-tab').forEach(t => t.classList.remove('active'));
    e.target.classList.add('active');

    const project = e.target.dataset.project;

    // Filter timeline items
    timelineTrack.querySelectorAll('.timeline-item').forEach(item => {
      item.hidden = item.dataset.project !== project;
    });

    // Update impact
    const data = impactData[project];
    if (data && projectImpact) {
      document.getElementById('impact-title').textContent = data.title;
      document.getElementById('impact-summary').textContent = data.summary;
      document.getElementById('impact-metric-1').textContent = data.metrics[0];
      document.getElementById('impact-metric-2').textContent = data.metrics[1];
      document.getElementById('impact-metric-3').textContent = data.metrics[2];
      document.getElementById('impact-next-1').textContent = data.next[0];
      document.getElementById('impact-next-2').textContent = data.next[1];
      document.getElementById('impact-next-3').textContent = data.next[2];
    }
  });
}

/* ========================================
   RESUME DOWNLOAD
======================================== */
function initResumeDownload(triggerId, statusId) {
  const trigger = document.getElementById(triggerId);
  const status = document.getElementById(statusId);
  if (!trigger) return;

  trigger.addEventListener('click', () => {
    trigger.dataset.state = 'loading';
    trigger.querySelector('.resume-command').textContent = 'Downloading...';
    if (status) status.textContent = 'Preparing download...';

    setTimeout(() => {
      trigger.dataset.state = 'done';
      trigger.querySelector('.resume-command').textContent = 'Downloaded!';
      if (status) status.textContent = 'Resume downloaded successfully.';
      document.getElementById('resume-link')?.click();

      setTimeout(() => {
        trigger.dataset.state = 'idle';
        trigger.querySelector('.resume-command').textContent = './download_resume.sh';
        if (status) status.textContent = trigger.dataset.idleMessage;
      }, 3000);
    }, 1500);
  });
}

/* ========================================
   PARTICLES
======================================== */
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const particles = [];
  const particleCount = 50;

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 2 + 1,
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: (Math.random() - 0.5) * 0.5,
      opacity: Math.random() * 0.5 + 0.1
    });
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
      p.x += p.speedX;
      p.y += p.speedY;

      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
      ctx.fill();
    });

    requestAnimationFrame(animate);
  }
  animate();
}

/* ========================================
   3D BACKGROUND
======================================== */
function init3D() {
  const canvas = document.getElementById('canvas3d');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Create a wireframe torus
  const geometry = new THREE.TorusKnotGeometry(10, 3, 100, 16);
  const material = new THREE.MeshBasicMaterial({
    color: 0x7317cf,
    wireframe: true,
    transparent: true,
    opacity: 0.15
  });
  const torus = new THREE.Mesh(geometry, material);
  scene.add(torus);

  camera.position.z = 30;

  function animate() {
    requestAnimationFrame(animate);
    torus.rotation.x += 0.001;
    torus.rotation.y += 0.002;
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

/* ========================================
   SCROLL ANIMATIONS
======================================== */
function initScrollAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  gsap.utils.toArray('.section').forEach(section => {
    gsap.from(section.querySelectorAll('h2, .content > *'), {
      y: 50,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 80%',
        toggleActions: 'play none none none'
      }
    });
  });

  // Skill bars section animation
  const skillsSection = document.getElementById('skills-experience');
  if (skillsSection) {
    gsap.from(skillsSection.querySelectorAll('.skill-category, .exp-item'), {
      y: 40,
      opacity: 0,
      duration: 0.6,
      stagger: 0.1,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: skillsSection,
        start: 'top 75%',
        toggleActions: 'play none none none'
      }
    });
  }
}

/* ========================================
   INITIALIZATION
======================================== */
document.addEventListener('DOMContentLoaded', () => {
  loadAllData();
  if (typingText) setTimeout(typeEffect, 1000);
  initBounceCards();
  initHobbyCards();
  initResumeDownload('resume-footer-trigger', 'resume-footer-status');
  initParticles();
  init3D();
  initScrollAnimations();
  initSkillBars();
});
