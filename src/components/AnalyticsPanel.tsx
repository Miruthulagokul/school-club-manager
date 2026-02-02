import { useMemo } from 'react';
import { Calculator, TrendingUp, TrendingDown, Hash, Sigma, BarChart3 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface AnalyticsPanelProps {
  data: Record<string, unknown>[];
  columns: string[];
  selectedColumn: string | null;
  onColumnSelect: (column: string) => void;
}

const AnalyticsPanel = ({ data, columns, selectedColumn, onColumnSelect }: AnalyticsPanelProps) => {
  // Identify numeric columns
  const numericColumns = useMemo(() => {
    return columns.filter(col => {
      const values = data.map(row => row[col]).filter(v => v !== null && v !== undefined);
      const numericCount = values.filter(v => typeof v === 'number' || !isNaN(Number(v))).length;
      return numericCount > values.length * 0.8 && values.length > 0;
    });
  }, [columns, data]);

  // Calculate statistics for selected column
  const stats = useMemo(() => {
    if (!selectedColumn || !data.length) return null;
    
    const values = data
      .map(row => row[selectedColumn])
      .filter(v => v !== null && v !== undefined)
      .map(v => Number(v))
      .filter(v => !isNaN(v));
    
    if (values.length === 0) return null;
    
    const sum = values.reduce((a, b) => a + b, 0);
    const count = values.length;
    const average = sum / count;
    const min = Math.min(...values);
    const max = Math.max(...values);
    
    return { min, max, count, average, sum };
  }, [data, selectedColumn]);

  const formatNumber = (num: number) => {
    if (Number.isInteger(num)) return num.toLocaleString();
    return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  if (data.length === 0) {
    return (
      <div className="panel-enterprise">
        <div className="panel-header flex items-center gap-2">
          <Calculator className="h-4 w-4" />
          Analytics
        </div>
        <div className="p-8 text-center text-muted-foreground text-sm">
          Upload data to see analytics
        </div>
      </div>
    );
  }

  if (numericColumns.length === 0) {
    return (
      <div className="panel-enterprise">
        <div className="panel-header flex items-center gap-2">
          <Calculator className="h-4 w-4" />
          Analytics
        </div>
        <div className="p-8 text-center text-muted-foreground text-sm">
          No numeric columns found in data
        </div>
      </div>
    );
  }

  return (
    <div className="panel-enterprise">
      <div className="panel-header flex items-center gap-2">
        <Calculator className="h-4 w-4" />
        Analytics
      </div>
      <div className="p-4 space-y-4">
        <div className="form-field-enterprise">
          <label className="form-label-enterprise">Select Numeric Column</label>
          <Select value={selectedColumn || ''} onValueChange={onColumnSelect}>
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Choose a column..." />
            </SelectTrigger>
            <SelectContent>
              {numericColumns.map(col => (
                <SelectItem key={col} value={col}>{col}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 animate-fade-in">
            <div className="analytics-stat">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <TrendingDown className="h-4 w-4" />
              </div>
              <div className="analytics-value">{formatNumber(stats.min)}</div>
              <div className="analytics-label">Minimum</div>
            </div>

            <div className="analytics-stat">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div className="analytics-value">{formatNumber(stats.max)}</div>
              <div className="analytics-label">Maximum</div>
            </div>

            <div className="analytics-stat">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Hash className="h-4 w-4" />
              </div>
              <div className="analytics-value">{formatNumber(stats.count)}</div>
              <div className="analytics-label">Count</div>
            </div>

            <div className="analytics-stat">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <BarChart3 className="h-4 w-4" />
              </div>
              <div className="analytics-value">{formatNumber(stats.average)}</div>
              <div className="analytics-label">Average</div>
            </div>

            <div className="analytics-stat">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Sigma className="h-4 w-4" />
              </div>
              <div className="analytics-value">{formatNumber(stats.sum)}</div>
              <div className="analytics-label">Sum</div>
            </div>
          </div>
        )}

        {!selectedColumn && (
          <div className="text-center py-4 text-muted-foreground text-sm">
            Select a numeric column to view statistics
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsPanel;
