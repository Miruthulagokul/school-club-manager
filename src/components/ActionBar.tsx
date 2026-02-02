import { Search, RotateCcw, Filter, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ActionBarProps {
  onQuery: () => void;
  onClear: () => void;
  onApplyFilter: () => void;
  onExport?: () => void;
  hasData: boolean;
  hasFilters: boolean;
}

const ActionBar = ({ onQuery, onClear, onApplyFilter, onExport, hasData, hasFilters }: ActionBarProps) => {
  return (
    <div className="panel-enterprise">
      <div className="panel-header">
        Actions
      </div>
      <div className="p-4 flex flex-wrap items-center gap-3">
        <Button
          onClick={onQuery}
          disabled={!hasData}
          className="btn-action-query border-0 gap-2"
        >
          <Search className="h-4 w-4" />
          Query
        </Button>
        
        <Button
          onClick={onClear}
          disabled={!hasFilters}
          className="btn-action-clear border-0 gap-2"
        >
          <RotateCcw className="h-4 w-4" />
          Clear
        </Button>
        
        <Button
          onClick={onApplyFilter}
          disabled={!hasData}
          className="btn-action-apply border-0 gap-2"
        >
          <Filter className="h-4 w-4" />
          Apply Filter
        </Button>

        {onExport && (
          <Button
            onClick={onExport}
            disabled={!hasData}
            variant="outline"
            className="gap-2 ml-auto"
          >
            <Download className="h-4 w-4" />
            Export
          </Button>
        )}
      </div>
    </div>
  );
};

export default ActionBar;
