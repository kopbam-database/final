import React, { useState } from 'react';
import { Member } from '../types.ts';
import html2canvas from 'html2canvas';
import { Icons } from '../constants.tsx';

interface InstallmentCardViewProps {
  members: Member[];
}

const InstallmentCardView: React.FC<InstallmentCardViewProps> = ({ members }) => {
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const formatIDR = (val: number | string) => {
    const num = typeof val === 'string' ? parseFloat(val) : val;
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num || 0);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: '2-digit' });
    } catch { return ""; }
  };

  const handleDownload = async () => {
    const cardElement = document.getElementById('installment-card-print');
    if (!cardElement) return;
    try {
      const canvas = await html2canvas(cardElement, { 
        backgroundColor: '#0f172a', 
        scale: 3, 
        useCORS: true,
        logging: false 
      });
      const link = document.createElement('a');
      link.href = canvas.toDataURL("image/jpeg", 0.95);
      link.download = `KARTU_KOPBAM_${selectedMember?.nama.replace(/\s+/g, '_')}.jpg`;
      link.click();
    } catch (err) { alert("Gagal mengunduh kartu."); }
  };

  const renderCard = (member: Member) => {
    const tenor = parseInt(member.tenor as string || '0');
    const paidCount = parseInt(member.paid as string || '0');
    const history = member.payment_history || [];
    const qrData = `KOPBAM-VERIFY-${member.nik}-${member.nama.replace(/\s+/g, '')}`;

    return (
      <div id="installment-card-print" className="w-[450px] bg-slate-900 rounded-[2.5rem] border-[12px] border-slate-800 shadow-5xl text-white font-sans mx-auto relative overflow-hidden flex flex-col min-h-[880px]">
        {/* Tear Line Top */}
        <div className="h-6 w-full flex items-center justify-center gap-2 px-10 pt-4 bg-slate-800/40">
           {Array.from({length: 10}).map((_, i) => <div key={i} className="w-5 h-5 rounded-full bg-slate-900" />)}
        </div>

        {/* Header Section */}
        <div className="px-10 pt-10 pb-8 border-b-2 border-dashed border-slate-700 relative">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center p-2 shadow-2xl">
                <svg viewBox="0 0 100 100" className="w-full h-full fill-black"><path d="M15 20 V80 M15 50 H30 L50 20 M30 50 L50 80" stroke="black" strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M45 25 C65 15, 85 40, 70 50 C85 60, 65 85, 45 75 Z" opacity="0.9" fill="#0ea5e9" /></svg>
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tighter text-white">KOPBAM</h1>
                <p className="text-[8px] font-black uppercase tracking-[0.2em] text-blue-400 opacity-60">Banua Mamase Cooperative</p>
              </div>
            </div>
            <div className="text-right">
               <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-[7px] font-black uppercase tracking-widest mb-1 inline-block">Member Card</div>
               <p className="text-[10px] font-mono text-slate-500">KPB-{member.nik.slice(-4)}</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div><p className="text-[7px] font-black text-slate-500 uppercase tracking-widest mb-1">Nama Pemilik</p><p className="text-2xl font-black text-white uppercase truncate">{member.nama}</p></div>
            <div className="flex justify-between items-end">
              <div><p className="text-[7px] font-black text-slate-500 uppercase tracking-widest mb-1">Nomor Induk</p><p className="text-sm font-bold text-slate-300">{member.nik}</p></div>
              <div className="text-right"><p className="text-[7px] font-black text-slate-500 uppercase tracking-widest mb-1">Plafon Pinjaman</p><p className="text-lg font-black text-emerald-400">{formatIDR(member.plafon)}</p></div>
            </div>
          </div>
        </div>

        {/* Installment Grid */}
        <div className="flex-1 px-8 py-8 bg-slate-900/50">
          <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-slate-600 text-center mb-6">Payment History Timeline</h3>
          <div className="grid grid-cols-3 gap-3">
             {Array.from({ length: tenor }).map((_, i) => {
                const isPaid = i < paidCount;
                const paymentDate = isPaid && history[history.length - 1 - i] ? formatDate(history[history.length - 1 - i]) : "";
                
                return (
                  <div key={i} className={`h-24 rounded-2xl border flex flex-col items-center justify-center p-2 relative overflow-hidden transition-all duration-300 ${isPaid ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-white/5 border-white/10 opacity-30'}`}>
                      <span className="text-[7px] font-black uppercase tracking-widest opacity-40 mb-1">Bulan {i + 1}</span>
                      <span className={`text-sm font-black ${isPaid ? 'text-emerald-400' : 'text-slate-400'}`}>{isPaid ? 'PAID' : '-'}</span>
                      {isPaid && (
                        <span className="text-[6px] font-bold text-slate-400 mt-1">{paymentDate}</span>
                      )}
                      {isPaid && <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none transform -rotate-12"><div className="border-2 border-emerald-400 p-1 text-[8px] font-black uppercase text-emerald-400">VERIFIED</div></div>}
                  </div>
                );
             })}
          </div>
        </div>

        {/* Footer / Stempel Section */}
        <div className="px-10 py-10 bg-slate-800/20 border-t-2 border-dashed border-slate-700 relative">
           <div className="flex justify-between items-center relative">
              {/* QR Code */}
              <div className="flex flex-col items-center gap-2">
                 <div className="bg-white p-2 rounded-xl shadow-xl">
                    <img src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${qrData}`} className="w-14 h-14" alt="QR" />
                 </div>
                 <p className="text-[6px] font-black text-slate-500 uppercase tracking-widest">Auth Code</p>
              </div>

              {/* Digital Stamp Online */}
              <div className="relative w-36 h-36 flex items-center justify-center">
                 <div className="absolute inset-0 border-[3px] border-indigo-500/40 rounded-full flex flex-col items-center justify-center p-2 transform rotate-6 scale-90">
                    <div className="absolute top-2 text-[6px] font-black text-indigo-400/50 uppercase tracking-tighter">KOPERASI BANUA MAMASE</div>
                    <div className="text-[14px] font-black text-indigo-500/70 border-y-2 border-indigo-500/40 py-0.5 px-4 mb-1">VERIFIED</div>
                    <div className="text-[8px] font-black text-indigo-400/50 uppercase">KETUA KOPERASI</div>
                    <div className="absolute bottom-2 text-[5px] font-bold text-indigo-400/40 tracking-widest">E-SIGNATURE SYSTEM</div>
                 </div>
                 <div className="z-10 text-center">
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-10">Validasi Digital</p>
                    <p className="text-[11px] font-black text-white uppercase italic underline decoration-indigo-500/50 underline-offset-4">Chairman Stamp</p>
                 </div>
              </div>
           </div>

           <div className="mt-8 text-center opacity-30">
              <p className="text-[7px] font-black text-slate-500 uppercase tracking-[0.8em]">Crafted by Anggarapradana © 2026</p>
           </div>
        </div>

        {/* Tear Line Bottom */}
        <div className="h-6 w-full flex items-center justify-center gap-2 px-10 pb-4 bg-slate-800/40">
           {Array.from({length: 10}).map((_, i) => <div key={i} className="w-5 h-5 rounded-full bg-slate-900" />)}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="glass-card rounded-[2rem] p-6 md:p-10 border border-white/5">
        <h3 className="text-[11px] md:text-xl font-black mb-8 uppercase tracking-widest flex items-center gap-4"><span className="w-2 h-6 md:w-3 md:h-10 bg-blue-600 rounded-full"></span>Cetak Kartu Anggota</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
          {members.map((m, i) => (
            <button key={i} onClick={() => setSelectedMember(m)} className="p-4 md:p-6 rounded-[1.5rem] bg-slate-900/50 border border-white/5 transition-all hover:border-blue-500/40 flex items-center gap-4 active:scale-95 group">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-white/10 flex items-center justify-center font-black text-white uppercase group-hover:bg-blue-600 transition-colors">{m.nama.charAt(0)}</div>
              <div className="text-left flex-1 min-w-0">
                <p className="font-black text-[11px] md:text-sm uppercase tracking-tight text-white truncate">{m.nama}</p>
                <p className="text-[9px] text-slate-500 flex items-center gap-1">Pilih Member</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {selectedMember && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-black/98 backdrop-blur-3xl animate-fade-in">
           <div className="p-6 md:p-10 flex justify-between items-center shrink-0 border-b border-white/5 max-w-5xl mx-auto w-full">
              <h2 className="text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                 <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div> Digital Preview
              </h2>
              <div className="flex gap-4">
                <button onClick={handleDownload} className="px-6 md:px-8 py-3 md:py-4 bg-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest text-white shadow-xl flex items-center gap-2 active:scale-95 transition-all">Unduh JPG</button>
                <button onClick={() => setSelectedMember(null)} className="px-6 md:px-8 py-3 md:py-4 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-white border border-white/10 active:scale-95 transition-all">Tutup</button>
              </div>
           </div>
           <div className="flex-1 overflow-auto p-4 md:p-10 flex justify-center items-start scrollbar-hide">
              <div className="scale-[0.45] sm:scale-[0.7] md:scale-90 lg:scale-100 origin-top shadow-5xl mb-32">
                 {renderCard(selectedMember)}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default InstallmentCardView;