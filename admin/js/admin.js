/* ========================================
   ADMIN DASHBOARD
======================================== */
const API_BASE = 'http://localhost:3000/api';

function resolveUrl(url) {
  if (!url) return url;
  if (url.startsWith('/uploads/')) return `http://localhost:3000${url}`;
  return url;
}

let authToken = localStorage.getItem('adminToken');
let currentSection = 'hero';

// Redirect if not logged in
if (!authToken) {
  window.location.href = 'index.html';
}

/* ========================================
   API HELPERS
======================================== */
async function apiGet(endpoint) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Authorization': `Bearer ${authToken}` }
  });
  if (res.status === 401 || res.status === 403) {
    logout();
    throw new Error('Session expired');
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function apiPost(endpoint, data, isFormData = false) {
  const options = {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${authToken}` }
  };
  if (isFormData) {
    options.body = data;
  } else {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(data);
  }
  const res = await fetch(`${API_BASE}${endpoint}`, options);
  if (res.status === 401 || res.status === 403) { logout(); throw new Error('Session expired'); }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function apiPut(endpoint, data, isFormData = false) {
  const options = {
    method: 'PUT',
    headers: { 'Authorization': `Bearer ${authToken}` }
  };
  if (isFormData) {
    options.body = data;
  } else {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(data);
  }
  const res = await fetch(`${API_BASE}${endpoint}`, options);
  if (res.status === 401 || res.status === 403) { logout(); throw new Error('Session expired'); }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function apiDelete(endpoint) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${authToken}` }
  });
  if (res.status === 401 || res.status === 403) { logout(); throw new Error('Session expired'); }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/* ========================================
   TOAST NOTIFICATIONS
======================================== */
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

/* ========================================
   NAVIGATION
======================================== */
function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const section = item.dataset.section;
      switchSection(section);
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
    });
  });

  document.getElementById('logout-btn').addEventListener('click', logout);

  // Timeline tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
  });
}

function switchSection(section) {
  currentSection = section;
  document.querySelectorAll('.section-content').forEach(s => s.classList.remove('active'));
  document.getElementById(`section-${section}`).classList.add('active');

  const titles = {
    hero: ['Hero Editor', 'Edit your profile information'],
    skills: ['Skills Manager', 'Manage your tech stack'],
    projects: ['Projects Manager', 'Manage your portfolio projects'],
    timeline: ['Timeline Manager', 'Manage project milestones and impacts'],
    hobbies: ['Hobbies Manager', 'Manage your hobby cards'],
    socials: ['Social Links Manager', 'Manage your social links'],
    music: ['Music Settings', 'Update your current track'],
    settings: ['Site Settings', 'Configure site-wide settings']
  };

  document.getElementById('page-title').textContent = titles[section][0];
  document.getElementById('page-desc').textContent = titles[section][1];

  // Refresh data for this section
  loadSectionData(section);
}

function logout() {
  localStorage.removeItem('adminToken');
  window.location.href = 'index.html';
}

