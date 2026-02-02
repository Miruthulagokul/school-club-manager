import { GraduationCap } from 'lucide-react';

const Header = () => {
  return (
    <header className="bg-table-header text-table-header-foreground shadow-enterprise">
      <div className="container py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-primary-foreground/10 flex items-center justify-center">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              Student Data Management System
            </h1>
            <p className="text-xs text-table-header-foreground/70">
              Query, Filter & Analyze Student Club Data
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
