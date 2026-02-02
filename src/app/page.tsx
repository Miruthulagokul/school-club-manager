"use client";

import { useState } from 'react';
import Header from '@/components/Header';
import FileUpload from '@/components/FileUpload';
import ActionBar from '@/components/ActionBar';
import FilterPanel from '@/components/FilterPanel';
import DataGrid from '@/components/DataGrid';
import AnalyticsPanel from '@/components/AnalyticsPanel';
import { useExcelData } from '@/hooks/useExcelData';
import { toast } from '@/hooks/use-toast';

const Index = () => {
  const {
    filteredData,
    columns,
    isLoading,
    error,
    filters,
    parseFile,
    setFilter,
    applyFilters,
    clearFilters,
    query,
    exportToExcel,
    hasFilters,
  } = useExcelData();

  const [selectedAnalyticsColumn, setSelectedAnalyticsColumn] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    await parseFile(file);
    toast({
      title: 'File loaded successfully',
      description: `Loaded ${file.name}`,
    });
  };

  const handleQuery = () => {
    query();
    toast({
      title: 'Query executed',
      description: `Found ${filteredData.length} records`,
    });
  };

  const handleClear = () => {
    clearFilters();
    setSelectedAnalyticsColumn(null);
    toast({
      title: 'Filters cleared',
      description: 'All filters have been reset',
    });
  };

  const handleApplyFilter = () => {
    applyFilters();
    toast({
      title: 'Filters applied',
      description: `Showing ${filteredData.length} matching records`,
    });
  };

  const handleExport = () => {
    exportToExcel('filtered_student_data');
    toast({
      title: 'Export successful',
      description: `Exported ${filteredData.length} records to Excel`,
    });
  };

  if (error) {
    toast({
      title: 'Error',
      description: error,
      variant: 'destructive',
    });
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container py-6 flex flex-col gap-4">
        {/* Top Section: File Upload and Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <FileUpload onFileUpload={handleFileUpload} isLoading={isLoading} />
          </div>
          <div>
            <ActionBar
              onQuery={handleQuery}
              onClear={handleClear}
              onApplyFilter={handleApplyFilter}
              onExport={handleExport}
              hasData={filteredData.length > 0}
              hasFilters={hasFilters}
            />
          </div>
        </div>

        {/* Filter Panel */}
        <FilterPanel
          columns={columns}
          data={filteredData}
          filters={filters}
          onFilterChange={setFilter}
        />

        {/* Analytics Panel */}
        <AnalyticsPanel
          data={filteredData}
          columns={columns}
          selectedColumn={selectedAnalyticsColumn}
          onColumnSelect={setSelectedAnalyticsColumn}
        />

        {/* Data Grid */}
        <div className="flex-1 min-h-[400px] flex flex-col">
          <DataGrid data={filteredData} columns={columns} />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-secondary/30 py-3">
        <div className="container text-center text-xs text-muted-foreground">
          Student Data Management System • College Internal Use Only
        </div>
      </footer>
    </div>
  );
};

export default Index;
