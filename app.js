import { analyzeAlignment, formatHandoff } from './alignment-engine.js';

const $ = (selector) => document.querySelector(selector);
const topicInput = $('#topic-input');
const updatesInput = $('#updates-input');
const form = $('#sync-form');
const reportPanel = $('#report-panel');
const historyList = $('#history-list');
const statusLine = $('#status-line');
const toast = $('#toast');
const historyKey = 'syncbrief-history-v1';

function loadHistory() { try { return JSON.parse(localStorage.getItem(historyKey) || '[]'); } catch { return []; } }
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]); }
function showToast(message) { toast.textContent = message; toast.classList.add('is-visible'); window.setTimeout(() => toast.classList.remove('is-visible'), 2200); }
function renderHistory(history) { historyList.innerHTML = history.length ? history.map((item, index) => `<button class="history-item" data-history-index="${index}"><span>${escapeHtml(item.topic)}</span><strong>${item.score}</strong></button>`).join('') : '<p class="empty-history">No local sync briefs yet.</p>'; }
function saveBrief(brief) { const history = [brief, ...loadHistory().filter((item) => item.topic !== brief.topic)].slice(0, 5); localStorage.setItem(historyKey, JSON.stringify(history)); renderHistory(history); }

function renderReport(brief) {
  const scoreClass = brief.score >= 75 ? 'score-good' : brief.score >= 45 ? 'score-mid' : 'score-low';
  const themeMarkup = brief.themes.length ? brief.themes.slice(0, 5).map((theme) => `<span class="theme-pill"><b>${escapeHtml(theme.label)}</b>${theme.count}</span>`).join('') : '<span class="theme-pill">General</span>';
  reportPanel.innerHTML = `<div class="report-head"><div><span class="eyebrow">Sync brief</span><h2>${escapeHtml(brief.topic)}</h2><p class="highlight">“${escapeHtml(brief.highlight)}”</p></div><div class="score ${scoreClass}"><strong>${brief.score}</strong><span>/100</span></div></div><div class="map-stats"><div><strong>${brief.items.length}</strong><span>updates</span></div><div><strong>${brief.themes.length}</strong><span>themes</span></div><div><strong>${brief.counts.blocker}</strong><span>blockers</span></div><div><strong>${brief.counts.ask}</strong><span>asks</span></div></div><div class="theme-row">${themeMarkup}</div><div class="score-bar"><span style="width:${brief.score}%"></span></div><div class="check-list">${brief.checks.map((check) => `<div class="check-row"><span class="check-icon ${check.passed ? 'passed' : ''}">${check.passed ? 'OK' : '!'}</span><div><strong>${escapeHtml(check.label)}</strong><p>${escapeHtml(check.note)}</p>${check.evidence.length ? `<small>${escapeHtml(check.evidence.join(' / '))}</small>` : ''}</div></div>`).join('')}</div><div class="next-step"><span class="eyebrow">Next coordination move</span><p>${escapeHtml(brief.nextAction)}</p></div><div class="report-actions"><button class="button button-secondary" id="copy-report">Copy handoff</button><button class="button button-ghost" id="export-report">Export JSON</button></div>`;
  reportPanel.classList.add('has-report');
  $('#copy-report').addEventListener('click', async () => { await navigator.clipboard.writeText(formatHandoff(brief)); showToast('Handoff copied'); });
  $('#export-report').addEventListener('click', () => { const url = URL.createObjectURL(new Blob([JSON.stringify(brief, null, 2)], { type: 'application/json' })); const link = document.createElement('a'); link.href = url; link.download = `${brief.topic.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'sync-brief'}.json`; link.click(); URL.revokeObjectURL(url); });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  try { const brief = analyzeAlignment({ topic: topicInput.value, updates: updatesInput.value }); renderReport(brief); saveBrief(brief); statusLine.textContent = 'Mapped locally just now'; showToast('Sync brief ready'); }
  catch (error) { statusLine.textContent = error.message; updatesInput.focus(); }
});

$('#example-button').addEventListener('click', () => { topicInput.value = 'Private research workspace'; updatesInput.value = 'Progress: The local prototype is ready for a first internal review.\nDecision: We will keep the first release private and exportable.\nBlocker: The product team is waiting for a clear owner on the research taxonomy.\nAsk: Can someone review the onboarding flow before Friday?\nRisk: Customer notes may contain sensitive data and should not leave the local workspace.\nContext: The team wants a faster weekly product sync with fewer repeated updates.'; updatesInput.focus(); showToast('Example team updates loaded'); });
$('#clear-button').addEventListener('click', () => { topicInput.value = ''; updatesInput.value = ''; reportPanel.classList.remove('has-report'); reportPanel.innerHTML = '<div class="report-placeholder"><span class="placeholder-mark">SB</span><p>Your sync brief will appear here.</p></div>'; statusLine.textContent = 'Ready for new team updates'; });
historyList.addEventListener('click', (event) => { const button = event.target.closest('[data-history-index]'); if (!button) return; const brief = loadHistory()[Number(button.dataset.historyIndex)]; if (brief) { topicInput.value = brief.topic; updatesInput.value = brief.items.map((item) => `${item.type.label}: ${item.text}`).join('\n'); renderReport(brief); statusLine.textContent = 'Loaded from local history'; } });
renderHistory(loadHistory());
