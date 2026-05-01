
import React from 'react';

interface Props {
  summary: string;
  title: string;
  rejectionReason?: string;
}

const SummaryView: React.FC<Props> = ({ summary, title, rejectionReason }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {rejectionReason && (
        <div className="bg-amber-50 border border-amber-100 p-6 rounded-3xl flex items-start gap-5 shadow-sm">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center flex-shrink-0 text-xl">
            <i className="fas fa-info-circle"></i>
          </div>
          <div>
            <h4 className="text-[10px] font-black text-amber-700 uppercase tracking-[0.2em] mb-1">Topology Notice</h4>
            <p className="text-amber-900 font-semibold leading-relaxed">
              Mind Map generation was skipped: <span className="font-normal text-amber-800">{rejectionReason}</span>
            </p>
          </div>
        </div>
      )}

      <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-100">
        <div className="flex items-center justify-between mb-8 border-b border-gray-50 pb-6">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">
            <i className="fas fa-file-alt text-blue-600 mr-3"></i>
            Intelligence Synthesis
          </h2>
          <span className="px-3 py-1 bg-gray-100 text-gray-500 text-[9px] font-black rounded-lg uppercase tracking-widest">
            Detailed Abstract
          </span>
        </div>
        
        <div className="prose prose-blue max-w-none text-gray-700 text-lg leading-relaxed font-medium whitespace-pre-wrap">
          {summary}
        </div>
        
        <div className="mt-12 pt-8 border-t border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Verified by Neural Core</span>
          </div>
          <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">
            Export Transcript
          </button>
        </div>
      </div>
    </div>
  );
};

export default SummaryView;