/* ========================================
   DATA LOADING PER SECTION
======================================== */
async function loadSectionData(section) {
  try {
    switch (section) {
      case 'hero': {
        const hero = await apiGet('/hero');
        if (hero) {
          document.getElementById('hero-name').value = hero.name || '';
          document.getElementById('hero-subtitle').value = hero.subtitle || '';
          document.getElementById('hero-gpa').value = hero.gpa || '';
          document.getElementById('hero-phrases').value = (hero.typing_phrases || []).join('\n');
        }
        break;
      }
      case 'skills': {
        const skills = await apiGet('/skills');
        renderSkillsTable(skills || []);
        break;
      }
      case 'projects': {
        const projects = await apiGet('/projects/all');
        renderProjectsTable(projects || []);
        updateProjectSelects(projects || []);
        break;
      }
      case 'timeline': {
        const tItems = await apiGet('/timeline/items');
        const tImpacts = await apiGet('/timeline/impacts');
        renderTimelineTable(tItems || []);
        updateImpactProjects(tImpacts || []);
        break;
      }
      case 'hobbies': {
        const hobbies = await apiGet('/hobbies');
        renderHobbiesTable(hobbies || []);
        break;
      }
      case 'socials': {
        const socials = await apiGet('/socials/all');
        renderSocialsTable(socials || []);
        break;
      }
      case 'music': {
        const music = await apiGet('/music');
        if (music) {
          document.getElementById('music-artist').value = music.artist || '';
          document.getElementById('music-title').value = music.title || '';
        }
        break;
      }
      case 'settings': {
        const settings = await apiGet('/settings');
        if (settings) {
          document.getElementById('settings-theme').value = settings.theme_color || '#7317cf';
          document.getElementById('settings-spotify').value = settings.spotify_color || '#1db954';
          document.getElementById('settings-recruiter').checked = settings.recruiter_mode || false;
        }
        break;
      }
    }
  } catch (err) {
    console.error(`Failed to load ${section}:`, err);
    showToast(`Failed to load ${section} data`, 'error');
  }
}

/* ========================================
   RENDER TABLES
======================================== */
function renderSkillsTable(skills) {
  const tbody = document.querySelector('#skills-table tbody');
  tbody.innerHTML = skills.map(s => `
    <tr>
      <td><img src="${resolveUrl(s.icon_url)}" class="img-preview" alt="${s.name}" /></td>
      <td>${s.name}</td>
      <td>${s.category}</td>
      <td>${s.display_order}</td>
      <td>
        <button class="btn-danger btn-sm" onclick="deleteSkill('${s.id}')">Delete</button>
      </td>
    </tr>
  `).join('');
}

function renderProjectsTable(projects) {
  const tbody = document.querySelector('#projects-table tbody');
  tbody.innerHTML = projects.map(p => `
    <tr>
      <td><img src="${resolveUrl(p.image_url)}" class="img-preview" alt="${p.title}" /></td>
      <td>${p.title}</td>
      <td>${p.live_url ? '<a href="' + p.live_url + '" target="_blank">Link</a>' : '—'}</td>
      <td><span class="badge ${p.is_active ? 'badge-success' : 'badge-inactive'}">${p.is_active ? 'Active' : 'Inactive'}</span></td>
      <td>
        <button class="btn-danger btn-sm" onclick="deleteProject('${p.id}')">Delete</button>
      </td>
    </tr>
  `).join('');
}

function renderTimelineTable(items) {
  const tbody = document.querySelector('#timeline-table tbody');
  tbody.innerHTML = items.map(t => `
    <tr>
      <td>${t.projects?.title || '—'}</td>
      <td>${t.title}</td>
      <td>${t.display_order}</td>
      <td>
        <button class="btn-danger btn-sm" onclick="deleteTimelineItem('${t.id}')">Delete</button>
      </td>
    </tr>
  `).join('');
}

function renderHobbiesTable(hobbies) {
  const tbody = document.querySelector('#hobbies-table tbody');
  tbody.innerHTML = hobbies.map(h => `
    <tr>
      <td><img src="${resolveUrl(h.image_url)}" class="img-preview" alt="${h.title}" /></td>
      <td>${h.title}</td>
      <td>${h.display_order}</td>
      <td>
        <button class="btn-danger btn-sm" onclick="deleteHobby('${h.id}')">Delete</button>
      </td>
    </tr>
  `).join('');
}

function renderSocialsTable(socials) {
  const tbody = document.querySelector('#socials-table tbody');
  tbody.innerHTML = socials.map(s => `
    <tr>
      <td>${s.platform}</td>
      <td><a href="${s.url}" target="_blank">${s.url}</a></td>
      <td><span class="badge ${s.is_active ? 'badge-success' : 'badge-inactive'}">${s.is_active ? 'Active' : 'Inactive'}</span></td>
      <td>
        <button class="btn-danger btn-sm" onclick="deleteSocial('${s.id}')">Delete</button>
      </td>
    </tr>
  `).join('');
}

