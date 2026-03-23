// @author Nishitha Thatha Anil
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { researchAPI } from '../services/api';
import { useSDGs } from '../context/SDGContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

// ── Helpers ───────────────────────────────────────────────────────────────────

const AUDIENCE_LABEL = { GENERAL: 'General', KIDS: 'Kids', TEENS: 'Teens', POLICY: 'Policy' };
const AUDIENCE_COLOR = {
  GENERAL: 'bg-blue-100 text-blue-700',
  KIDS: 'bg-yellow-100 text-yellow-700',
  TEENS: 'bg-green-100 text-green-700',
  POLICY: 'bg-purple-100 text-purple-700',
};

function TagPill({ tag }) {
  return <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">{tag}</span>;
}

// ── Paper card ────────────────────────────────────────────────────────────────

function PaperCard({ paper, onClick }) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md hover:border-blue-300 transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="text-base font-semibold text-gray-900 line-clamp-2 flex-1">{paper.title}</h3>
        {paper.sdgPrimary && (
          <div
            className="flex-shrink-0 flex items-center justify-center w-9 h-9 rounded-full text-white text-xs font-bold shadow-sm"
            style={{ backgroundColor: paper.sdgPrimary.color }}
            title={`SDG ${paper.sdgPrimary.sdgNumber}: ${paper.sdgPrimary.name}`}
          >
            {paper.sdgPrimary.sdgNumber}
          </div>
        )}
      </div>

      {paper.microSummaryGeneral && (
        <p className="text-sm text-gray-600 line-clamp-3 mb-3">{paper.microSummaryGeneral}</p>
      )}

      <div className="flex flex-wrap items-center gap-2 mb-3">
        {paper.topicTags?.slice(0, 4).map((tag) => (
          <TagPill key={tag} tag={tag} />
        ))}
      </div>

      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>
          {paper.authors?.slice(0, 2).join(', ')}
          {paper.authors?.length > 2 ? ' et al.' : ''}
        </span>
        <div className="flex items-center gap-2">
          {paper.journal && <span>{paper.journal}</span>}
          {paper.year && <span>· {paper.year}</span>}
          {paper._count?.lessons > 0 && (
            <span className="text-blue-600 font-medium">
              📚 {paper._count.lessons} lesson{paper._count.lessons > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Lesson card ───────────────────────────────────────────────────────────────

function LessonCard({ lesson }) {
  const [open, setOpen] = useState(false);
  const lvl = lesson.audienceLevel || 'GENERAL';
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${AUDIENCE_COLOR[lvl] || AUDIENCE_COLOR.GENERAL}`}
          >
            {AUDIENCE_LABEL[lvl] || lvl}
          </span>
          <span className="text-sm font-medium text-gray-900">{lesson.title}</span>
        </div>
        <svg
          className={`w-4 h-4 text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="px-4 py-4 space-y-3">
          {lesson.introParagraph && (
            <p className="text-sm text-gray-700">{lesson.introParagraph}</p>
          )}
          <p className="text-sm text-gray-800">{lesson.mainSummary}</p>
          {lesson.keyPoints?.length > 0 && (
            <ul className="space-y-1">
              {lesson.keyPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="text-blue-500 mt-0.5 flex-shrink-0">•</span>
                  {pt}
                </li>
              ))}
            </ul>
          )}
          {lesson.whyItMatters && (
            <div className="bg-blue-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-blue-700 mb-1">Why it matters</p>
              <p className="text-sm text-blue-800">{lesson.whyItMatters}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Paper detail modal ────────────────────────────────────────────────────────

function PaperModal({ paper, onClose }) {
  const [lessons, setLessons] = useState([]);
  const [loadingLessons, setLoadingLessons] = useState(true);

  useEffect(() => {
    if (!paper) return;
    researchAPI
      .getLessons(paper.id)
      .then((r) => {
        if (r.success) setLessons(r.data || []);
      })
      .catch(() => {})
      .finally(() => setLoadingLessons(false));
  }, [paper]);

  if (!paper) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-gray-100">
          <div className="flex-1 pr-4">
            <h2 className="text-xl font-bold text-gray-900">{paper.title}</h2>
            {paper.authors?.length > 0 && (
              <p className="text-sm text-gray-500 mt-1">{paper.authors.join(', ')}</p>
            )}
            <div className="flex flex-wrap items-center gap-2 mt-2">
              {paper.sdgPrimary && (
                <span
                  className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium text-white"
                  style={{ backgroundColor: paper.sdgPrimary.color }}
                >
                  SDG {paper.sdgPrimary.sdgNumber}: {paper.sdgPrimary.name}
                </span>
              )}
              {paper.journal && <span className="text-xs text-gray-500">{paper.journal}</span>}
              {paper.year && <span className="text-xs text-gray-500">· {paper.year}</span>}
              {paper.doi && (
                <a
                  href={`https://doi.org/${paper.doi}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  DOI ↗
                </a>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 flex-shrink-0"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Summaries */}
          {paper.microSummaryGeneral && (
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-1">Summary</h4>
              <p className="text-sm text-gray-600">{paper.microSummaryGeneral}</p>
            </div>
          )}
          {paper.abstract && (
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-1">Abstract</h4>
              <p className="text-sm text-gray-600 line-clamp-4">{paper.abstract}</p>
            </div>
          )}
          {paper.actionability && (
            <div className="bg-green-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-green-700 mb-1">🎯 Actionability</p>
              <p className="text-sm text-green-800">{paper.actionability}</p>
            </div>
          )}
          {paper.topicTags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {paper.topicTags.map((tag) => (
                <TagPill key={tag} tag={tag} />
              ))}
            </div>
          )}

          {/* Lessons */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">
              📚 Lessons {!loadingLessons && `(${lessons.length})`}
            </h4>
            {loadingLessons ? (
              <p className="text-sm text-gray-400">Loading lessons…</p>
            ) : lessons.length > 0 ? (
              <div className="space-y-2">
                {lessons.map((l) => (
                  <LessonCard key={l.id} lesson={l} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No lessons available for this paper yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Learn Page ────────────────────────────────────────────────────────────────

const Learn = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { sdgs } = useSDGs();

  const [papers, setPapers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const page = parseInt(searchParams.get('page') || '1');
  const sdgId = searchParams.get('sdg') || '';
  const search = searchParams.get('q') || '';
  const tag = searchParams.get('tag') || '';
  const LIMIT = 12;

  const fetchPapers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: LIMIT, page };
      if (sdgId) params.sdgId = sdgId;
      if (search) params.search = search;
      if (tag) params.tag = tag;
      const res = await researchAPI.getAll(params);
      if (res.success) {
        setPapers(res.data || []);
        setTotal(res.pagination?.total || 0);
      }
    } catch (err) {
      console.error('Failed to fetch papers:', err);
    } finally {
      setLoading(false);
    }
  }, [page, sdgId, search, tag]);

  useEffect(() => {
    fetchPapers();
  }, [fetchPapers]);

  const setParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">🔬 Guardian Research Engine</h1>
        <p className="text-gray-600">
          SDG-linked science — peer-reviewed research curated and summarised for every audience
          level.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Search papers…"
            defaultValue={search}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setParam('q', e.target.value.trim());
            }}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* SDG filter */}
        <select
          value={sdgId}
          onChange={(e) => setParam('sdg', e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">All SDGs</option>
          {sdgs.map((s) => (
            <option key={s.id} value={s.id}>
              SDG {s.sdgNumber}: {s.name}
            </option>
          ))}
        </select>

        {/* Clear */}
        {(sdgId || search || tag) && (
          <button
            onClick={() => setSearchParams(new URLSearchParams())}
            className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            Clear
          </button>
        )}
      </div>

      {/* Active tag filter */}
      {tag && (
        <div className="mb-4 flex items-center gap-2">
          <span className="text-sm text-gray-600">Tag:</span>
          <span className="flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
            {tag}
            <button
              onClick={() => setParam('tag', '')}
              className="ml-1 text-blue-500 hover:text-blue-700"
            >
              ×
            </button>
          </span>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <LoadingSpinner message="Loading research papers…" />
      ) : papers.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-5xl mb-4">📄</p>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No papers found</h3>
          <p className="text-gray-500 text-sm">
            {search || sdgId || tag
              ? 'Try adjusting your filters.'
              : 'No published research papers yet. Experts can submit papers via the GRE portal.'}
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">
            {total} paper{total !== 1 ? 's' : ''}
            {search ? ` matching "${search}"` : ''}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            {papers.map((paper) => (
              <PaperCard key={paper.id} paper={paper} onClick={() => setSelected(paper)} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setParam('page', page - 1)}
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                ← Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setParam('page', page + 1)}
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}

      {/* Detail modal */}
      {selected && <PaperModal paper={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default Learn;
