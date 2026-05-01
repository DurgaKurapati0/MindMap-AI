
import React from 'react';
import { SavedMap, ViewType } from '../types';

interface Props {
  history: SavedMap[];
  onSelectMap: (map: SavedMap) => void;
  onNewMap: () => void;
  onGoToDashboard: () => void;
  onLogout: () => void;
  currentView: ViewType;
  userName: string;
}

const Sidebar: React.FC<Props> = ({ history, onSelectMap, onNewMap, onGoToDashboard, onLogout, currentView, userName }) => {
  return (
    <aside className="w-72 h-screen bg-white border-r border-gray-200 text-gray-800 flex flex-col fixed left-0 top-0 z-10 shadow-sm">
      <div className="p-6">
        <button 
          onClick={onNewMap}
          className="flex items-center gap-3 mb-8 group hover:opacity-80 transition-all text-left w-full focus:outline-none"
        >
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 group-hover:scale-105 transition-transform">
            <i className="fas fa-brain text-white text-xl"></i>
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-gray-900 group-hover:text-blue-600 transition-colors">MindMap AI</h1>
        </button>
        
        <button 
          onClick={onNewMap}
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white transition-all rounded-xl flex items-center justify-center gap-2 font-semibold shadow-md shadow-blue-100 mb-8 active:scale-95"
        >
          <i className="fas fa-plus"></i>
          New Analysis
        </button>

        <nav className="space-y-1">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 px-2">Navigation</p>
          <button 
            onClick={onGoToDashboard}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium text-left ${
              currentView === 'DASHBOARD' 
              ? 'bg-blue-50 text-blue-700' 
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <i className="fas fa-th-large w-5"></i>
            Dashboard
          </button>
          <button 
            onClick={onNewMap}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium text-left ${
              currentView === 'HOME' 
              ? 'bg-blue-50 text-blue-700' 
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <i className="fas fa-pen-nib w-5"></i>
            New Input
          </button>
        </nav>
      </div>

      <div className="flex-1 overflow-y-auto px-6 custom-scrollbar">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 px-2">Recent History</p>
        <div className="space-y-2 pb-10">
          {history.length > 0 ? (
            history.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelectMap(item)}
                className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-all group border border-transparent hover:border-gray-200"
              >
                <div className="text-sm font-semibold text-gray-700 truncate group-hover:text-blue-600">
                  {item.title}
                </div>
                <div className="text-[10px] text-gray-400 mt-1 flex items-center gap-2">
                  <i className="far fa-calendar-alt"></i>
                  {item.date}
                </div>
              </button>
            ))
          ) : (
            <div className="px-2 text-xs text-gray-400 italic">No history yet</div>
          )}
        </div>
      </div>

      <div className="p-6 border-t border-gray-100 bg-gray-50/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-400 to-indigo-500 flex items-center justify-center text-[10px] font-bold text-white uppercase">
            {userName.substring(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900 leading-none truncate">{userName}</p>
            <p className="text-[10px] text-gray-500 font-medium mt-1 uppercase tracking-tighter"></p>
          </div>
          <button 
            onClick={onLogout}
            className="text-gray-400 hover:text-red-500 transition-colors"
            title="Log Out"
          >
            <i className="fas fa-sign-out-alt"></i>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