function updateProjectSelects(projects) {
  const selects = [document.getElementById('timeline-project'), document.getElementById('impact-project')];
  const options = projects.map(p => `<option value="${p.id}">${p.title}</option>`).join('');
  selects.forEach(s => { if (s) s.innerHTML = options; });
}

function updateImpactProjects(impacts) {
  const select = document.getElementById('impact-project');
  if (!select || !impacts.length) return;
  
  select.addEventListener('change', () => {
    const impact = impacts.find(i => i.project_id === select.value);
    if (impact) {
      document.getElementById('impact-title-input').value = impact.title || '';
      document.getElementById('impact-summary-input').value = impact.summary || '';
      document.getElementById('impact-metrics').value = (impact.metrics || []).join(', ');
      document.getElementById('impact-next').value = (impact.next_steps || []).join(', ');
    } else {
      document.getElementById('impact-form').reset();
    }
  });
  
  select.dispatchEvent(new Event('change'));
}

/* ========================================
   FORM HANDLERS
======================================== */
function initForms() {
  // Hero
  document.getElementById('hero-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', document.getElementById('hero-name').value);
    formData.append('subtitle', document.getElementById('hero-subtitle').value);
    formData.append('gpa', document.getElementById('hero-gpa').value);
    const phrases = document.getElementById('hero-phrases').value.split('\n').filter(p => p.trim());
    formData.append('typing_phrases', JSON.stringify(phrases));
    const photoFile = document.getElementById('hero-photo').files[0];
    if (photoFile) formData.append('photo', photoFile);

    try {
      await apiPut('/hero', formData, true);
      showToast('Hero updated successfully');
    } catch (err) {
      showToast('Failed to update hero', 'error');
    }
  });

  // Skills
  document.getElementById('skill-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', document.getElementById('skill-name').value);
    formData.append('category', document.getElementById('skill-category').value);
    formData.append('display_order', document.getElementById('skill-order').value || '0');
    const iconFile = document.getElementById('skill-icon').files[0];
    if (iconFile) formData.append('icon', iconFile);

    try {
      await apiPost('/skills', formData, true);
      showToast('Skill added');
      document.getElementById('skill-form').reset();
      loadSectionData('skills');
    } catch (err) {
      showToast('Failed to add skill', 'error');
    }
  });

  // Projects
  document.getElementById('project-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', document.getElementById('project-title').value);
    formData.append('description', document.getElementById('project-desc').value);
    formData.append('display_order', document.getElementById('project-order').value || '0');
    formData.append('live_url', document.getElementById('project-live').value);
    formData.append('github_url', document.getElementById('project-github').value);
    formData.append('is_active', document.getElementById('project-active').value);
    const imageFile = document.getElementById('project-image').files[0];
    if (imageFile) formData.append('image', imageFile);

    try {
      await apiPost('/projects', formData, true);
      showToast('Project added');
      document.getElementById('project-form').reset();
      loadSectionData('projects');
    } catch (err) {
      showToast('Failed to add project', 'error');
    }
  });

  // Timeline Items
  document.getElementById('timeline-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      project_id: document.getElementById('timeline-project').value,
      title: document.getElementById('timeline-title').value,
      description: document.getElementById('timeline-desc').value,
      display_order: parseInt(document.getElementById('timeline-order').value) || 0
    };

    try {
      await apiPost('/timeline/items', data);
      showToast('Timeline item added');
      document.getElementById('timeline-form').reset();
      loadSectionData('timeline');
    } catch (err) {
      showToast('Failed to add timeline item', 'error');
    }
  });

  // Impact
  document.getElementById('impact-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const projectId = document.getElementById('impact-project').value;
    const data = {
      title: document.getElementById('impact-title-input').value,
      summary: document.getElementById('impact-summary-input').value,
      metrics: document.getElementById('impact-metrics').value.split(',').map(s => s.trim()).filter(Boolean),
      next_steps: document.getElementById('impact-next').value.split(',').map(s => s.trim()).filter(Boolean)
    };

    try {
      await apiPut(`/timeline/impacts/${projectId}`, data);
      showToast('Impact snapshot updated');
    } catch (err) {
      showToast('Failed to update impact', 'error');
    }
  });

  // Hobbies
  document.getElementById('hobby-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', document.getElementById('hobby-title').value);
    formData.append('description', document.getElementById('hobby-desc').value);
    formData.append('display_order', document.getElementById('hobby-order').value || '0');
    const imageFile = document.getElementById('hobby-image').files[0];
    if (imageFile) formData.append('image', imageFile);

    try {
      await apiPost('/hobbies', formData, true);
      showToast('Hobby added');
      document.getElementById('hobby-form').reset();
      loadSectionData('hobbies');
    } catch (err) {
      showToast('Failed to add hobby', 'error');
    }
  });

  // Socials
  document.getElementById('social-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      platform: document.getElementById('social-platform').value,
      url: document.getElementById('social-url').value,
      display_order: parseInt(document.getElementById('social-order').value) || 0,
      is_active: document.getElementById('social-active').value === 'true'
    };

    try {
      await apiPost('/socials', data);
      showToast('Social link added');
      document.getElementById('social-form').reset();
      loadSectionData('socials');
    } catch (err) {
      showToast('Failed to add social link', 'error');
    }
  });

  // Music
  document.getElementById('music-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', document.getElementById('music-title').value);
    formData.append('artist', document.getElementById('music-artist').value);
    const audioFile = document.getElementById('music-audio').files[0];
    if (audioFile) formData.append('audio', audioFile);

    try {
      await apiPut('/music', formData, true);
      showToast('Music track updated');
    } catch (err) {
      showToast('Failed to update music', 'error');
    }
  });

  // Settings
  document.getElementById('settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('theme_color', document.getElementById('settings-theme').value);
    formData.append('spotify_color', document.getElementById('settings-spotify').value);
    formData.append('recruiter_mode', document.getElementById('settings-recruiter').checked);
    const resumeFile = document.getElementById('settings-resume').files[0];
    if (resumeFile) formData.append('resume', resumeFile);

    try {
      await apiPut('/settings', formData, true);
      showToast('Settings saved');
    } catch (err) {
      showToast('Failed to save settings', 'error');
    }
  });
}

