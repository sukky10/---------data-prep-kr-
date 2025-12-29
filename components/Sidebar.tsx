import React from 'react';
import { ColumnConfig } from '../types';
import { Eye, EyeOff, AlertCircle, Edit2, Search } from 'lucide-react';

interface SidebarProps {
  columns: ColumnConfig[];
  onToggleVisibility: (id: number) => void;
  onRename: (id: number, newName: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ columns, onToggleVisibility, onRename }) => {
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredColumns = columns.filter(col => 
    col.originalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    col.currentName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full shadow-xl z-20">
      <div className="p-5 border-b border-slate-100 bg-slate-50">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          컬럼 관리
          <span className="text-xs font-normal px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full">
            {columns.filter(c => c.isVisible).length} / {columns.length}
          </span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">출력할 컬럼을 선택하고 이름을 수정하세요.</p>
        
        <div className="mt-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="컬럼 검색..." 
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
        {filteredColumns.map(col => (
          <div 
            key={col.id}
            className={`
              group p-3 rounded-xl border transition-all duration-200
              ${col.isVisible ? 'bg-white border-slate-200 hover:border-indigo-300' : 'bg-slate-50 border-transparent opacity-60'}
              ${col.isEmptyHeader && col.isVisible ? 'border-amber-300 bg-amber-50' : ''}
            `}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 overflow-hidden">
                <button 
                  onClick={() => onToggleVisibility(col.id)}
                  className={`
                    p-1.5 rounded-md transition-colors
                    ${col.isVisible ? 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100' : 'text-slate-400 hover:bg-slate-200'}
                  `}
                  title={col.isVisible ? "숨기기" : "보이기"}
                >
                  {col.isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs text-slate-400 truncate">원본: {col.originalName || '(없음)'}</span>
                </div>
              </div>
              
              {col.isEmptyHeader && (
                <div className="flex items-center gap-1 text-amber-600 text-xs font-medium px-2 py-0.5 bg-amber-100 rounded-full" title="원본 파일에 컬럼명이 없습니다.">
                  <AlertCircle size={12} />
                  <span>EMPTY</span>
                </div>
              )}
            </div>

            <div className="relative">
              <input 
                type="text"
                value={col.currentName}
                onChange={(e) => onRename(col.id, e.target.value)}
                disabled={!col.isVisible}
                className={`
                  w-full text-sm font-medium py-1.5 px-2 rounded border border-transparent focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all
                  ${col.isVisible ? 'bg-slate-50 hover:bg-white border-slate-200' : 'bg-transparent text-slate-400 cursor-not-allowed'}
                `}
              />
              <Edit2 className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-300 pointer-events-none" />
            </div>
          </div>
        ))}
        
        {filteredColumns.length === 0 && (
          <div className="text-center py-8 text-slate-400 text-sm">
            검색 결과가 없습니다.
          </div>
        )}
      </div>
    </div>
  );
};
