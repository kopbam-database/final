import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel: string;
  icon: React.ReactNode;
  gradient: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, sublabel, icon, gradient }) => {
  return (
    <div className="glass-card rounded-[1.5rem] md:rounded-2xl p-4 md:p-6 transition-all border border-white/5 hover:border-blue-500/30 group">
      <div className="flex items-center justify-between mb-3 md:mb-4">
        <div className={`w-10 h-10 md:w-14 md:h-14 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-105`}>
          {icon}
        </div>
        <span className="text-[8px] md:text-[10px] font-black text-blue-400 bg-blue-500/10 px-2 md:px-3 py-1 rounded-full uppercase tracking-widest">{label}</span>
      </div>
      <p className="text-sm md:text-2xl font-black text-white mb-1 tracking-tight truncate">{value}</p>
      <p className="text-[8px] md:text-[10px] text-blue-200/40 font-bold uppercase tracking-widest">{sublabel}</p>
    </div>
  );
};

export default StatCard;