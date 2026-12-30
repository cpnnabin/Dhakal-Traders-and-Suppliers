import React, { useEffect, useMemo, useState } from 'react';

/**
 * Reusable client-side pagination hook (default 15 items per page).
 * Automatically clamps the current page when filters or searches shrink the list.
 */
export function usePagination(items = [], initialPageSize = 15, resetKey = '') {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalItems = Array.isArray(items) ? items.length : 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  useEffect(() => {
    setPage(1);
  }, [resetKey, pageSize]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(totalItems, startIdx + pageSize);

  const pageItems = useMemo(
    () => (Array.isArray(items) ? items.slice(startIdx, endIdx) : []),
    [items, startIdx, endIdx],
  );

  return {
    page: safePage,
    setPage,
    pageSize,
    setPageSize,
    totalItems,
    totalPages,
    startIdx,
    endIdx,
    pageItems,
    next: () => setPage((p) => Math.min(totalPages, p + 1)),
    prev: () => setPage((p) => Math.max(1, p - 1)),
  };
}

function buildPageList(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);
  if (left > 2) pages.push('...');
  for (let i = left; i <= right; i++) pages.push(i);
  if (right < total - 1) pages.push('...');
  pages.push(total);
  return pages;
}

/**
 * Clean, responsive pagination footer with `Showing X–Y of Z`, per-page selector,
 * `← Prev`, numbered page buttons, and `Next →`.
 */
export function PaginationBar({
  pagination,
  itemLabel = 'items',
  pageSizeOptions = [15, 30, 50],
  compact = false,
}) {
  if (!pagination || pagination.totalItems === 0) return null;

  const { page, setPage, pageSize, setPageSize, totalItems, totalPages, startIdx, endIdx } = pagination;
  const pages = buildPageList(page, totalPages);

  return (
    <div className={`adm-pagination${compact ? ' adm-pagination--compact' : ''}`}>
      <div className="adm-pagination-info">
        <span>
          Showing <strong>{startIdx + 1}–{endIdx}</strong> of <strong>{totalItems}</strong> {itemLabel}
        </span>
        <label className="adm-pagination-size">
          <span>Show</span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            aria-label={`Items per page for ${itemLabel}`}
          >
            {pageSizeOptions.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="adm-pagination-controls" role="navigation" aria-label={`Pagination for ${itemLabel}`}>
        <button
          type="button"
          className="adm-pg-btn"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          ← Prev
        </button>

        {!compact && pages.map((p, idx) =>
          p === '...' ? (
            <span key={`e-${idx}`} className="adm-pg-ellipsis">…</span>
          ) : (
            <button
              key={p}
              type="button"
              className={`adm-pg-btn adm-pg-num${p === page ? ' is-active' : ''}`}
              aria-current={p === page ? 'page' : undefined}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          ),
        )}

        {compact && (
          <span className="adm-pg-compact-label">
            Page {page} / {totalPages}
          </span>
        )}

        <button
          type="button"
          className="adm-pg-btn adm-pg-next"
          disabled={page >= totalPages}
          onClick={() => setPage(page + 1)}
        >
          Next →
        </button>
      </div>
    </div>
  );
}

/**
 * Render-prop helper so inline tab sections in `cpanelScreen.jsx` get
 * 15-per-page pagination without conditional hook-order issues.
 */
export function PaginatedSection({
  items,
  pageSize = 15,
  resetKey = '',
  itemLabel = 'items',
  compact = false,
  children,
}) {
  const pager = usePagination(items, pageSize, resetKey);
  return (
    <>
      {children(pager.pageItems, pager)}
      <PaginationBar pagination={pager} itemLabel={itemLabel} compact={compact} />
    </>
  );
}
