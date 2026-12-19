// The single backend module that talks to a language model (M8).
//
// Providers: "mock" (default, used by tests and CI, never touches the network),
// "gemini" and "github" (GitHub Models). The caller passes only records the
// reader is allowed to see; this module never reads the database itself.

const { systemPromptFor, buildUserPrompt } = require('./aiPrompts');

const PROVIDER_TIMEOUT_MS = 12000;

const AREA_LABELS = {
  academic: 'Akademik',
  social: 'Sosyal-duygusal',
  health: 'Sağlık',
  sport: 'Spor',
};

function excerpt(text, max = 110) {
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}

function refs(records) {
  return records.map((r) => `[${r.ref}]`).join(' ');
}

function recordText(text) {
  return text.replace(/\[(\d+)\]/g, '［$1］');
}

// Render selected records as facts and attributed observations. Provider prose is never rendered.
function renderSummary({ role, childName, weekStart, weekEnd, records, stats }, allTasks) {
  const entries = records.filter((r) => r.type === 'entry');
  const events = records.filter((r) => r.type === 'event');
  const tasks = records.filter((r) => r.type === 'task');
  const taskRefs = refs(allTasks ?? tasks);
  const lines = [];

  if (role === 'parent') {
    lines.push(`${recordText(childName)} için ${weekStart} – ${weekEnd} haftasının özeti.`);
    lines.push(
      `Bu hafta ${stats.total} görevden ${stats.done} tanesi tamamlandı (%${stats.rate}). ${taskRefs}`.trim()
    );
    if (events.length) {
      lines.push(`Öne çıkan etkinlikler: ${events.map((e) => `${recordText(e.title)} [${e.ref}]`).join(', ')}.`);
    }
    if (allTasks && tasks.length) {
      lines.push(`Öne çıkan görevler: ${tasks.map((t) => `${recordText(t.title)} [${t.ref}]`).join(', ')}.`);
    }
    entries.forEach((e) => {
      lines.push(`${recordText(e.author)} şunu kaydetti: "${excerpt(recordText(e.detail))}" [${e.ref}]`);
    });
    if (!entries.length) lines.push(allTasks ? 'Özete uzman girdisi seçilmedi.' : 'Bu hafta uzmanlardan yeni girdi yok.');
    lines.push('Bu özet bir değerlendirme veya öneri değildir; kararları siz verirsiniz.');
  } else {
    lines.push(`${recordText(childName)} – ${weekStart} / ${weekEnd} haftalık kayıt özeti.`);
    lines.push(
      `Kayıtlar: ${entries.length} seçili girdi, ${events.length} seçili etkinlik. Haftalık ${stats.total} görev (tamamlanma %${stats.rate}). ${taskRefs}`.trim()
    );
    Object.entries(AREA_LABELS).forEach(([area, label]) => {
      const inArea = records.filter((r) => r.area === area);
      if (!inArea.length) return;
      const open = inArea.filter((r) => r.type === 'task' && r.status === 'todo');
      const parts = inArea.map((r) => `${recordText(r.title)} [${r.ref}]`).join('; ');
      lines.push(`${label}: ${parts}${open.length ? ` — açık görev: ${open.length}` : ''}`);
    });
    lines.push('Bu özet yalnızca kayıtları yeniden düzenler; değerlendirme ve karar uzmana aittir.');
  }
  return lines.join('\n');
}

function mockSummary(input) {
  return renderSummary(input);
}

async function callGemini(ai, systemPrompt, userPrompt, fetchFn, signal) {
  if (!ai.geminiApiKey) throw new Error('GEMINI_API_KEY is not set');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${ai.geminiModel}:generateContent`;
  const response = await fetchFn(url, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': ai.geminiApiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    }),
  });
  if (!response.ok) throw new Error(`Gemini request failed with ${response.status}`);
  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('');
  if (!text) throw new Error('Gemini returned no text');
  return text.trim();
}

async function callGithubModels(ai, systemPrompt, userPrompt, fetchFn, signal) {
  if (!ai.githubToken) throw new Error('GITHUB_TOKEN is not set');
  const response = await fetchFn('https://models.github.ai/inference/chat/completions', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ai.githubToken}`,
    },
    body: JSON.stringify({
      model: ai.githubModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!response.ok) throw new Error(`GitHub Models request failed with ${response.status}`);
  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('GitHub Models returned no text');
  return text.trim();
}

async function generateSummary(ai, input, fetchFn = globalThis.fetch) {
  const provider = ai.provider;
  if (provider === 'mock') return mockSummary(input);

  const callProvider = { gemini: callGemini, github: callGithubModels };
  if (!Object.hasOwn(callProvider, provider)) throw new Error(`Unknown AI provider: ${provider}`);

  const systemPrompt = systemPromptFor(input.role);
  const userPrompt = buildUserPrompt(input);
  const signal = AbortSignal.timeout(ai.timeoutMs ?? PROVIDER_TIMEOUT_MS);
  const answer = await callProvider[provider](ai, systemPrompt, userPrompt, fetchFn, signal);
  const selectedRefs = JSON.parse(answer);
  const recordsByRef = new Map(input.records.map((record) => [record.ref, record]));
  if (
    !Array.isArray(selectedRefs) || selectedRefs.length === 0 || selectedRefs.length > 6 ||
    new Set(selectedRefs).size !== selectedRefs.length || selectedRefs.some((ref) => !recordsByRef.has(ref))
  ) {
    throw new Error('AI provider returned an invalid set of source references');
  }
  const records = selectedRefs.map((ref) => recordsByRef.get(ref));
  const allTasks = input.records.filter((record) => record.type === 'task');
  return renderSummary({ ...input, records }, allTasks);
}

module.exports = { generateSummary, mockSummary };
