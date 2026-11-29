'use client';

import { useState } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { DemoBadge } from "./Badge";

export function DataTable({
  columns,
  data,
  searchPlaceholder = "Search records...",
  searchKey = "title",
  title,
  subtitle,
  actions,
  isDemo = true,
  pageSize = 5,
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filteredData = data.filter((item) => {
    if (!query) return true;
    const val = item[searchKey] || "";
    return String(val).toLowerCase().includes(query.toLowerCase());
  });

  const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
  const paginatedData = filteredData.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="rounded-lg bg-white border border-[#D8E1E9] overflow-hidden shadow-xs">
      {/* Table Header Controls */}
      <div className="p-4 sm:p-5 border-b border-[#D8E1E9] bg-[#FAFBFD] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-[#082D4D]">{title}</h3>
            {isDemo && <DemoBadge />}
          </div>
          {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              className="w-full bg-white border border-[#CBD5E1] rounded-md pl-9 pr-3 py-1.5 text-xs text-[#152E45] placeholder-[#94A3B8] focus:outline-none focus:border-[#07558A] focus:ring-1 focus:ring-[#07558A]"
            />
          </div>
          {actions}
        </div>
      </div>

      {/* Table View */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#EAF2F8] text-[#082D4D] uppercase font-bold tracking-wider border-b border-[#D8E1E9]">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className="px-4 py-3">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-[#64748B]">
                  No records found matching your search.
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIdx) => (
                <tr key={row.id || rowIdx} className="hover:bg-[#F8FAFC] transition-colors">
                  {columns.map((col, colIdx) => (
                    <td key={colIdx} className="px-4 py-3.5 text-[#152E45]">
                      {col.render ? col.render(row) : row[col.accessor]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Table Pagination */}
      <div className="p-3 sm:p-4 border-t border-[#D8E1E9] bg-[#FAFBFD] flex items-center justify-between text-xs text-[#64748B]">
        <span>
          Showing {filteredData.length === 0 ? 0 : (page - 1) * pageSize + 1} to{" "}
          {Math.min(page * pageSize, filteredData.length)} of {filteredData.length} records
        </span>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="p-1.5 rounded bg-white border border-[#CBD5E1] hover:bg-[#EAF2F8] text-[#152E45] disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2 py-1 font-bold text-[#082D4D]">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
            className="p-1.5 rounded bg-white border border-[#CBD5E1] hover:bg-[#EAF2F8] text-[#152E45] disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
