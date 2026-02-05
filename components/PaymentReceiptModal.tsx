import React from 'react';
import { Member } from '../types';
import html2canvas from 'html2canvas';

interface PaymentReceiptModalProps {
  data: {
    members: Member[];
    total: number;
  };
  onClose: () => void;
}

const PaymentReceiptModal: React.FC<PaymentReceiptModalProps> = ({ data, onClose }) => {
  const formatIDR = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  const handleDownload = async () => {
    const element = document.getElementById('receipt-download-area');
    if (!element) return;
    try {
      const canvas = await html2canvas(element, { backgroundColor: '#020617', scale: 3, useCORS: true });
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/jpeg', 0.95);
      link.download = `STRUK_KOPBAM_${new Date().getTime()}.jpg`;
      link.click();
    } catch (err) { alert("Gagal."); }
  };

  const receiptId = `TX-${Math.random().toString(36).substring(7).toUpperCase()}`;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-black/98 backdrop-blur-3xl animate-fade-in">
      <div className="p-6 md:p-10 flex justify-between items-center shrink-0 border-b border-white/5 max-w-2xl mx-auto w-full">
           <h2 className="text-white text-xs font-black uppercase tracking-widest">Digital Receipt</h2>
           <div className="flex gap-4">
              <button onClick={handleDownload} className="px-6 py-4 bg-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest text-white shadow-xl active:scale-95 transition-all">Simpan JPG</button>
              <button onClick={onClose} className="px-6 py-4 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-white active:scale-95 transition-all">Tutup</button>
           </div>
      </div>

      <div className="flex-1 overflow-auto p-6 md:p-10 flex justify-center">
        <div id="receipt-download-area" className="bg-slate-950 p-10 md:p-14 rounded-[3.5rem] border border-white/5 relative shadow-5xl max-w-lg w-full text-slate-300 mb-20 h-fit">
           <div className="absolute top-0 inset-x-0 h-2 bg-blue-600"></div>
           
           <div className="text-center mb-10 pb-10 border-b border-dashed border-white/10">
             <div className="w-16 h-16 bg-white rounded-2xl mx-auto mb-4 p-3 shadow-2xl">
                <svg viewBox="0 0 100 100" className="w-full h-full"><path d="M15 20 V80 M15 50 H30 L50 20 M30 50 L50 80" stroke="black" strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M45 25 C65 15, 85 40, 70 50 C85 60, 65 85, 45 75 Z" fill="#0ea5e9" opacity="0.9" /></svg>
             </div>
             <h1 className="text-2xl font-black text-white tracking-tighter uppercase">KOPBAM DIGITAL</h1>
             <p className="text-[9px] text-blue-400 font-black tracking-[0.3em] uppercase mt-1 italic">Verified Official Receipt</p>
           </div>

           <div className="space-y-4 mb-10 text-[11px] md:text-[13px]">
              <div className="flex justify-between py-2 border-b border-white/5"><span className="font-bold text-slate-500 uppercase text-[9px]">ID Transaksi</span><span className="font-black text-white">{receiptId}</span></div>
              <div className="flex justify-between py-2 border-b border-white/5"><span className="font-bold text-slate-500 uppercase text-[9px]">Waktu Bayar</span><span className="font-black text-white">{new Date().toLocaleString('id-ID')}</span></div>
           </div>

           <div className="mb-10 bg-white/5 rounded-2xl p-6 border border-white/5 space-y-3">
              {data.members.map((m, i) => (
                 <div key={i} className="flex justify-between items-center"><span className="text-white font-black uppercase text-[10px]">{m.nama}</span><span className="font-black text-[10px] text-emerald-400">{formatIDR(parseFloat(m.cicilan as string || '0'))}</span></div>
              ))}
           </div>

           <div className="bg-blue-600 p-8 rounded-2xl mb-12 text-center shadow-xl">
              <span className="text-[9px] font-black text-blue-100 uppercase tracking-widest mb-1 block">Total Dana Disetorkan</span>
              <span className="text-2xl md:text-3xl font-black text-white tracking-tighter">{formatIDR(data.total)}</span>
           </div>

           {/* Verifikasi Digital Stempel */}
           <div className="flex flex-col items-center gap-6 border-t border-white/5 pt-10">
              <div className="relative w-32 h-32 flex items-center justify-center">
                 <div className="absolute inset-0 border-2 border-indigo-500/30 rounded-full flex flex-col items-center justify-center transform -rotate-6">
                    <span className="text-[6px] font-black text-indigo-500/50 uppercase tracking-tighter">KOP. BANUA MAMASE</span>
                    <span className="text-[10px] font-black text-indigo-500/60 border-y-2 border-indigo-500/30 py-0.5 px-3">PAID</span>
                    <span className="text-[6px] font-black text-indigo-500/50 uppercase">OFFICIAL STAMP</span>
                 </div>
                 <div className="text-center z-10">
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-10">Ketua Koperasi</p>
                    <p className="text-[9px] font-bold text-white uppercase italic underline">E-Verified</p>
                 </div>
              </div>

              <div className="flex flex-col items-center gap-3">
                 <div className="bg-white p-2 rounded-lg">
                    <img src={`https://barcodeapi.org/api/128/${receiptId}`} alt="Barcode" className="h-8 w-40 object-contain" />
                 </div>
                 <p className="text-[8px] font-bold text-slate-500 italic">Crafted by Anggarapradana © 2026</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentReceiptModal;