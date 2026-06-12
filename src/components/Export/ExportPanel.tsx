import React from 'react';
import { Download, Image } from 'lucide-react';
import { useGraphStore } from '@/store/useGraphStore';
import { exportToJSON } from '@/utils/exportJSON';
import { exportToPNG } from '@/utils/exportPNG';

export const ExportPanel: React.FC = () => {
  const getGraphJSON = useGraphStore(s => s.getGraphJSON);

  const handleExportJSON = () => {
    const data = getGraphJSON();
    exportToJSON(data);
  };

  const handleExportPNG = async () => {
    await exportToPNG('branch-canvas');
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={handleExportJSON}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#21262D] hover:bg-[#30363D] text-[#C9D1D9] rounded text-xs font-medium transition-colors border border-[#30363D]"
      >
        <Download size={12} /> 导出 JSON
      </button>
      <button
        onClick={handleExportPNG}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#21262D] hover:bg-[#30363D] text-[#C9D1D9] rounded text-xs font-medium transition-colors border border-[#30363D]"
      >
        <Image size={12} /> 导出 PNG
      </button>
    </div>
  );
};
