import React, { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { Sidebar } from './components/Sidebar';
import { DataPreview } from './components/DataPreview';
import { ProcessedData } from './types';
import { exportData } from './services/dataService';
import { Download, ChevronLeft, Database, Settings } from 'lucide-react';

const App: React.FC = () => {
  const [data, setData] = useState<ProcessedData | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleDataLoaded = (loadedData: ProcessedData) => {
    setData(loadedData);
  };

  const handleReset = () => {
    if (confirm('현재 작업 중인 데이터가 초기화됩니다. 계속하시겠습니까?')) {
      setData(null);
    }
  };

  const toggleColumnVisibility = (id: number) => {
    if (!data) return;
    setData({
      ...data,
      headers: data.headers.map(col => 
        col.id === id ? { ...col, isVisible: !col.isVisible } : col
      )
    });
  };

  const renameColumn = (id: number, newName: string) => {
    if (!data) return;
    setData({
      ...data,
      headers: data.headers.map(col => 
        col.id === id ? { ...col, currentName: newName } : col
      )
    });
  };

  const handleExport = (format: 'csv' | 'json') => {
    if (!data) return;
    exportData(data, format);
  };

  if (!data) {
    return <FileUpload onDataLoaded={handleDataLoaded} />;
  }

  return (
    <div className="flex h-screen flex-col bg-slate-50">
      {/* Header */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm z-30">
        <div className="flex items-center gap-4">
          <button 
            onClick={handleReset}
            className="p-2 -ml-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
            title="초기화하고 뒤로 가기"
          >
            <ChevronLeft />
          </button>
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <Database className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-800 text-lg leading-tight">데이터 정제소</h1>
              <p className="text-xs text-slate-500 font-medium">{data.fileName} • {data.rows.length.toLocaleString()}개 행</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center bg-slate-100 rounded-lg p-1 mr-2">
            <button 
              onClick={() => handleExport('csv')}
              className="px-4 py-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 hover:bg-white rounded-md transition-all shadow-sm"
            >
              CSV 다운로드
            </button>
            <div className="w-px h-4 bg-slate-300 mx-1"></div>
            <button 
              onClick={() => handleExport('json')}
              className="px-4 py-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 hover:bg-white rounded-md transition-all shadow-sm"
            >
              JSON 다운로드
            </button>
          </div>
          
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className={`
              p-2.5 rounded-lg border transition-all
              ${isSidebarOpen 
                ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
              }
            `}
            title="컬럼 관리 패널 토글"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Main Table Preview */}
        <main className="flex-1 flex flex-col relative overflow-hidden bg-slate-100/50">
          <DataPreview headers={data.headers} rows={data.rows} />
        </main>

        {/* Right Sidebar */}
        <aside 
          className={`
            transition-all duration-300 ease-in-out transform
            ${isSidebarOpen ? 'w-80 translate-x-0' : 'w-0 translate-x-full opacity-0 overflow-hidden'}
          `}
        >
          <Sidebar 
            columns={data.headers} 
            onToggleVisibility={toggleColumnVisibility} 
            onRename={renameColumn} 
          />
        </aside>
      </div>
    </div>
  );
};

export default App;
