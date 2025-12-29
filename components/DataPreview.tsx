import React from 'react';
import { ColumnConfig } from '../types';

interface DataPreviewProps {
  headers: ColumnConfig[];
  rows: any[][];
}

export const DataPreview: React.FC<DataPreviewProps> = ({ headers, rows }) => {
  const visibleHeaders = headers.filter(h => h.isVisible);

  // Limit rows for performance if dataset is huge, but let's show up to 100 for now
  const previewRows = rows.slice(0, 100);

  if (visibleHeaders.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50">
        <p className="text-lg font-medium">선택된 컬럼이 없습니다.</p>
        <p className="text-sm mt-2">우측 사이드바에서 컬럼을 활성화해주세요.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto relative bg-white custom-scrollbar">
      <table className="w-full text-left border-collapse">
        <thead className="sticky top-0 z-10 bg-slate-50 shadow-sm">
          <tr>
            <th className="py-3 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 bg-slate-50 w-16 text-center">
              #
            </th>
            {visibleHeaders.map(col => (
              <th 
                key={col.id}
                className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider border-b border-r border-slate-200 bg-slate-50 min-w-[150px] last:border-r-0 whitespace-nowrap"
              >
                <div className="flex flex-col gap-1">
                  <span className={`${col.isEmptyHeader ? 'text-amber-600' : 'text-indigo-600'}`}>
                    {col.currentName}
                  </span>
                  {col.currentName !== col.originalName && (
                    <span className="text-[10px] text-slate-400 font-normal">
                      (원: {col.originalName || 'EMPTY'})
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-100">
          {previewRows.map((row, rowIndex) => (
            <tr key={rowIndex} className="hover:bg-indigo-50/30 transition-colors">
              <td className="py-3 px-4 text-xs text-slate-400 font-mono text-center border-r border-slate-100 bg-slate-50/30">
                {rowIndex + 1}
              </td>
              {visibleHeaders.map(col => (
                <td 
                  key={`${rowIndex}-${col.id}`}
                  className="py-3 px-4 text-sm text-slate-700 border-r border-slate-100 last:border-r-0 whitespace-nowrap max-w-xs overflow-hidden text-ellipsis"
                  title={String(row[col.id] || '')}
                >
                  {row[col.id] !== undefined && row[col.id] !== null ? String(row[col.id]) : ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      
      {rows.length > 100 && (
        <div className="sticky bottom-0 left-0 right-0 bg-gradient-to-t from-white to-transparent p-4 text-center text-sm text-slate-500 border-t border-slate-100">
          ... 외 {rows.length - 100}개의 행이 더 있습니다 (미리보기는 100개까지만 표시됨)
        </div>
      )}
    </div>
  );
};
