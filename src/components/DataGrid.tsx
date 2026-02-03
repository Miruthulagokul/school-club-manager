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
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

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
      return <ArrowUpDown className="h-3 w-3 opacity-30 hover:opacity-100 transition-opacity" />;
    }
    if (sortDirection === 'asc') {
      return <ArrowUp className="h-3 w-3 text-primary" />;
    }
    return <ArrowDown className="h-3 w-3 text-primary" />;
  };

  if (data.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-12">
        <Database className="h-12 w-12 opacity-20 mb-4" />
        <p>No data available to display</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-zinc-100 rounded-t-xl">
        <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
          Result Set
        </span>
        <span className="text-xs bg-zinc-100 px-3 py-1 rounded-full border border-zinc-200 text-zinc-700 font-medium font-mono">
          {sortedData.length} records
        </span>
      </div>

      <ScrollArea className="flex-1 w-full bg-white rounded-b-xl border border-t-0 border-zinc-200">
        <div className="min-w-max align-middle inline-block w-full">
          <Table className="w-full">
            <TableHeader className="bg-primary sticky top-0 z-10">
              <TableRow className="hover:bg-transparent border-none">
                {columns.map(col => (
                  <TableHead
                    key={col}
                    className="h-11 text-xs font-bold uppercase tracking-wider text-white select-none cursor-pointer hover:bg-white/20 transition-colors border-none px-4 first:rounded-tl-none last:rounded-tr-none"
                    onClick={() => handleSort(col)}
                  >
                    <div className="flex items-center gap-2">
                      {col}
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
                  className="bg-white border-b border-zinc-100 hover:bg-orange-50 transition-colors group"
                >
                  {columns.map((col) => (
                    <TableCell
                      key={col}
                      className="py-3 px-4 text-sm text-zinc-700 group-hover:text-zinc-900 truncate max-w-[250px] border-none"
                      title={String(row[col] ?? '')}
                    >
                      {row[col] !== null && row[col] !== undefined ? String(row[col]) : (
                        <span className="text-zinc-300 italic">NULL</span>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <ScrollBar orientation="horizontal" className="h-3" />
        <ScrollBar orientation="vertical" className="w-3" />
      </ScrollArea>

      {totalPages > 1 && (
        <div className="border-t border-slate-100 p-2 flex items-center justify-between bg-slate-50/50 backdrop-blur-sm">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0}
            className="h-8 w-24 rounded-lg hover:bg-white hover:shadow-sm"
          >
            Previous
          </Button>
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            Page {page + 1} of {totalPages}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="h-8 w-24 rounded-lg hover:bg-white hover:shadow-sm"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default DataGrid;
