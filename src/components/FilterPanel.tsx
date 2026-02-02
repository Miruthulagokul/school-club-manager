import { useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter } from 'lucide-react';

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
      const values = data.map(row => row[col]).filter(v => v !== null && v !== undefined);
      const numericValues = values.filter(v => typeof v === 'number' || !isNaN(Number(v)));
      const isNumeric = numericValues.length > values.length * 0.8 && values.length > 0;
      
      const uniqueStrings = [...new Set(values.map(v => String(v)))];
      const isSelect = !isNumeric && uniqueStrings.length <= 15 && uniqueStrings.length > 0;
      
      meta[col] = {
        type: isNumeric ? 'numeric' : isSelect ? 'select' : 'text',
        uniqueValues: uniqueStrings.sort(),
      };
    });
    
    return meta;
  }, [columns, data]);

  if (columns.length === 0) {
    return (
      <div className="panel-enterprise">
        <div className="panel-header flex items-center gap-2">
          <Filter className="h-4 w-4" />
          Column Filters
        </div>
        <div className="p-8 text-center text-muted-foreground text-sm">
          Upload a file to enable filters
        </div>
      </div>
    );
  }

  return (
    <div className="panel-enterprise">
      <div className="panel-header flex items-center gap-2">
        <Filter className="h-4 w-4" />
        Column Filters
      </div>
      <div className="p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {columns.map(col => {
          const meta = columnMeta[col];
          const filter = filters[col] || { column: col, type: meta.type, value: '' };
          
          return (
            <div key={col} className="form-field-enterprise">
              <label className="form-label-enterprise truncate" title={col}>
                {col}
              </label>
              
              {meta.type === 'select' ? (
                <Select
                  value={filter.value || 'all'}
                  onValueChange={(value) => onFilterChange(col, {
                    ...filter,
                    value: value === 'all' ? '' : value,
                  })}
                >
                  <SelectTrigger className="h-9 text-sm">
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
                <div className="flex gap-1">
                  <Input
                    type="number"
                    placeholder="Min"
                    className="h-9 text-sm"
                    value={filter.min ?? ''}
                    onChange={(e) => onFilterChange(col, {
                      ...filter,
                      min: e.target.value ? Number(e.target.value) : undefined,
                    })}
                  />
                  <Input
                    type="number"
                    placeholder="Max"
                    className="h-9 text-sm"
                    value={filter.max ?? ''}
                    onChange={(e) => onFilterChange(col, {
                      ...filter,
                      max: e.target.value ? Number(e.target.value) : undefined,
                    })}
                  />
                </div>
              ) : (
                <Input
                  type="text"
                  placeholder={`Search ${col}...`}
                  className="h-9 text-sm"
                  value={filter.value}
                  onChange={(e) => onFilterChange(col, {
                    ...filter,
                    value: e.target.value,
                  })}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FilterPanel;
