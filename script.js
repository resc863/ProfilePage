// --- Legacy demo code kept for reference, minimized visual impact ---
// We won't render the old calculator demo; keeping patterns for future use.
const CalculatorModule = (function () {
  let result = 0;
  const noop = () => {};
  function add(value) { result += value; }
  function subtract(value) { result -= value; }
  function displayResult() { /* intentionally no-op */ }
  return { add, subtract };
})();

class Subject { constructor(){ this.observers=[];} subscribe(o){this.observers.push(o);} unsubscribe(o){this.observers=this.observers.filter(x=>x!==o);} notify(){this.observers.forEach(o=>o.update());}}
class Observer { constructor(name){this.name=name;} update(){console.log(`${this.name} received notification!`);} }
class Settings { constructor(){ if(Settings.instance) return Settings.instance; this.configuration={}; Settings.instance=this;} set(k,v){this.configuration[k]=v;} get(k){return this.configuration[k];} }

// --- Interactive Intro Page Logic ---
(function () {
  const GITHUB_USER = 'resc863';
  const repoGrid = document.getElementById('repoGrid');
  const repoStatus = document.getElementById('repoStatus');
  const repoSearch = document.getElementById('repoSearch');
  const repoSort = document.getElementById('repoSort');
  const themeToggle = document.getElementById('themeToggle');
  const yearEl = document.getElementById('year');
  const contribImg = document.getElementById('contribImg');

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Theme persistence
  const THEME_KEY = 'theme';
  const setTheme = (mode) => {
    if (!['light','dark'].includes(mode)) return;
    document.documentElement.setAttribute('data-theme', mode === 'dark' ? 'dark' : 'light');
    try { localStorage.setItem(THEME_KEY, mode); } catch {}
  };
  const initTheme = () => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return setTheme(saved);
    } catch {}
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDark ? 'dark' : 'light');
  };
  initTheme();
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      setTheme(current === 'dark' ? 'light' : 'dark');
      // Update fallback contributions colors on theme change
      if (contribImg && contribImg.dataset.fallback === '1') {
        setContribFallbackSrc();
      }
    });
  }

  // Contributions: fallback when direct SVG not shown
  function setContribFallbackSrc() {
    // Use ghchart (GitHub contribution chart as PNG)
    // color param = base color of filled squares; pick theme-aware hues
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const color = isDark ? '38bdf8' : '0ea5e9';
    const bg = isDark ? '0b1220' : 'ffffff';
    const url = `https://ghchart.rshah.org/${color}/${encodeURIComponent(GITHUB_USER)}`;
    // Note: ghchart ignores bg; if needed, we can wrap with container bg.
    contribImg.src = url;
    contribImg.alt = 'GitHub Contributions Chart (fallback)';
    contribImg.classList.add('no-invert');
    contribImg.dataset.fallback = '1';
  }

  if (contribImg) {
    // Some networks/browsers may block the contributions endpoint or return an HTML page (rendered as broken image/X)
    contribImg.addEventListener('error', () => {
      setContribFallbackSrc();
    }, { once: true });
    // If it loaded but looks like a broken box due to CSP, still allow manual toggle to fallback via contextmenu
    contribImg.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      setContribFallbackSrc();
    });
  }

  // Fetch Repositories
  /**
   * GitHub REST API v3: GET /users/{username}/repos
   * We'll paginate to fetch up to 100 repos sorted by updated desc initially.
   */
  async function fetchAllRepos(user) {
    const perPage = 100; // max
    const url = `https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=${perPage}&sort=updated&direction=desc&type=owner`;
    const res = await fetch(url, { headers: { 'Accept': 'application/vnd.github+json' } });
    if (!res.ok) throw new Error(`GitHub API 오류: ${res.status}`);
    return res.json();
  }

  function repoCard(repo) {
    const desc = repo.description ? repo.description : '설명이 없습니다.';
    const lang = repo.language ? `<span class="chip" title="주요 언어">${repo.language}</span>` : '';
    const topics = (repo.topics || []).slice(0, 3).map(t => `<span class="chip">#${t}</span>`).join('');
    const stars = `<span title="Stars">★ ${repo.stargazers_count}</span>`;
    const forks = `<span title="Forks">⑂ ${repo.forks_count}</span>`;
    const upd = new Date(repo.updated_at).toLocaleDateString();
    const homepage = repo.homepage ? `<a class="btn btn-secondary" href="${repo.homepage}" target="_blank" rel="noopener noreferrer">Demo</a>` : '';
    return `
      <article class="card">
        <h3 class="card__title"><a class="card__link" href="${repo.html_url}" target="_blank" rel="noopener noreferrer">${repo.name}</a></h3>
        <p class="card__desc">${escapeHTML(desc)}</p>
        <div class="card__meta">
          ${lang}
          <span class="badge">업데이트: ${upd}</span>
          ${topics}
        </div>
        <div class="card__footer">
          <div class="card__meta">${stars} · ${forks}</div>
          <div class="card__actions">
            <a class="btn btn-secondary" href="${repo.html_url}" target="_blank" rel="noopener noreferrer">Repo</a>
            ${homepage}
          </div>
        </div>
      </article>
    `;
  }

  function escapeHTML(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function renderRepos(repos) {
    if (!repoGrid) return;
    if (!repos || repos.length === 0) {
      repoGrid.innerHTML = '';
      if (repoStatus) repoStatus.textContent = '표시할 리포지토리가 없습니다.';
      return;
    }
    const html = repos.map(repoCard).join('');
    repoGrid.innerHTML = html;
    if (repoStatus) repoStatus.textContent = `${repos.length}개 리포지토리`;
  }

  function applyFilters(allRepos) {
    const q = (repoSearch?.value || '').trim().toLowerCase();
    const sort = repoSort?.value || 'updated';
    let filtered = allRepos;
    if (q) {
      filtered = filtered.filter(r =>
        (r.name && r.name.toLowerCase().includes(q)) ||
        (r.description && r.description.toLowerCase().includes(q))
      );
    }
    if (sort === 'stars') {
      filtered = filtered.slice().sort((a,b) => b.stargazers_count - a.stargazers_count);
    } else if (sort === 'name') {
      filtered = filtered.slice().sort((a,b) => a.name.localeCompare(b.name));
    } else {
      filtered = filtered.slice().sort((a,b) => new Date(b.updated_at) - new Date(a.updated_at));
    }
    renderRepos(filtered);
  }

  async function initRepos() {
    if (!repoGrid || !repoStatus) return;
    try {
      repoStatus.textContent = '리포지토리를 불러오는 중…';
      const repos = await fetchAllRepos(GITHUB_USER);
      // Hide forks to show originals by default, but keep option via search
      const own = repos.filter(r => !r.fork);
      // Try to fetch topics via v3? Note: requires preview header or API v3 includes topics if enabled. We'll proceed with existing.
      window.__ALL_REPOS__ = own;
      applyFilters(own);
    } catch (err) {
      console.error(err);
      repoStatus.textContent = '불러오기에 실패했습니다. 잠시 후 다시 시도해주세요.';
    }
  }

  if (repoSearch) repoSearch.addEventListener('input', () => applyFilters(window.__ALL_REPOS__ || []));
  if (repoSort) repoSort.addEventListener('change', () => applyFilters(window.__ALL_REPOS__ || []));

  // Kick off
  initRepos();
})();
