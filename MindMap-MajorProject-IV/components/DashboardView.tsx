
import React from 'react';
import { SavedMap } from '../types';

interface Props {
  history: SavedMap[];
  onSelectMap: (map: SavedMap) => void;
  onNewMap: () => void;
}

const DashboardView: React.FC<Props> = ({ history, onSelectMap, onNewMap }) => {
  return (
    <div className="animate-in fade-in duration-700">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Personal Dashboard</h1>
          <p className="text-gray-500 font-medium mt-2">Manage your saved intelligence and visual topologies.</p>
        </div>
        <button 
          onClick={onNewMap}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center gap-2"
        >
          <i className="fas fa-plus"></i> New Analysis
        </button>
      </div>

      {history.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-gray-100 rounded-[3rem] p-20 text-center">
          <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-gray-300 text-3xl">
            <i className="fas fa-folder-open"></i>
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No maps saved yet</h3>
          <p className="text-gray-500 mb-8 max-w-sm mx-auto">Start by analyzing some text to build your knowledge library.</p>
          <button 
            onClick={onNewMap}
            className="text-blue-600 font-black uppercase tracking-widest text-[10px] hover:underline"
          >
            Create your first map
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {history.map((item) => (
            <div 
              key={item.id}
              onClick={() => onSelectMap(item)}
              className="bg-white border border-gray-100 p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-gray-200/50 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-6">
                <span className={`px-3 py-1 text-[9px] font-black rounded-lg uppercase tracking-widest ${
                  item.data.isGraphSuitable ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {item.data.isGraphSuitable ? 'Mind Map' : 'Summary'}
                </span>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{item.date}</span>
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-4 group-hover:text-blue-600 transition-colors line-clamp-2">
                {item.title}
              </h3>
              <p className="text-sm text-gray-500 line-clamp-3 mb-8 leading-relaxed font-medium">
                {item.previewSnippet}
              </p>
              <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-blue-600">
                    {item.data.nodes.length || 1}
                  </div>
                  <div className="w-8 h-8 rounded-full bg-emerald-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-emerald-600">
                    <i className="fas fa-check"></i>
                  </div>
                </div>
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest group-hover:translate-x-1 transition-transform inline-flex items-center gap-2">
                  View Result <i className="fas fa-arrow-right"></i>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardView;
