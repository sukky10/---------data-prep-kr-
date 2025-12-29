export interface ColumnConfig {
  id: number;           // Index of the column in the original file
  originalName: string; // The raw header name from the file
  currentName: string;  // The editable name used for export
  isVisible: boolean;   // Whether to include this column in export
  isEmptyHeader: boolean; // Flag if the original header was empty
}

export interface ProcessedData {
  headers: ColumnConfig[];
  rows: any[][]; // Array of arrays for raw data handling
  fileName: string;
}

// Global declaration for the CDN loaded XLSX library
declare global {
  interface Window {
    XLSX: any;
  }
}
