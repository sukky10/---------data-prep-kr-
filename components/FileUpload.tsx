import React, { useCallback, useState } from 'react';
import { UploadCloud, FileType } from 'lucide-react';
import { parseFile } from '../services/dataService';
import { ProcessedData } from '../types';

interface FileUploadProps {
  onDataLoaded: (data: ProcessedData) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = async (file: File) => {
    setError(null);
    setIsLoading(true);
    
    // Simple validation
    if (!file.name.match(/\.(xlsx|xls|csv)$/)) {
      setError("지원되지 않는 파일 형식입니다. .xlsx, .xls, .csv 파일만 가능합니다.");
      setIsLoading(false);
      return;
    }

    try {
      const data = await parseFile(file);
      onDataLoaded(data);
    } catch (err: any) {
      setError(err.message || "파일 처리 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 animate-fade-in">
      <div 
        className={`
          w-full max-w-xl p-12 rounded-3xl border-2 border-dashed transition-all duration-300 flex flex-col items-center text-center
          ${isDragging 
            ? 'border-indigo-500 bg-indigo-50 scale-105 shadow-xl' 
            : 'border-slate-300 bg-white hover:border-indigo-400 hover:shadow-md'
          }
        `}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
      >
        <div className="bg-indigo-100 p-4 rounded-full mb-6">
          <UploadCloud className="w-10 h-10 text-indigo-600" />
        </div>
        
        <h2 className="text-2xl font-bold text-slate-800 mb-2">데이터 파일을 이곳에 놓아주세요</h2>
        <p className="text-slate-500 mb-8">혹은 아래 버튼을 눌러 파일을 선택하세요<br/>(.xlsx, .csv 지원)</p>
        
        <label className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-8 rounded-xl transition-colors shadow-lg shadow-indigo-200">
          파일 선택하기
          <input type="file" className="hidden" accept=".xlsx,.xls,.csv" onChange={onFileChange} />
        </label>

        {isLoading && (
          <div className="mt-6 flex items-center text-indigo-600 font-medium">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            데이터 분석 중...
          </div>
        )}

        {error && (
          <div className="mt-6 p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-100">
            {error}
          </div>
        )}
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-center max-w-4xl w-full">
        {[
          { icon: FileType, title: "자동 컬럼 인식", desc: "엑셀 및 CSV의 헤더를 자동으로 인식합니다." },
          { icon: UploadCloud, title: "빈 컬럼 감지", desc: "이름이 없는 컬럼을 찾아 표시해줍니다." },
          { icon: FileType, title: "손쉬운 내보내기", desc: "원하는 포맷(JSON, CSV)으로 즉시 저장하세요." }
        ].map((item, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <item.icon className="w-8 h-8 text-indigo-500 mx-auto mb-3" />
            <h3 className="font-bold text-slate-800 mb-1">{item.title}</h3>
            <p className="text-sm text-slate-500">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
