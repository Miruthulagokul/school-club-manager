import { useState, useMemo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, Database } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface DataGridProps {
  data: Record<string, unknown>[];
  columns: string[];
}

type SortDirection = 'asc' | 'desc' | null;

const DataGrid = ({ data, columns }: DataGridProps) => {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [page, setPage] = useState(0);
  const pageSize = 50;

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortColumn(null);
        setSortDirection(null);
      }
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const sortedData = useMemo(() => {
    if (!sortColumn || !sortDirection) return data;
    
    return [...data].sort((a, b) => {
      const aVal = a[sortColumn];
      const bVal = b[sortColumn];
      
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;
      
      const aNum = Number(aVal);
      const bNum = Number(bVal);
      
      if (!isNaN(aNum) && !isNaN(bNum)) {
        return sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
      }
      
      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();
      
      if (sortDirection === 'asc') {
        return aStr.localeCompare(bStr);
      } else {
        return bStr.localeCompare(aStr);
      }
    });
  }, [data, sortColumn, sortDirection]);

  const paginatedData = useMemo(() => {
    const start = page * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, page]);

  const totalPages = Math.ceil(sortedData.length / pageSize);

  const getSortIcon = (column: string) => {
    if (sortColumn !== column) {
      return <ArrowUpDown className="h-3 w-3 opacity-50" />;
    }
    if (sortDirection === 'asc') {
      return <ArrowUp className="h-3 w-3" />;
    }
    return <ArrowDown className="h-3 w-3" />;
  };

  if (data.length === 0) {
    return (
      <div className="panel-enterprise flex-1">
        <div className="panel-header flex items-center gap-2">
          <Database className="h-4 w-4" />
          Data Grid
        </div>
        <div className="p-8 text-center text-muted-foreground">
          <Database className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No data to display</p>
          <p className="text-xs mt-1">Upload an Excel file to view data here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="panel-enterprise flex-1 flex flex-col min-h-0">
      <div className="panel-header flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4" />
          Data Grid
        </div>
        <span className="text-xs font-normal normal-case tracking-normal">
          {sortedData.length} record{sortedData.length !== 1 ? 's' : ''}
        </span>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="min-w-max">
          <Table>
            <TableHeader>
              <TableRow className="data-grid-header border-b-0 hover:bg-transparent">
                {columns.map(col => (
                  <TableHead
                    key={col}
                    className="bg-table-header text-table-header-foreground font-medium text-xs uppercase tracking-wide cursor-pointer select-none whitespace-nowrap"
                    onClick={() => handleSort(col)}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="truncate max-w-[200px]" title={col}>{col}</span>
                      {getSortIcon(col)}
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.map((row, idx) => (
                <TableRow
                  key={idx}
                  className={`data-grid-row border-table-border ${idx % 2 === 0 ? '' : 'bg-table-row-alt'}`}
                >
                  {columns.map(col => (
                    <TableCell
                      key={col}
                      className="text-sm py-2 whitespace-nowrap max-w-[300px] truncate"
                      title={String(row[col] ?? '')}
                    >
                      {row[col] !== null && row[col] !== undefined ? String(row[col]) : '—'}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      {totalPages > 1 && (
        <div className="border-t border-border p-3 flex items-center justify-between bg-secondary/30">
          <span className="text-xs text-muted-foreground">
            Showing {page * pageSize + 1} - {Math.min((page + 1) * pageSize, sortedData.length)} of {sortedData.length}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
            >
              Previous
            </Button>
            <span className="text-sm tabular-nums">
              Page {page + 1} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataGrid;
