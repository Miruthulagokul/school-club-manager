import { useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export interface ColumnFilter {
  column: string;
  type: 'text' | 'select' | 'numeric';
  value: string;
  min?: number;
  max?: number;
}

interface FilterPanelProps {
  columns: string[];
  data: Record<string, unknown>[];
  filters: Record<string, ColumnFilter>;
  onFilterChange: (column: string, filter: ColumnFilter) => void;
}

const FilterPanel = ({ columns, data, filters, onFilterChange }: FilterPanelProps) => {
  // Determine column types and unique values
  const columnMeta = useMemo(() => {
    const meta: Record<string, { type: 'text' | 'select' | 'numeric'; uniqueValues: string[] }> = {};

    columns.forEach(col => {
      // Basic type inference
      const values = data.map(row => row[col]);
      const definedValues = values.filter(v => v !== null && v !== undefined);

      const numericValues = definedValues.filter(v => typeof v === 'number' || !isNaN(Number(v)));
      const isNumeric = numericValues.length > definedValues.length * 0.8 && definedValues.length > 0;

      const uniqueStrings = [...new Set(definedValues.map(v => String(v)))];
      const isSelect = !isNumeric && uniqueStrings.length <= 15 && uniqueStrings.length > 0;

      meta[col] = {
        type: isNumeric ? 'numeric' : isSelect ? 'select' : 'text',
        uniqueValues: uniqueStrings.sort(),
      };
    });

    return meta;
  }, [columns, data]);

  const activeFilterCount = Object.keys(filters).length;

  return (
    <div className="flex items-center w-full gap-2">
      <ScrollArea className="flex-1 w-0 whitespace-nowrap rounded-xl border border-zinc-200 bg-zinc-50 shadow-sm p-1">
        <div className="flex w-max space-x-4 p-3">
          {columns.map(col => {
            const meta = columnMeta[col];
            const filter = filters[col] || { column: col, type: meta.type, value: '' };
            const isActive = filter.value || filter.min !== undefined;

            return (
              <div key={col} className="flex flex-col gap-2 min-w-[200px] p-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full shrink-0" />
                  <label className="text-[11px] font-bold uppercase text-zinc-700 tracking-wider truncate cursor-help" title={col}>
                    {col}
                  </label>
                </div>

                {meta.type === 'select' ? (
                  <Select
                    value={filter.value || 'all'}
                    onValueChange={(value) => onFilterChange(col, {
                      ...filter,
                      value: value === 'all' ? '' : value,
                    })}
                  >
                    <SelectTrigger className={cn(
                      "h-9 text-sm border-zinc-200 shadow-sm focus:ring-orange-500/10 data-[placeholder]:text-zinc-500 bg-white",
                      isActive ? "border-orange-200 text-orange-900" : "text-zinc-900"
                    )}>
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      {meta.uniqueValues.map(v => (
                        <SelectItem key={v} value={v}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : meta.type === 'numeric' ? (
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Min"
                      className={cn(
                        "h-9 text-sm border-zinc-200 shadow-sm px-2 placeholder:text-zinc-400 focus-visible:ring-orange-500/10 focus-visible:border-orange-500 bg-white",
                        isActive ? "border-orange-200 text-orange-900" : "text-zinc-900"
                      )}
                      value={filter.min ?? ''}
                      onChange={(e) => onFilterChange(col, {
                        ...filter,
                        min: e.target.value ? Number(e.target.value) : undefined,
                      })}
                    />
                    <Input
                      type="number"
                      placeholder="Max"
                      className={cn(
                        "h-9 text-sm border-zinc-200 shadow-sm px-2 placeholder:text-zinc-400 focus-visible:ring-orange-500/10 focus-visible:border-orange-500 bg-white",
                        isActive ? "border-orange-200 text-orange-900" : "text-zinc-900"
                      )}
                      value={filter.max ?? ''}
                      onChange={(e) => onFilterChange(col, {
                        ...filter,
                        max: e.target.value ? Number(e.target.value) : undefined,
                      })}
                    />
                  </div>
                ) : (
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder={`Search...`}
                      className={cn(
                        "h-9 text-sm border-zinc-200 shadow-sm pr-7 placeholder:text-zinc-400 focus-visible:ring-orange-500/10 focus-visible:border-orange-500 bg-white",
                        isActive ? "border-orange-200 text-orange-900" : "text-zinc-900"
                      )}
                      value={filter.value}
                      onChange={(e) => onFilterChange(col, {
                        ...filter,
                        value: e.target.value,
                      })}
                    />
                    {filter.value && (
                      <button
                        onClick={() => onFilterChange(col, { ...filter, value: '' })}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" className="h-3" />
      </ScrollArea>
    </div>
  );
};

export default FilterPanel;
