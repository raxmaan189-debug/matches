// ===== ZABUUxFUTBALL static site =====

const CHANNEL_URL = "https://youtube.com/@zabuuxfutbal";
const STORAGE_KEY = "zabuux_matches_v1";

const SEED = [
  { id:"demo-1", title:"Real Madrid vs Barcelona — El Clásico Highlights", competition:"La Liga", date:"2026-04-21", url:CHANNEL_URL },
  { id:"demo-2", title:"Manchester City vs Liverpool — Premier League", competition:"Premier League", date:"2026-04-14", url:CHANNEL_URL },
];

// ---- Storage ----
function loadMatches(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw){ localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED)); return [...SEED]; }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...SEED];
  }catch{ return [...SEED]; }
}
function saveMatches(arr){ localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); }

// ---- YouTube thumbnail ----
function getYouTubeId(url){
  try{
    const u = new URL(url);
    if(u.hostname.includes("youtu.be")) return u.pathname.slice(1);
    if(u.searchParams.get("v")) return u.searchParams.get("v");
    const m = u.pathname.match(/\/(embed|shorts)\/([^/?]+)/);
    if(m) return m[2];
  }catch{}
  return null;
}
function getThumb(url){
  const id = getYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

// ---- Render ----
function matchCard(m, withDelete){
  const thumb = getThumb(m.url);
  const thumbHtml = thumb
    ? `<img class="match-thumb" src="${thumb}" alt="${m.title}" loading="lazy"/>`
    : `<div class="match-thumb" style="display:flex;align-items:center;justify-content:center;font-size:3rem">⚽</div>`;
  return `
    <article class="match-card">
      ${thumbHtml}
      <div class="match-body">
        <h4>${escapeHtml(m.title)}</h4>
        <div class="match-meta">
          ${m.competition ? `<span>🏆 ${escapeHtml(m.competition)}</span>` : ""}
          ${m.date ? `<span>📅 ${escapeHtml(m.date)}</span>` : ""}
        </div>
        <div class="match-actions">
          <a href="${m.url}" target="_blank" rel="noopener" class="btn btn-primary">▶ Watch</a>
          ${withDelete ? `<button class="btn btn-danger" data-del="${m.id}">Delete</button>` : ""}
        </div>
      </div>
    </article>`;
}
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

function render(){
  const matches = loadMatches();
  const featured = document.getElementById("featured-matches");
  const all = document.getElementById("all-matches");
  if(featured){
    featured.innerHTML = matches.slice(0,3).map(m=>matchCard(m,false)).join("") || `<p class="empty">No matches yet.</p>`;
  }
  if(all){
    all.innerHTML = matches.length ? matches.map(m=>matchCard(m,false)).join("") : `<p class="empty">No matches available.</p>`;
  }
}

// ---- Routing (hash) ----
function showPage(name){
  document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
  document.querySelectorAll(".nav-link").forEach(l=>l.classList.toggle("active", l.dataset.page===name));
  const target = document.getElementById("page-"+name);
  if(target) target.classList.add("active");
  else document.getElementById("page-home").classList.add("active");
  window.scrollTo({top:0,behavior:"smooth"});
}
function routeFromHash(){
  const name = (location.hash.replace("#","") || "home").toLowerCase();
  showPage(name);
}

// ---- Init ----
document.addEventListener("DOMContentLoaded", ()=>{
  document.getElementById("year").textContent = new Date().getFullYear();
  render();
  routeFromHash();
  window.addEventListener("hashchange", routeFromHash);

  // Contact form
  const cForm = document.getElementById("contact-form");
  cForm?.addEventListener("submit", e=>{
    e.preventDefault();
    const name = document.getElementById("c-name").value;
    const email = document.getElementById("c-email").value;
    const msg = document.getElementById("c-msg").value;
    const body = encodeURIComponent(`From: ${name} <${email}>\n\n${msg}`);
    window.location.href = `mailto:contact@zabuuxfutbal.com?subject=Website%20Message&body=${body}`;
  });
});
