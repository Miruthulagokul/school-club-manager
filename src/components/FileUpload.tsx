import { useCallback, useState } from 'react';
import { Upload, FileSpreadsheet, File } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  isLoading?: boolean;
}

const FileUpload = ({ onFileUpload, isLoading }: FileUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || file.name.endsWith('.csv'))) {
      onFileUpload(file);
    }
  }, [onFileUpload]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  }, [onFileUpload]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center h-full min-h-[400px]"
    >
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative group cursor-pointer w-full max-w-xl",
          "rounded-3xl border-2 border-dashed transition-all duration-300",
          isDragging
            ? "border-primary bg-primary/5 scale-102"
            : "border-slate-200 hover:border-primary/50 hover:bg-slate-50/50"
        )}
      >
        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          disabled={isLoading}
        />

        <div className="flex flex-col items-center gap-6 py-20 px-6 text-center">
          <div className={cn(
            "h-24 w-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl",
            isDragging ? "bg-primary text-white scale-110" : "bg-white text-primary"
          )}>
            {isLoading ? (
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-current" />
            ) : (
              <Upload className="h-10 w-10" />
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-bold tracking-tight text-foreground">
              {isLoading ? 'Analyzing Data...' : 'Upload Data Source'}
            </h3>
            <p className="text-muted-foreground max-w-xs mx-auto">
              Drag & drop your Excel file here, or click to browse. Supported formats: .xlsx, .csv
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <div className="px-4 py-2 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center gap-2 text-xs font-medium text-slate-500">
              <FileSpreadsheet className="h-4 w-4 text-primary" /> Excel
            </div>
            <div className="px-4 py-2 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center gap-2 text-xs font-medium text-slate-500">
              <File className="h-4 w-4 text-primary" /> CSV
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default FileUpload;