/* ========================================
   DELETE FUNCTIONS
======================================== */
async function deleteSkill(id) {
  if (!confirm('Delete this skill?')) return;
  try {
    await apiDelete(`/skills/${id}`);
    showToast('Skill deleted');
    loadSectionData('skills');
  } catch (err) {
    showToast('Failed to delete skill', 'error');
  }
}

async function deleteProject(id) {
  if (!confirm('Delete this project?')) return;
  try {
    await apiDelete(`/projects/${id}`);
    showToast('Project deleted');
    loadSectionData('projects');
  } catch (err) {
    showToast('Failed to delete project', 'error');
  }
}

async function deleteTimelineItem(id) {
  if (!confirm('Delete this timeline item?')) return;
  try {
    await apiDelete(`/timeline/items/${id}`);
    showToast('Timeline item deleted');
    loadSectionData('timeline');
  } catch (err) {
    showToast('Failed to delete timeline item', 'error');
  }
}

async function deleteHobby(id) {
  if (!confirm('Delete this hobby?')) return;
  try {
    await apiDelete(`/hobbies/${id}`);
    showToast('Hobby deleted');
    loadSectionData('hobbies');
  } catch (err) {
    showToast('Failed to delete hobby', 'error');
  }
}

async function deleteSocial(id) {
  if (!confirm('Delete this social link?')) return;
  try {
    await apiDelete(`/socials/${id}`);
    showToast('Social link deleted');
    loadSectionData('socials');
  } catch (err) {
    showToast('Failed to delete social link', 'error');
  }
}

/* ========================================
   INITIALIZATION
======================================== */
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initForms();
  loadSectionData('hero');
});
