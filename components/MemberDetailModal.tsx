import React from 'react';
import { Member } from '../types';

interface MemberDetailModalProps {
  member: Member;
  onClose: () => void;
}

const MemberDetailModal: React.FC<MemberDetailModalProps> = ({ member, onClose }) => {
  const formatIDR = (val: number | string) => {
    const num = typeof val === 'string' ? parseFloat(val) : val;
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num || 0);
  };

  const plafon = parseFloat(member.plafon as string || '0');
  const cicilan = parseFloat(member.cicilan as string || '0');
  const terbayar = parseFloat(member.jumlah_yang_sudah_terbayar as string || '0');
  const tenor = parseInt(member.tenor as string || '0');
  const piutang = parseFloat(member.piutang as string || '0');
  const paid = parseInt(member.paid as string || '0');
  const percentage = tenor > 0 ? Math.min(Math.round((paid / tenor) * 100), 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="glass-card w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-[2.5rem] shadow-5xl flex flex-col border border-blue-500/20">
        <div className="px-6 md:px-10 py-6 border-b border-white/10 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-5">
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black text-lg md:text-2xl uppercase shadow-xl shadow-blue-500/20">{member.nama.charAt(0)}</div>
            <div>
              <h3 className="text-base md:text-2xl font-black text-white uppercase tracking-tight">{member.nama}</h3>
              <p className="text-[10px] md:text-xs text-blue-400 font-black uppercase tracking-widest">Identitas NIK: {member.nik}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-full text-white transition-colors active:scale-95"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
        </div>

        <div className="p-6 md:p-10 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-8">
            {/* Core Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div className="bg-white/5 rounded-3xl p-5 border border-white/5 shadow-inner">
                  <p className="text-[8px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Plafon</p>
                  <p className="text-base md:text-xl font-black text-white">{formatIDR(plafon)}</p>
               </div>
               <div className="bg-white/5 rounded-3xl p-5 border border-white/5 shadow-inner">
                  <p className="text-[8px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Status Pinjaman</p>
                  <p className={`text-base md:text-xl font-black uppercase ${member.status_pembayaran?.toLowerCase() === 'lunas' ? 'text-emerald-400' : 'text-blue-400'}`}>{member.status_pembayaran || 'AKTIF'}</p>
               </div>
               <div className="bg-emerald-500/10 rounded-3xl p-5 border border-emerald-500/20">
                  <p className="text-[8px] md:text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Sudah Dibayar</p>
                  <p className="text-base md:text-xl font-black text-emerald-300">{formatIDR(terbayar)}</p>
               </div>
               <div className="bg-red-500/10 rounded-3xl p-5 border border-red-500/20">
                  <p className="text-[8px] md:text-[10px] font-black text-red-400 uppercase tracking-widest mb-1">Sisa Piutang</p>
                  <p className="text-base md:text-xl font-black text-red-300">{formatIDR(piutang)}</p>
               </div>
            </div>

            {/* Progress Visualization */}
            <div className="bg-slate-900/50 rounded-[2rem] p-6 md:p-8 border border-white/5">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <h4 className="text-[10px] md:text-xs font-black text-slate-500 uppercase tracking-widest">Progress Pelunasan</h4>
                  <p className="text-lg md:text-3xl font-black text-white">{percentage}%</p>
                </div>
                <p className="text-[10px] md:text-sm font-black text-blue-400 uppercase tracking-tighter">{paid} / {tenor} Bulan</p>
              </div>
              <div className="h-4 md:h-6 w-full bg-slate-800 rounded-full overflow-hidden border border-white/5 p-1">
                <div className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full transition-all duration-1000 shadow-lg" style={{ width: `${percentage}%` }} />
              </div>
            </div>
          </div>

          {/* Installment History List */}
          <div className="space-y-4">
             <h4 className="text-[10px] md:text-sm font-black text-white uppercase tracking-widest flex items-center gap-3">
               <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span> Detail Angsuran
             </h4>
             <div className="space-y-3 max-h-[300px] md:max-h-[450px] overflow-y-auto pr-3 custom-scrollbar">
               {Array.from({ length: tenor }).map((_, i) => (
                 <div key={i} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${i < paid ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-white/5 border-white/5 opacity-40'}`}>
                    <div className="flex flex-col">
                       <span className="text-[9px] md:text-[11px] font-black text-white uppercase tracking-tight">Angsuran Ke-{i + 1}</span>
                       <span className="text-[8px] font-bold text-slate-500 uppercase">{i < paid ? 'Sudah Terverifikasi' : 'Belum Dibayar'}</span>
                    </div>
                    <span className={`text-xs md:text-base font-black ${i < paid ? 'text-emerald-400' : 'text-white'}`}>{formatIDR(cicilan)}</span>
                 </div>
               ))}
             </div>
          </div>
        </div>

        <div className="p-6 border-t border-white/5 text-center bg-slate-900/50">
           <p className="text-[8px] font-black text-slate-600 uppercase tracking-[0.4em] italic">Authorized Digital Document - Crafted by Anggarapradana</p>
        </div>
      </div>
    </div>
  );
};

export default MemberDetailModal;