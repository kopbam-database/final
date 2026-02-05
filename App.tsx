import React, { useState, useEffect, useMemo } from 'react';
import { Member, TabType, CooperativeStats } from './types.ts';
import { API_URL, Icons } from './constants.tsx';
import StatCard from './components/StatCard.tsx';
import MemberDetailModal from './components/MemberDetailModal.tsx';
import PaymentModal from './components/PaymentModal.tsx';
import PaymentReceiptModal from './components/PaymentReceiptModal.tsx';
import AddMemberModal from './components/AddMemberModal.tsx';
import InstallmentCardView from './components/InstallmentCardView.tsx';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

const LoginView: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setTimeout(() => {
      if (username === 'KOPBAM' && password === 'ANGGA2026') {
        localStorage.setItem('kopbam_auth', 'true');
        onLogin();
      } else {
        setError('Kredensial salah.');
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center gradient-bg p-6 overflow-hidden">
      <div className="glass-card w-full max-w-md p-8 md:p-12 rounded-[2.5rem] md:rounded-[3rem] border border-white/10 relative z-10 shadow-5xl animate-fade-in">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-white rounded-2xl mb-4 p-3 shadow-2xl">
            <svg viewBox="0 0 100 100" className="w-full h-full"><path d="M15 20 V80 M15 50 H30 L50 20 M30 50 L50 80" stroke="black" strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M45 25 C65 15, 85 40, 70 50 C85 60, 65 85, 45 75 Z" fill="#0ea5e9" opacity="0.9" /><path d="M60 40 L75 40 M60 60 L75 60" stroke="white" strokeWidth="4" /><path d="M75 30 V70 L90 50 Z" fill="#3b82f6" /></svg>
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white tracking-tighter uppercase text-center">KOPBAM DIGITAL</h1>
          <p className="text-blue-400 font-bold text-[8px] tracking-[0.4em] uppercase text-center">System Management v2.0</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-5 py-4 text-white text-sm outline-none focus:ring-2 focus:ring-blue-500" placeholder="Username" required />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-5 py-4 text-white text-sm outline-none focus:ring-2 focus:ring-blue-500" placeholder="Password" required />
          {error && <p className="text-red-400 text-[10px] font-bold text-center">{error}</p>}
          <button type="submit" disabled={loading} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-black text-xs uppercase tracking-widest transition-all">Masuk</button>
        </form>
        <div className="mt-8 text-center opacity-20">
          <p className="text-[8px] font-bold text-white tracking-[0.2em] uppercase italic">Crafted by Anggarapradana</p>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [data, setData] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState<{ members: Member[], total: number } | null>(null);
  const [paymentModal, setPaymentModal] = useState<{ show: boolean, members: Member[], type: 'single' | 'batch' }>({ show: false, members: [], type: 'single' });

  useEffect(() => {
    if (localStorage.getItem('kopbam_auth') === 'true') setIsAuthenticated(true);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}?t=${Date.now()}`);
      const result = await response.json();
      setData(result.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => { if (isAuthenticated) fetchData(); }, [isAuthenticated]);

  const stats: CooperativeStats = useMemo(() => {
    let piutang = 0, terbayar = 0, lunasCount = 0;
    data.forEach(m => {
      piutang += parseFloat(m.piutang as string || '0');
      terbayar += parseFloat(m.jumlah_yang_sudah_terbayar as string || '0');
      if (m.status_pembayaran?.toLowerCase() === 'lunas') lunasCount++;
    });
    return { totalMembers: data.length, totalReceivables: piutang, totalPaid: terbayar, totalSettledProjection: piutang + terbayar, totalLunasCount: lunasCount };
  }, [data]);

  const filteredData = useMemo(() => {
    if (!searchQuery) return data;
    const query = searchQuery.toLowerCase();
    return data.filter(m => m.nama?.toLowerCase().includes(query) || m.nik?.toString().includes(query));
  }, [data, searchQuery]);

  const chartData = useMemo(() => [
    { name: 'Aktif', value: stats.totalReceivables, color: '#3b82f6' },
    { name: 'Terbayar', value: stats.totalPaid, color: '#10b981' }
  ], [stats]);

  const handleBatchPaymentTrigger = () => {
    const unpaidMembers = data.filter(m => m.status_pembayaran?.toLowerCase() !== 'lunas');
    if (unpaidMembers.length === 0) return alert("Semua lunas.");
    setPaymentModal({ show: true, members: unpaidMembers, type: 'batch' });
  };

  const handleSinglePayment = (e: React.MouseEvent, m: Member) => {
    e.stopPropagation();
    setPaymentModal({ show: true, members: [m], type: 'single' });
  };

  const savePaymentToSheet = async (selectedMembers: Member[]) => {
    try {
      const successfulPayments: Member[] = [];
      let totalPaidAmount = 0;
      for (const member of selectedMembers) {
        const params = new URLSearchParams();
        params.append("action", "pay");
        params.append("nama", member.nama);
        const response = await fetch(API_URL, { method: "POST", body: params, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
        if (response.ok) { successfulPayments.push(member); totalPaidAmount += parseFloat(member.cicilan as string || '0'); }
      }
      setPaymentModal(prev => ({ ...prev, show: false }));
      setPaymentReceipt({ members: successfulPayments, total: totalPaidAmount });
      setTimeout(() => fetchData(), 2000);
    } catch (err) { alert("Gagal."); }
  };

  const formatIDR = (val: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);

  if (!isAuthenticated) return <LoginView onLogin={() => setIsAuthenticated(true)} />;

  return (
    <div className="flex flex-col md:flex-row h-screen overflow-hidden text-slate-100 gradient-bg">
      {/* Desktop Sidebar */}
      <aside className={`${isSidebarCollapsed ? 'w-24' : 'w-80'} hidden md:flex flex-shrink-0 flex-col border-r border-white/5 bg-slate-900/40 backdrop-blur-3xl transition-all duration-500`}>
        <div className="p-10 flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center p-2"><svg viewBox="0 0 100 100" className="w-full h-full"><path d="M15 20 V80 M15 50 H30 L50 20 M30 50 L50 80" stroke="black" strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M45 25 C65 15, 85 40, 70 50 C85 60, 65 85, 45 75 Z" fill="#0ea5e9" opacity="0.9" /></svg></div>
          {!isSidebarCollapsed && <h1 className="text-xl font-black text-white">KOPBAM</h1>}
        </div>
        <nav className="flex-1 px-5 space-y-2">
          <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl ${activeTab === 'dashboard' ? 'bg-blue-600 shadow-xl' : 'text-slate-400 hover:bg-white/5'}`}><Icons.Dashboard />{!isSidebarCollapsed && <span className="text-sm font-bold">Dashboard</span>}</button>
          <button onClick={() => setActiveTab('members')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl ${activeTab === 'members' ? 'bg-blue-600 shadow-xl' : 'text-slate-400 hover:bg-white/5'}`}><Icons.Members />{!isSidebarCollapsed && <span className="text-sm font-bold">Anggota</span>}</button>
          <button onClick={() => setActiveTab('loans')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl ${activeTab === 'loans' ? 'bg-blue-600 shadow-xl' : 'text-slate-400 hover:bg-white/5'}`}><Icons.Loans />{!isSidebarCollapsed && <span className="text-sm font-bold">Monitoring</span>}</button>
          <button onClick={() => setActiveTab('print')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl ${activeTab === 'print' ? 'bg-blue-600 shadow-xl' : 'text-slate-400 hover:bg-white/5'}`}><Icons.Payment />{!isSidebarCollapsed && <span className="text-sm font-bold">Cetak Kartu</span>}</button>
        </nav>
        <div className="p-8 border-t border-white/5">
          <button onClick={() => setIsAuthenticated(false)} className="w-full py-3 bg-red-500/10 text-red-400 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all">Logout System</button>
          <div className="mt-4 text-center opacity-20">
            <p className="text-[9px] font-bold text-white uppercase tracking-[0.2em]">Crafted by Anggarapradana</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-slate-950/20 relative pb-32 md:pb-0">
        <header className="px-6 md:px-12 py-6 md:py-10 sticky top-0 z-30 bg-slate-950/60 backdrop-blur-xl border-b border-white/5">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="w-full md:w-auto">
              <div className="md:hidden pt-1 pb-2 text-center opacity-40">
                 <p className="text-[7px] font-black uppercase tracking-[0.5em] text-white">Crafted by Anggarapradana</p>
              </div>
              <h2 className="text-[10px] md:text-sm font-black text-blue-500 uppercase tracking-[0.4em] mb-1">KOPBAM SYSTEM MANAGEMENT</h2>
              <h1 className="text-base md:text-3xl font-black text-white tracking-tighter uppercase leading-tight md:leading-none">"Koperasi Banua Mamase"</h1>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
               <button onClick={() => setIsAddMemberModalOpen(true)} className="flex-1 md:flex-none px-4 py-3 bg-blue-600 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">Tambah</button>
               <input type="text" placeholder="Cari..." className="flex-1 md:w-64 bg-slate-900/80 border border-white/10 rounded-xl px-4 py-3 text-[11px] md:text-sm outline-none focus:ring-1 focus:ring-blue-500" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
          </div>
        </header>

        <div className="p-4 md:p-12 pb-32 max-w-7xl mx-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-6 md:space-y-12 animate-fade-in">
              <div className="glass-card overflow-hidden rounded-3xl border border-blue-500/30 p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                 <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white"><Icons.Payment /></div>
                    <div><h3 className="text-sm md:text-xl font-black text-white uppercase tracking-tight">Bayar Angsuran Payroll</h3><p className="text-blue-300 text-[9px] font-bold uppercase tracking-widest mt-1 opacity-40">Payment Gateway Active</p></div>
                 </div>
                 <button onClick={handleBatchPaymentTrigger} className="w-full md:w-auto px-8 py-4 bg-blue-600 text-white rounded-xl font-black text-[10px] md:text-xs uppercase tracking-widest shadow-2xl active:scale-95 transition-all">Mulai Payroll</button>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-8">
                <StatCard label="Database" value={stats.totalMembers} sublabel="Anggota" icon={<Icons.Members />} gradient="from-blue-600 to-indigo-600" />
                <StatCard label="Piutang" value={formatIDR(stats.totalReceivables)} sublabel="Beredar" icon={<Icons.Loans />} gradient="from-blue-400 to-cyan-500" />
                <StatCard label="Masuk" value={formatIDR(stats.totalPaid)} sublabel="Total Dana" icon={<Icons.Refresh />} gradient="from-emerald-500 to-teal-600" />
                <StatCard label="Lunas" value={stats.totalLunasCount} sublabel="Selesai" icon={<Icons.AI />} gradient="from-amber-500 to-orange-600" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-10">
                <div className="lg:col-span-2 glass-card p-6 md:p-10 rounded-3xl border border-white/5">
                  <h3 className="text-[11px] md:text-base font-black mb-8 uppercase tracking-widest flex items-center gap-3"><span className="w-2 h-4 md:w-2.5 md:h-8 bg-blue-500 rounded-full"></span>Financial Analytics</h3>
                  <div className="h-[200px] md:h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={9} />
                        <YAxis stroke="#64748b" fontSize={9} tickFormatter={(v) => `${v / 1000000}M`} />
                        <Tooltip contentStyle={{ backgroundColor: '#fff', border: 'none', borderRadius: '12px', color: '#000', fontSize: '10px', fontWeight: 'bold' }} itemStyle={{ color: '#2563eb' }} cursor={{ fill: '#3b82f610' }} />
                        <Bar dataKey="value" radius={[10, 10, 4, 4]} barSize={50}>{chartData.map((e, i) => (<Cell key={i} fill={e.color} />))}</Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="glass-card p-6 md:p-10 rounded-3xl border border-white/5 flex flex-col items-center">
                  <h3 className="text-[10px] md:text-sm font-black mb-6 self-start uppercase tracking-widest">Debt Collection</h3>
                  <div className="h-[180px] md:h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart><Pie data={chartData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={8} dataKey="value">{chartData.map((e, i) => (<Cell key={i} fill={e.color} />))}</Pie><Tooltip contentStyle={{ backgroundColor: '#fff', border: 'none', borderRadius: '10px', color: '#000', fontWeight: 'bold' }} /></PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'members' && (
            <div className="space-y-6 animate-fade-in">
              <div className="glass-card rounded-2xl border border-white/5 overflow-hidden shadow-3xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead><tr className="bg-slate-900/50 border-b border-white/5"><th className="px-5 md:px-10 py-4 md:py-7 text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest">Nama Anggota</th><th className="px-5 md:px-10 py-4 md:py-7 text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest">Progress Pelunasan</th><th className="px-5 md:px-10 py-4 md:py-7 text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Detail</th></tr></thead>
                    <tbody className="divide-y divide-white/5">{filteredData.map((m, i) => {
                        const progress = Math.min(Math.round((parseInt(m.paid as string || '0') / parseInt(m.tenor as string || '1')) * 100), 100);
                        return (
                          <tr key={i} className="hover:bg-white/[0.02] cursor-pointer" onClick={() => setSelectedMember(m)}>
                            <td className="px-5 md:px-10 py-4 md:py-7 font-bold text-[11px] md:text-base text-white uppercase">{m.nama}</td>
                            <td className="px-5 md:px-10 py-4 md:py-7">
                              <div className="flex items-center gap-3">
                                <div className="w-12 md:w-20 h-1.5 md:h-2 bg-white/5 rounded-full overflow-hidden border border-white/5"><div className="h-full bg-blue-500" style={{ width: `${progress}%` }} /></div>
                                <span className="text-[9px] md:text-[10px] font-black text-blue-400">{progress}%</span>
                              </div>
                            </td>
                            <td className="px-5 md:px-10 py-4 md:py-7 text-right"><Icons.ChevronRight /></td>
                          </tr>
                        );
                    })}</tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'loans' && (
            <div className="space-y-6 animate-fade-in">
              <div className="glass-card rounded-2xl border border-white/5 overflow-hidden shadow-3xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead><tr className="bg-slate-900/50 border-b border-white/5"><th className="px-5 md:px-10 py-4 md:py-7 text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest">Anggota</th><th className="px-5 md:px-10 py-4 md:py-7 text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Aksi</th></tr></thead>
                    <tbody className="divide-y divide-white/5">{filteredData.map((m, i) => (
                      <tr key={i} className="hover:bg-white/[0.02]">
                        <td className="px-5 md:px-10 py-4 md:py-7 font-bold text-[11px] md:text-base text-white uppercase">{m.nama}</td>
                        <td className="px-5 md:px-10 py-4 md:py-7 text-right">
                          <button onClick={(e) => handleSinglePayment(e, m)} className="px-3 md:px-5 py-2 md:py-2.5 bg-emerald-600/20 text-emerald-400 rounded-lg text-[9px] font-black uppercase tracking-widest active:scale-95 transition-all">Bayar</button>
                        </td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'print' && <InstallmentCardView members={filteredData} />}
        </div>
      </main>

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-4 left-4 right-4 h-20 bg-slate-900/90 backdrop-blur-3xl border border-white/10 rounded-2xl z-50 flex items-center justify-around px-2 shadow-2xl">
        <button onClick={() => setActiveTab('dashboard')} className={`flex flex-col items-center gap-1.5 ${activeTab === 'dashboard' ? 'text-blue-400' : 'text-slate-500'}`}><Icons.Dashboard /><span className="text-[8px] font-black uppercase tracking-tighter">Home</span></button>
        <button onClick={() => setActiveTab('members')} className={`flex flex-col items-center gap-1.5 ${activeTab === 'members' ? 'text-blue-400' : 'text-slate-500'}`}><Icons.Members /><span className="text-[8px] font-black uppercase tracking-tighter">Anggota</span></button>
        <button onClick={() => setActiveTab('loans')} className={`flex flex-col items-center gap-1.5 ${activeTab === 'loans' ? 'text-blue-400' : 'text-slate-500'}`}><Icons.Loans /><span className="text-[8px] font-black uppercase tracking-tighter">Monitoring</span></button>
        <button onClick={() => setActiveTab('print')} className={`flex flex-col items-center gap-1.5 ${activeTab === 'print' ? 'text-blue-400' : 'text-slate-500'}`}><Icons.Payment /><span className="text-[8px] font-black uppercase tracking-tighter">Cetak</span></button>
        <button onClick={() => setIsAuthenticated(false)} className="flex flex-col items-center gap-1.5 text-red-500/60"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7" /></svg><span className="text-[8px] font-black uppercase tracking-tighter">Logout</span></button>
      </nav>

      {selectedMember && <MemberDetailModal member={selectedMember} onClose={() => setSelectedMember(null)} />}
      {paymentModal.show && <PaymentModal members={paymentModal.members} type={paymentModal.type} onClose={() => setPaymentModal({ ...paymentModal, show: false })} onConfirm={savePaymentToSheet} />}
      {paymentReceipt && <PaymentReceiptModal data={paymentReceipt} onClose={() => setPaymentReceipt(null)} />}
      {isAddMemberModalOpen && <AddMemberModal onClose={() => setIsAddMemberModalOpen(false)} onConfirm={async (nm) => { console.log(nm); setIsAddMemberModalOpen(false); }} />}
    </div>
  );
};

export default App;