import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { challengeAPI } from '../services/api';
import { SDG_NAMES, SDG_COLORS } from '../utils/constants';

/**
 * Create a Challenge → AI maps it to a UN Indicator (public demo).
 * Type a real-world action; by default the AI figures out BOTH the SDG(s) and
 * the exact UN indicator each one contributes to — with reasoning + the
 * official UN definition link. Selecting SDGs manually is optional.
 */
const EXAMPLES = [
  'Plant native trees to restore local habitat',
  'Organize a neighborhood beach cleanup',
  'Run a coding bootcamp for girls in rural areas',
  'Install rooftop solar panels on the community centre',
];

const LOADING_STEPS = [
  '📥 Reading your challenge…',
  '🧭 Detecting the relevant SDG(s)…',
  '🔎 Searching the UN indicator inventory…',
  '🤖 AI reasoning about the best-matching indicator…',
  '✍️ Writing the rationale…',
];

const CreateChallenge = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedSdgs, setSelectedSdgs] = useState([]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [results, setResults] = useState(null);
  const [autoInferred, setAutoInferred] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!loading) return;
    setStep(0);
    const id = setInterval(() => setStep((s) => Math.min(s + 1, LOADING_STEPS.length - 1)), 3000);
    return () => clearInterval(id);
  }, [loading]);

  const toggleSdg = (n) =>
    setSelectedSdgs((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));

  const runExample = (t) => {
    setTitle(t);
    setDescription('');
    setSelectedSdgs([]);
    setResults(null);
    setError(null);
  };

  const handleMap = async () => {
    if (!title.trim()) return;
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const resp = await challengeAPI.suggestIndicators({
        title: title.trim(),
        description: description.trim() || undefined,
        // Omit sdgNumbers → the AI infers the SDG(s) itself.
        sdgNumbers: selectedSdgs.length ? selectedSdgs : undefined,
      });
      if (resp.aiEnabled === false) {
        setError('AI is not configured (LLM_API_KEY missing).');
      } else {
        setResults(resp.data || []);
        setAutoInferred(!!resp.autoInferred);
      }
    } catch (e) {
      setError(e.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = title.trim() && !loading;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6">
        <Button onClick={() => navigate('/')} variant="outline" size="sm">
          ← Home
        </Button>
      </div>

      <h1 className="text-3xl font-bold text-gray-900 mb-2">Create a Challenge</h1>
      <p className="text-lg text-gray-600 mb-6">
        Type a real-world action — the AI figures out which{' '}
        <span className="font-semibold">UN SDG</span> it belongs to and maps it to the exact{' '}
        <span className="font-semibold">indicator</span> it contributes to.
      </p>

      <Card className="mb-6">
        <div className="mb-5">
          <div className="text-sm font-medium text-gray-500 mb-2">Try an example:</div>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => runExample(ex)}
                className="text-sm px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        <label className="block text-sm font-medium text-gray-700 mb-1">Challenge title *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Plant native trees to restore local habitat"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />

        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description <span className="text-gray-400">(optional — helps the AI)</span>
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="What does the participant actually do?"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />

        {/* SDG selection is optional — the AI infers it by default */}
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="text-sm text-gray-500 hover:text-gray-700 mb-2"
        >
          {showAdvanced ? '▾' : '▸'} Narrow to specific SDG(s){' '}
          <span className="text-gray-400">(optional — leave empty to let the AI decide)</span>
        </button>
        {showAdvanced && (
          <div className="flex flex-wrap gap-2 mb-4">
            {Array.from({ length: 17 }, (_, i) => i + 1).map((n) => {
              const active = selectedSdgs.includes(n);
              return (
                <button
                  key={n}
                  onClick={() => toggleSdg(n)}
                  title={SDG_NAMES[n]}
                  className="text-xs font-semibold px-2.5 py-1 rounded-full border transition"
                  style={
                    active
                      ? {
                          backgroundColor: SDG_COLORS[n],
                          color: '#fff',
                          borderColor: SDG_COLORS[n],
                        }
                      : { backgroundColor: '#fff', color: '#374151', borderColor: '#d1d5db' }
                  }
                >
                  SDG {n}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-2">
          <Button onClick={handleMap} variant="primary" disabled={!canSubmit}>
            {loading ? '✨ AI is mapping…' : '✨ Map to UN Indicator (AI)'}
          </Button>
        </div>

        {loading && (
          <div className="mt-4 flex items-center gap-3 rounded-lg bg-blue-50 border border-blue-100 px-4 py-3">
            <span className="inline-block w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-blue-800">{LOADING_STEPS[step]}</span>
            <span className="ml-auto text-xs text-blue-400">this can take a few seconds</span>
          </div>
        )}
      </Card>

      {error && (
        <Card className="mb-6">
          <p className="text-red-600">⚠️ {error}</p>
        </Card>
      )}

      {results && results.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl font-bold text-gray-900">AI-mapped UN Indicators</h2>
            {autoInferred && (
              <span className="text-xs font-semibold px-2 py-1 rounded-full bg-fuchsia-100 text-fuchsia-700">
                ✨ SDG(s) detected by AI
              </span>
            )}
          </div>
          {results.map((r) => (
            <Card key={r.sdgNumber}>
              <div className="flex items-center gap-2 mb-3">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: SDG_COLORS[r.sdgNumber] || '#ccc' }}
                />
                <span className="font-semibold text-gray-900">
                  SDG {r.sdgNumber}: {SDG_NAMES[r.sdgNumber] || r.sdgName}
                </span>
              </div>

              {r.suggestions && r.suggestions.length > 0 ? (
                <div className="space-y-3">
                  {r.suggestions.map((s, idx) => (
                    <div
                      key={s.indicatorNumber}
                      className={`p-3 rounded-lg ${idx === 0 ? 'bg-teal-50 border border-teal-200' : 'bg-gray-50'}`}
                    >
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-mono text-sm font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded">
                          {s.indicatorNumber}
                        </span>
                        {idx === 0 && (
                          <span className="text-xs font-semibold text-teal-700">
                            ✨ AI top pick
                          </span>
                        )}
                        <span className="ml-auto text-xs text-gray-500">
                          confidence {Math.round((s.confidence ?? 0) * 100)}%
                        </span>
                      </div>
                      <div className="text-sm text-gray-800">{s.description}</div>
                      {s.rationale && (
                        <div className="text-sm text-gray-600 italic mt-1">“{s.rationale}”</div>
                      )}
                      {s.metadataUrl && (
                        <a
                          href={s.metadataUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline mt-2"
                        >
                          📄 View the official UN definition →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No confident match.</p>
              )}
            </Card>
          ))}
          <p className="text-sm text-gray-500">
            UN indicators measure national-level outcomes — this is thematic{' '}
            <span className="font-medium">contribution</span>, not direct measurement.
          </p>
        </div>
      )}
    </div>
  );
};

export default CreateChallenge;
