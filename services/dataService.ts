import { ColumnConfig, ProcessedData } from '../types';

const XLSX = window.XLSX;

export const parseFile = async (file: File): Promise<ProcessedData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        
        // Assume first sheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Parse as Array of Arrays to handle empty headers correctly
        const jsonData: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (jsonData.length === 0) {
          reject(new Error("파일에 데이터가 없습니다."));
          return;
        }

        // Extract headers (Row 0) and Data (Row 1+)
        const rawHeaders = jsonData[0] as any[];
        const rows = jsonData.slice(1);

        // Map headers to internal config structure
        const headers: ColumnConfig[] = rawHeaders.map((h, index) => {
          const headerStr = h === undefined || h === null || String(h).trim() === '' ? '' : String(h);
          const isEmpty = headerStr === '';
          
          return {
            id: index,
            originalName: headerStr,
            currentName: isEmpty ? 'EMPTY' : headerStr,
            isVisible: true,
            isEmptyHeader: isEmpty
          };
        });

        // Handle case where row data might be longer than header row (rare but possible)
        // We generally rely on the header length for column management.

        resolve({
          headers,
          rows,
          fileName: file.name
        });
      } catch (error) {
        console.error(error);
        reject(new Error("파일을 읽는 중 오류가 발생했습니다."));
      }
    };

    reader.onerror = () => {
      reject(new Error("파일 읽기 실패"));
    };

    reader.readAsBinaryString(file);
  });
};

export const exportData = (data: ProcessedData, format: 'csv' | 'json') => {
  // 1. Filter visible columns
  const visibleColumns = data.headers.filter(c => c.isVisible);

  // 2. Map rows to object structure based on Current Name
  // We use the original ID to grab the correct index from the row array
  const exportData = data.rows.map(row => {
    const rowObj: Record<string, any> = {};
    visibleColumns.forEach(col => {
      const cellValue = row[col.id];
      rowObj[col.currentName] = cellValue;
    });
    return rowObj;
  });

  if (format === 'json') {
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, `processed_${data.fileName.split('.')[0]}.json`);
  } else {
    // For CSV, we use XLSX utils again for reliability
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Processed_Data");
    XLSX.writeFile(wb, `processed_${data.fileName.split('.')[0]}.csv`);
  }
};

const triggerDownload = (url: string, filename: string) => {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
