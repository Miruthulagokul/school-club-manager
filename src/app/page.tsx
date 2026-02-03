"use client";

import { useState, useEffect } from 'react';
import { Filter } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import FileUpload from '@/components/FileUpload';
import ActionBar from '@/components/ActionBar'; // We will likely deprecate/merge this
import FilterPanel from '@/components/FilterPanel';
import DataGrid from '@/components/DataGrid';

import { useExcelData } from '@/hooks/useExcelData';
import { toast } from '@/hooks/use-toast';
import DashboardLayout from '@/components/DashboardLayout';
import { AnimatePresence, motion } from 'framer-motion';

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



  // Determine if we have data loaded to show the dashboard
  const hasData = columns.length > 0 && filteredData.length > 0;

  const handleFileUpload = async (file: File) => {
    await parseFile(file);
    toast({
      title: 'Data Loaded Successfully',
      description: `Analysis ready for ${file.name}`,
    });
  };

  const handleQuery = () => {
    query();
    toast({
      title: 'Filters Applied',
      description: `Found ${filteredData.length} records matching criteria`,
    });
  };

  const handleClear = () => {
    clearFilters();

    toast({
      title: 'Reset Complete',
      description: 'All filters cleared',
    });
  };

  const handleApplyFilter = () => {
    applyFilters();
  };

  const handleExport = () => {
    exportToExcel('school_club_data_export');
    toast({
      title: 'Export Complete',
      description: 'File has been downloaded',
    });
  };

  useEffect(() => {
    if (error) {
      toast({
        title: 'Error Parsing File',
        description: error,
        variant: 'destructive',
      });
    }
  }, [error]);

  return (
    <DashboardLayout>
      <AnimatePresence mode="wait">
        {!hasData ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="flex-1 flex flex-col items-center justify-center p-8"
          >
            <FileUpload onFileUpload={handleFileUpload} isLoading={isLoading} />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-6 h-full"
          >


            {/* Controls & Data */}
            <div className="flex-1 flex flex-col min-h-0 gap-6">
              <div className="flex flex-col gap-4">
                {/* Top Row: Label and Actions */}
                <div className="flex items-center justify-between w-full">
                  {/* Filters Label */}
                  <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-zinc-200 shadow-sm shrink-0">
                    <Filter className="h-4 w-4 text-primary" />
                    <span className="text-sm font-bold text-zinc-700">Filters</span>
                    {Object.keys(filters).length > 0 && (
                      <Badge variant="secondary" className="h-5 min-w-5 px-1 rounded-full bg-primary text-white hover:bg-primary">
                        {Object.keys(filters).length}
                      </Badge>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleExport}
                      className="px-4 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-xl shadow-lg shadow-orange-500/10 transition-all active:scale-95"
                    >
                      Export Excel
                    </button>
                    <button
                      onClick={handleClear}
                      className="px-4 py-2 bg-white text-sm font-medium text-zinc-600 border border-zinc-200 rounded-xl hover:bg-zinc-50 hover:text-zinc-900 transition-all shadow-sm"
                    >
                      Clear Filters
                    </button>
                    <button
                      onClick={handleQuery}
                      className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-bold rounded-xl shadow-lg shadow-zinc-900/10 transition-all active:scale-95"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>

                {/* Bottom Row: Filter Inputs */}
                <div className="w-full min-w-0">
                  <FilterPanel
                    columns={columns}
                    data={filteredData}
                    filters={filters}
                    onFilterChange={setFilter}
                  />
                </div>
              </div>

              <div className="flex-1 bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
                <DataGrid data={filteredData} columns={columns} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
};

export default Index;
