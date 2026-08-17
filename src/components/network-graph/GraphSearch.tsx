'use client';

import { useEffect, useRef, useState } from 'react';
import { searchNodes, type NodeSearchResult } from '@/services/network.mock';
import { ROLE_LABELS_FA } from '@/types/network';

export function GraphSearch({ rootId, onSelect }: { rootId: string; onSelect: (result: NodeSearchResult) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<NodeSearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) {
      setResults([]);
      return;
    }
    debounceRef.current = setTimeout(() => {
      searchNodes(rootId, query).then((r) => {
        setResults(r);
        setIsOpen(true);
      });
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [query, rootId]);

  return (
    <div className="relative w-56">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => results.length && setIsOpen(true)}
        onBlur={() => setTimeout(() => setIsOpen(false), 150)}
        placeholder="جستجوی نام در شبکه..."
        className="w-full rounded-lg border border-black/10 bg-surface px-3 py-1.5 text-sm outline-none focus:border-brand-400"
      />
      {isOpen && results.length > 0 && (
        <ul className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-black/5 bg-surface shadow-lg">
          {results.map((r) => (
            <li key={r.node.id}>
              <button
                type="button"
                className="flex w-full flex-col items-start gap-0.5 px-3 py-2 text-right text-sm hover:bg-surface-muted"
                onMouseDown={() => {
                  onSelect(r);
                  setIsOpen(false);
                  setQuery('');
                }}
              >
                <span className="font-medium text-ink">
                  {r.node.firstName} {r.node.lastName}
                </span>
                <span className="text-xs text-ink-muted">{ROLE_LABELS_FA[r.node.role]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {isOpen && query.trim() && results.length === 0 && (
        <div className="absolute z-30 mt-1 w-full rounded-lg border border-black/5 bg-surface px-3 py-2 text-xs text-ink-muted shadow-lg">
          موردی یافت نشد.
        </div>
      )}
    </div>
  );
}
