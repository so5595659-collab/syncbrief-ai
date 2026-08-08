const STOP_WORDS = new Set(['about', 'after', 'also', 'because', 'before', 'could', 'from', 'have', 'into', 'make', 'more', 'only', 'that', 'this', 'with', 'your']);

const updateTypes = [
  { key: 'progress', label: 'Progress', markers: ['progress:', 'done:', 'shipped:', 'completed:', '进展：', '完成：', '已发布：'], color: 'green' },
  { key: 'decision', label: 'Decision', markers: ['decision:', 'decided:', 'we will:', '选择：', '决定：', '我们将：'], color: 'blue' },
  { key: 'blocker', label: 'Blocker', markers: ['blocker:', 'blocked:', 'stuck:', 'blocked by:', '阻塞：', '卡住：', '依赖：'], color: 'red' },
  { key: 'ask', label: 'Collaboration ask', markers: ['ask:', 'need help:', 'request:', 'can someone:', '需要协作：', '需要帮助：', '请求：'], color: 'orange' },
  { key: 'risk', label: 'Risk', markers: ['risk:', 'concern:', 'uncertain:', '风险：', '担忧：', '不确定：'], color: 'violet' }
];

const themeGroups = [
  { key: 'delivery', label: 'Delivery', patterns: ['ship', 'release', 'launch', 'deploy', '发布', '上线', '部署'] },
  { key: 'ownership', label: 'Ownership', patterns: ['owner', 'review', 'team', 'responsible', '负责人', '评审', '团队', '负责'] },
  { key: 'product', label: 'Product', patterns: ['product', 'feature', 'user', 'customer', '产品', '功能', '用户', '客户'] },
  { key: 'dependency', label: 'Dependencies', patterns: ['dependency', 'api', 'blocked', 'waiting', '依赖', '接口', '阻塞', '等待'] },
  { key: 'communication', label: 'Communication', patterns: ['sync', 'meeting', 'context', 'decision', 'update', '同步', '会议', '背景', '决定', '更新'] }
];

function normalize(value) { return String(value || '').trim().replace(/\s+/g, ' '); }
function lower(value) { return normalize(value).toLowerCase(); }
function unique(items) { return [...new Set(items)]; }
function hasPattern(text, patterns) { return patterns.some((pattern) => text.includes(pattern.toLowerCase())); }
function keywords(text) { return unique(lower(text).split(/[^a-z0-9\u4e00-\u9fff]+/i).filter((word) => word.length > 2 && !STOP_WORDS.has(word))).slice(0, 7); }

function classifyLine(line) {
  const text = lower(line);
  const matched = updateTypes.find((type) => type.markers.some((marker) => text.startsWith(marker.toLowerCase())));
  if (matched) return matched;
  if (/[?？]/.test(line)) return updateTypes[3];
  return { key: 'context', label: 'Context', color: 'gray' };
}

export function analyzeAlignment({ topic, updates }) {
  const cleanTopic = normalize(topic) || 'Untitled sync brief';
  const rawUpdates = String(updates || '').trim();
  const lines = rawUpdates.split(/\r?\n/).map(normalize).filter(Boolean);
  if (lines.length < 3) throw new Error('Add at least three team updates so the brief can find coordination signals.');
  const items = lines.map((text, index) => ({ id: index + 1, text, type: classifyLine(text) }));
  const counts = Object.fromEntries(updateTypes.map((type) => [type.key, items.filter((item) => item.type.key === type.key).length]));
  const themes = themeGroups.map((theme) => ({ ...theme, count: items.filter((item) => hasPattern(lower(item.text), theme.patterns)).length })).filter((theme) => theme.count > 0).sort((a, b) => b.count - a.count);
  const checks = [
    { key: 'coverage', label: 'Update coverage', passed: lines.length >= 4, note: lines.length >= 4 ? 'Enough updates are present to compare team signals.' : 'Add one more update to create a stronger brief.', evidence: [`${lines.length} updates`] },
    { key: 'progress', label: 'Progress visibility', passed: counts.progress > 0, note: counts.progress ? 'The team can see what moved forward.' : 'Add a progress or completed update.', evidence: counts.progress ? [`${counts.progress} progress`] : [] },
    { key: 'decision', label: 'Decision visibility', passed: counts.decision > 0, note: counts.decision ? 'A decision signal gives the team a shared direction.' : 'Add a decision so alignment is not only a list of activities.', evidence: counts.decision ? [`${counts.decision} decision`] : [] },
    { key: 'coordination', label: 'Coordination path', passed: counts.blocker > 0 || counts.ask > 0, note: counts.blocker || counts.ask ? 'The brief shows where collaboration can unblock work.' : 'Add a blocker or ask to make coordination actionable.', evidence: counts.blocker || counts.ask ? [`${counts.blocker + counts.ask} coordination signals`] : [] },
    { key: 'risk', label: 'Risk visibility', passed: counts.risk > 0, note: counts.risk ? 'Uncertainty and risks have a visible place.' : 'Add a risk or uncertainty signal before the next sync.', evidence: counts.risk ? [`${counts.risk} risk`] : [] }
  ];
  const passed = checks.filter((check) => check.passed).length;
  const score = Math.min(100, Math.round((passed / checks.length) * 90 + (lines.length >= 7 ? 5 : 0)));
  const missing = checks.filter((check) => !check.passed).map((check) => check.label);
  const highlight = items.find((item) => item.type.key === 'blocker') || items.find((item) => item.type.key === 'decision') || items[0];
  const nextAction = missing.length ? `Strengthen ${missing[0].toLowerCase()} before the next team sync.` : 'Assign one owner to the most important blocker or ask and publish the decision with the next update.';
  return { topic: cleanTopic, items, counts, themes, checks, score, missing, highlight: highlight.text, nextAction, terms: keywords(lines.join(' ')), generatedAt: new Date().toISOString() };
}

export function formatHandoff(brief) {
  const updates = brief.items.map((item) => `- ${item.type.label}: ${item.text}`).join('\n');
  const themes = brief.themes.map((theme) => `${theme.label} (${theme.count})`).join(', ') || 'General';
  return `# ${brief.topic}\n\nAlignment readiness: ${brief.score}/100\nThemes: ${themes}\n\n## Team signals\n${updates}\n\n## Next action\n${brief.nextAction}`;
}
