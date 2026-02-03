import { useState, useCallback, useEffect } from 'react';
import * as XLSX from 'xlsx';
import type { ColumnFilter } from '@/components/FilterPanel';
import { excelDateToJSDate, formatDate } from '@/lib/dateUtils';

export interface ExcelDataState {
  rawData: Record<string, unknown>[];
  filteredData: Record<string, unknown>[];
  columns: string[];
  isLoading: boolean;
  error: string | null;
  filters: Record<string, ColumnFilter>;
}

export const useExcelData = () => {
  const [state, setState] = useState<ExcelDataState>({
    rawData: [],
    filteredData: [],
    columns: [],
    isLoading: false,
    error: null,
    filters: {},
  });

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('school_club_mgr_data');
    if (saved) {
      try {
        const { rawData, columns, filters } = JSON.parse(saved);
        if (rawData && columns) {
          setState(prev => ({
            ...prev,
            rawData,
            filteredData: rawData, // We'll re-apply filters in the next effect if needed, or just reset
            columns,
            filters: filters || {},
            isLoading: false
          }));
          // If there were filters, we might want to re-run applyFilters logic, but let's keep it simple for now
        }
      } catch (e) {
        console.error("Failed to load data from storage");
      }
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    if (state.rawData.length > 0) {
      try {
        localStorage.setItem('school_club_mgr_data', JSON.stringify({
          rawData: state.rawData,
          columns: state.columns,
          filters: state.filters
        }));
      } catch (e) {
        console.error("Storage quota exceeded", e);
      }
    }
  }, [state.rawData, state.columns, state.filters]);

  const parseFile = useCallback(async (file: File) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });

      // Get first sheet
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      // Convert to JSON
      const jsonData = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);

      if (jsonData.length === 0) {
        throw new Error('No data found in the file');
      }

      // Extract columns from first row
      const columns = Object.keys(jsonData[0]);

      // Smart Date Formatting
      const processedData = jsonData.map(row => {
        const newRow = { ...row };
        columns.forEach(col => {
          const val = newRow[col];
          // Check if value looks like an Excel serial date (e.g., 40000-50000 range, roughly 2009-2036)
          // and the column name has "date" or "time" (case-insensitive)
          if (typeof val === 'number' && val > 30000 && val < 60000 &&
            (col.toLowerCase().includes('date') || col.toLowerCase().includes('dob'))) {
            try {
              newRow[col] = formatDate(excelDateToJSDate(val));
            } catch (e) {
              // ignore conversion errors
            }
          }
        });
        return newRow;
      });

      setState({
        rawData: processedData,
        filteredData: processedData,
        columns,
        isLoading: false,
        error: null,
        filters: {},
      });
    } catch (err) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: err instanceof Error ? err.message : 'Failed to parse file',
      }));
    }
  }, []);

  const setFilter = useCallback((column: string, filter: ColumnFilter) => {
    setState(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        [column]: filter,
      },
    }));
  }, []);

  const applyFilters = useCallback(() => {
    setState(prev => {
      const filtered = prev.rawData.filter(row => {
        return Object.entries(prev.filters).every(([column, filter]) => {
          const value = row[column];

          // Text filter
          if (filter.type === 'text' && filter.value) {
            return String(value ?? '').toLowerCase().includes(filter.value.toLowerCase());
          }

          // Select filter
          if (filter.type === 'select' && filter.value) {
            return String(value) === filter.value;
          }

          // Numeric filter
          if (filter.type === 'numeric') {
            const numValue = Number(value);
            if (isNaN(numValue)) return true;

            if (filter.min !== undefined && numValue < filter.min) return false;
            if (filter.max !== undefined && numValue > filter.max) return false;
          }

          return true;
        });
      });

      return { ...prev, filteredData: filtered };
    });
  }, []);

  const clearFilters = useCallback(() => {
    setState(prev => ({
      ...prev,
      filters: {},
      filteredData: prev.rawData,
    }));
  }, []);

  const query = useCallback(() => {
    applyFilters();
  }, [applyFilters]);

  const exportToExcel = useCallback((filename: string = 'exported_data') => {
    if (state.filteredData.length === 0) return;

    const worksheet = XLSX.utils.json_to_sheet(state.filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');

    XLSX.writeFile(workbook, `${filename}.xlsx`);
  }, [state.filteredData]);

  const hasFilters = Object.values(state.filters).some(f =>
    f.value || f.min !== undefined || f.max !== undefined
  );

  return {
    ...state,
    parseFile,
    setFilter,
    applyFilters,
    clearFilters,
    query,
    exportToExcel,
    hasFilters,
  };
};
