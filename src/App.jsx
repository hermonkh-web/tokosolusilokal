import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, ChevronDown, CheckCircle2, MessageCircle, 
  Zap, ShieldCheck, CreditCard, Clock, Star, Menu, X, 
  ExternalLink, ChevronRight, TrendingUp, Award,
  LayoutDashboard, Package, Settings, LogOut, Plus, Minus, Edit, Eye, EyeOff, Save, Trash2,
  Users,Lock
} from 'lucide-react';

import { supabase } from './supabaseClient';

// === CONFIGURATION & MOCK DATA ===

const TESTIMONIALS = [
  { name: "Budi Santoso", role: "Content Creator", text: "Proses cepat banget! Gak sampai 5 menit Canva Pro langsung aktif di akun pribadi saya. Recommended parah.", rating: 5 },
  { name: "Siti Aminah", role: "Mahasiswa", text: "Awalnya ragu karena harganya murah banget, ternyata beneran legal dan masuk family plan. Garansinya juga aktif.", rating: 5 },
  { name: "Reza Pahlevi", role: "Freelance Designer", text: "Udah langganan 3 kali disini untuk perpanjang Adobe dan Canva. Admin responsif jam 11 malam tetep dibalas.", rating: 5 },
];

const FAQS = [
  { q: "Apakah produk ini original dan legal?", a: "Ya, 100% original dan legal. Kami menggunakan metode pembayaran resmi dan subscription plan yang sah (seperti Family Plan, Edu, atau Enterprise) untuk memberikan harga terbaik tanpa mengorbankan keamanan." },
  { q: "Bagaimana proses pembeliannya?", a: "Sangat mudah! Pilih produk, klik 'Pesan via WhatsApp', dan Anda akan diarahkan ke admin kami. Lakukan pembayaran via transfer bank/e-wallet, konfirmasi, dan produk akan langsung diproses." },
  { q: "Apakah ada garansi jika akun bermasalah?", a: "Tentu. Kami memberikan garansi penuh sesuai masa aktif produk yang Anda beli. Jika premium hilang, hubungi CS kami dan akan diganti 100%." }
];

// === UTILS ===
const formatIDR = (number) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(Number(number) || 0);
};

const getWhatsAppLink = (phone, text) => {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
};

const calculateDiscount = (original, current) => {
  if (!original || original <= current) return 0;
  return Math.round(((original - current) / original) * 100);
};

// === COMPONENT: Shared UI ===
const Logo = ({ lightText = false }) => (
  <div className="flex items-center gap-2">
    <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center overflow-hidden rounded-lg">
       <img src="logo.png" alt="SolusiLokal Icon" className="w-full h-full object-contain" />
    </div>
    <div className="flex flex-col pt-1">
      <span className={`font-heading font-bold text-xl leading-none tracking-tight ${lightText ? 'text-white' : 'text-slate-900'}`}>Solusi</span>
      <span className={`font-heading font-bold text-xl leading-none tracking-tight -mt-0.5 ${lightText ? 'text-white' : 'text-slate-900'}`}>Lokal<span className="text-brand-magenta">.ID</span></span>
    </div>
  </div>
);

const Badge = ({ status }) => {
  switch (status) {
    case 'ready': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200"><CheckCircle2 className="w-3.5 h-3.5" /> Tersedia</span>;
    case 'low': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-700 border border-orange-200"><Clock className="w-3.5 h-3.5" /> Sisa Dikit</span>;
    case 'out': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700 border border-rose-200"><X className="w-3.5 h-3.5" /> Habis</span>;
    default: return null;
  }
};


// === COMPONENT: Admin PIN Login ===
const AdminPinLogin = ({ onBack, onSuccess }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Memanggil fungsi RPC yang dibuat di Supabase
      const { data, error } = await supabase.rpc('verify_admin_pin', {
        input_pin: pin
      });

      if (error) throw error;

      if (data) {
        onSuccess(); // PIN Benar
      } else {
        setError('PIN salah, silakan coba lagi.');
        setPin('');
      }
    } catch (err) {
      console.error(err);
      setError('Terjadi kesalahan koneksi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-body">
      <div className="bg-white max-w-sm w-full p-8 rounded-3xl shadow-xl border border-slate-100 animate-in zoom-in-95">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-brand-cyan/10 rounded-2xl flex items-center justify-center text-brand-cyan">
            <Lock className="w-8 h-8" />
          </div>
        </div>
        <h2 className="text-2xl font-heading font-bold text-center text-slate-900 mb-2">Akses Admin</h2>
        <p className="text-center text-slate-500 text-sm mb-8">Masukkan PIN keamanan untuk mengelola sistem toko.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="password"
              maxLength="6"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} // Hanya terima angka
              placeholder="Masukkan PIN"
              className="w-full text-center tracking-[0.5em] text-2xl px-4 py-4 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan focus:border-brand-cyan outline-none transition-all"
              autoFocus
            />
          </div>
          
          {error && <p className="text-rose-500 text-sm text-center font-medium">{error}</p>}
          
          <button
            type="submit"
            disabled={isLoading || pin.length < 4}
            className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-brand-cyan shadow-lg shadow-slate-900/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isLoading ? 'Memverifikasi...' : 'Masuk Dashboard'}
          </button>
        </form>

        <button 
          onClick={onBack}
          className="w-full mt-4 py-3 text-slate-500 text-sm font-medium hover:text-slate-900 transition-colors"
        >
          Kembali ke Toko
        </button>
      </div>
    </div>
  );
};

// === COMPONENT: Admin Dashboard ===
const AdminDashboard = ({ products, setProducts, settings, setSettings, onLogout }) => {
  const [activeTab, setActiveTab] = useState('products');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '', category: '', price: 0, originalPrice: 0, stock: 0, 
    description: '', requirements: '', features: '', imageGradient: '', isVisible: true
  });

  const [localSettings, setLocalSettings] = useState(settings);

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        ...product,
        features: product.features ? product.features.join('\n') : ''
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '', category: 'General', price: 0, originalPrice: 0, stock: 10, 
        description: '', requirements: '', features: '', 
        status: 'ready', isVisible: true, imageGradient: 'from-[#00B4D8] to-[#1E3A8A]'
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveProduct = async () => {
    const newStatus = formData.stock === 0 ? 'out' : formData.stock <= 5 ? 'low' : 'ready';
    const featuresArray = typeof formData.features === 'string' ? formData.features.split('\n').filter(f => f.trim() !== '') : formData.features;

    const productToSave = { 
      name: formData.name,
      category: formData.category,
      price: formData.price,
      originalPrice: formData.originalPrice,
      stock: formData.stock,
      description: formData.description,
      requirements: formData.requirements,
      features: featuresArray,
      imageGradient: formData.imageGradient,
      isVisible: formData.isVisible,
      status: newStatus 
    };

    if (editingProduct) {
      const { data, error } = await supabase.from('products').update(productToSave).eq('id', editingProduct.id).select();
      if (error) { alert('Gagal mengupdate produk!'); return; }
      setProducts(products.map(p => p.id === editingProduct.id ? (data ? data[0] : { ...p, ...productToSave }) : p));
    } else {
      productToSave.id = Date.now().toString(); 
      const { data, error } = await supabase.from('products').insert([productToSave]).select();
      if (error) { alert('Gagal menambah produk!'); return; }
      setProducts([(data ? data[0] : productToSave), ...products]);
    }
    setIsModalOpen(false);
  };

  const handleStockChange = async (id, amount) => {
    const target = products.find(p => p.id === id);
    if (!target) return;

    const newStock = Math.max(0, target.stock + amount);
    let newStatus = 'ready';
    if (newStock === 0) newStatus = 'out';
    else if (newStock <= 5) newStatus = 'low';

    setProducts(products.map(p => p.id === id ? { ...p, stock: newStock, status: newStatus } : p));
    const { error } = await supabase.from('products').update({ stock: newStock, status: newStatus }).eq('id', id);
    if (error) alert("Terjadi kesalahan sinkronisasi stok dengan server.");
  };

  const toggleVisibility = async (id) => {
    const target = products.find(p => p.id === id);
    if (!target) return;
    const newVisibility = !target.isVisible;
    setProducts(products.map(p => p.id === id ? { ...p, isVisible: newVisibility } : p));
    const { error } = await supabase.from('products').update({ isVisible: newVisibility }).eq('id', id);
    if (error) alert("Terjadi kesalahan mengubah visibilitas.");
  };

  const handleDelete = async (id) => {
    if(confirm('Yakin ingin menghapus produk ini?')) {
      setProducts(products.filter(p => p.id !== id));
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) alert("Gagal menghapus produk dari database.");
    }
  };

  const handleSaveSettings = async () => {
    setSettings(localSettings);
  const { error } = await supabase.from('settings').update(localSettings).eq('id', 1);
  if (error) {
    console.error("DEBUG SUPABASE ERROR:", error); // Buka inspect element -> console
    alert('Gagal menyimpan pengaturan ke database!');
  }
    else alert('Pengaturan berhasil disimpan dan live!');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-body">
      
      {/* Mobile Header & Navbar */}
      <div className="md:hidden flex flex-col w-full bg-slate-900 shadow-md z-10 sticky top-0">
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <Logo lightText={true} />
          <button onClick={onLogout} className="flex items-center gap-1.5 text-xs font-medium bg-rose-500/20 text-rose-400 px-3 py-1.5 rounded-lg border border-rose-500/30 active:bg-rose-500/30">
            <LogOut className="w-3.5 h-3.5" /> Kembali
          </button>
        </div>
        <div className="flex overflow-x-auto">
           <button onClick={() => setActiveTab('products')} className={`flex-1 p-3 text-sm font-medium whitespace-nowrap transition-colors ${activeTab === 'products' ? 'bg-brand-cyan/20 text-brand-cyan border-b-2 border-brand-cyan' : 'text-slate-400'}`}>Kelola Produk</button>
           <button onClick={() => setActiveTab('orders')} className={`flex-1 p-3 text-sm font-medium whitespace-nowrap transition-colors ${activeTab === 'orders' ? 'bg-brand-cyan/20 text-brand-cyan border-b-2 border-brand-cyan' : 'text-slate-400'}`}>Pesanan</button>
           <button onClick={() => setActiveTab('settings')} className={`flex-1 p-3 text-sm font-medium whitespace-nowrap transition-colors ${activeTab === 'settings' ? 'bg-brand-cyan/20 text-brand-cyan border-b-2 border-brand-cyan' : 'text-slate-400'}`}>Pengaturan Web</button>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex-col hidden md:flex h-screen sticky top-0">
        <div className="p-6 border-b border-slate-800">
          <div className="bg-white/10 p-3 rounded-xl inline-block mb-2 backdrop-blur-md">
            <Logo lightText={true} />
          </div>
          <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase mt-4">Admin Dashboard</div>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => setActiveTab('products')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'products' ? 'bg-brand-cyan/10 text-brand-cyan' : 'hover:bg-white/5 hover:text-white'}`}>
            <Package className="w-5 h-5" /> Kelola Produk
          </button>
          <button onClick={() => setActiveTab('orders')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'orders' ? 'bg-brand-cyan/10 text-brand-cyan' : 'hover:bg-white/5 hover:text-white'}`}>
            <LayoutDashboard className="w-5 h-5" /> Pesanan & Chat
          </button>
          <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'settings' ? 'bg-brand-cyan/10 text-brand-cyan' : 'hover:bg-white/5 hover:text-white'}`}>
            <Settings className="w-5 h-5" /> Pengaturan Web
          </button>
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button onClick={onLogout} className="flex items-center gap-3 px-4 py-3 w-full hover:bg-rose-500/10 hover:text-rose-400 rounded-xl font-medium transition-colors">
            <LogOut className="w-5 h-5" /> Kembali ke Toko
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-auto md:h-screen">
        
        {/* TAB: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div>
                <h1 className="text-2xl font-heading font-bold text-slate-900">Manajemen Produk</h1>
                <p className="text-slate-500 text-sm md:text-base">Atur stok, fitur, harga coret, dan persyaratan produk.</p>
              </div>
              <button onClick={() => handleOpenModal()} className="w-full sm:w-auto flex justify-center items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-brand-cyan shadow-lg shadow-slate-900/10 transition-all">
                <Plus className="w-5 h-5" /> Tambah Produk
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[800px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-sm font-semibold text-slate-600">
                      <th className="p-4">Info Produk</th>
                      <th className="p-4">Harga Final</th>
                      <th className="p-4 text-center">Stok</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {products.map((product) => (
                      <tr key={product.id} className={`hover:bg-slate-50 transition-colors ${!product.isVisible ? 'opacity-60 bg-slate-50/50' : ''}`}>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${product.imageGradient || 'from-slate-200 to-slate-400'} flex-shrink-0`}></div>
                            <div>
                              <div className="font-bold text-slate-900">{product.name}</div>
                              <div className="text-xs text-slate-500">{product.category}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium text-slate-900">{formatIDR(product.price)}</div>
                          {product.originalPrice > product.price && (
                             <div className="text-xs text-slate-400 line-through">{formatIDR(product.originalPrice)}</div>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-3 bg-white border border-slate-200 rounded-lg px-2 py-1 w-max mx-auto shadow-sm">
                            <button onClick={() => handleStockChange(product.id, -1)} className="p-1 hover:bg-rose-100 rounded text-slate-600 hover:text-rose-600 transition-colors"><Minus className="w-3.5 h-3.5"/></button>
                            <span className="font-bold text-slate-900 w-6 text-center text-sm">{product.stock}</span>
                            <button onClick={() => handleStockChange(product.id, 1)} className="p-1 hover:bg-emerald-100 rounded text-slate-600 hover:text-emerald-600 transition-colors"><Plus className="w-3.5 h-3.5"/></button>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex flex-col gap-1 items-start">
                             <Badge status={product.status} />
                             {!product.isVisible && <span className="text-[10px] font-semibold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full uppercase tracking-wider">Hidden</span>}
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-1">
                            <button onClick={() => toggleVisibility(product.id)} className="p-2 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors" title={product.isVisible ? "Sembunyikan" : "Tampilkan"}>
                              {product.isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                            <button onClick={() => handleOpenModal(product)} className="p-2 hover:bg-brand-cyan/10 rounded-lg text-brand-cyan transition-colors" title="Edit Produk">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete(product.id)} className="p-2 hover:bg-rose-100 rounded-lg text-rose-600 transition-colors" title="Hapus Produk">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ORDERS (MOCK) */}
        {activeTab === 'orders' && (
          <div className="flex flex-col items-center justify-center h-[70vh] text-center animate-in fade-in">
             <div className="w-20 h-20 bg-brand-cyan/10 rounded-full flex items-center justify-center mb-6">
                <LayoutDashboard className="w-10 h-10 text-brand-cyan" />
             </div>
             <h2 className="text-2xl font-bold text-slate-900 mb-2">Fitur Segera Hadir</h2>
             <p className="text-slate-500 max-w-md">Sistem perekapan pesanan otomatis akan diaktifkan setelah database Supabase dikonfigurasi.</p>
          </div>
        )}

        {/* TAB: SETTINGS (PROMO & WA) */}
        {activeTab === 'settings' && (
          <div className="animate-in fade-in duration-300 max-w-3xl pb-10">
             <h1 className="text-2xl font-heading font-bold text-slate-900 mb-6">Pengaturan Web & Promo</h1>
             
             <div className="space-y-6">
               <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">Pengaturan Umum</h3>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Nomor WhatsApp Admin (62xxx)</label>
                    <input 
                      type="text" 
                      value={localSettings.whatsappnumber}
                      onChange={e => setLocalSettings({...localSettings, whatsappnumber: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan focus:border-brand-cyan outline-none" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Pesan WA Default (Produk Biasa)</label>
                    <textarea rows="2" value={localSettings.defaultmessage} onChange={e => setLocalSettings({...localSettings, defaultmessage: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan focus:border-brand-cyan outline-none"></textarea>
                  </div>
               </div>

               <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-brand-magenta" /> Banner Promo Berjalan
                  </h3>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Judul Promo</label>
                    <input type="text" value={localSettings.promotitle} onChange={e => setLocalSettings({...localSettings, promotitle: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan focus:border-brand-cyan outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Deskripsi Promo</label>
                    <textarea rows="2" value={localSettings.promodesc} onChange={e => setLocalSettings({...localSettings, promodesc: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan focus:border-brand-cyan outline-none"></textarea>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Teks Tombol CTA</label>
                      <input type="text" value={localSettings.promocta} onChange={e => setLocalSettings({...localSettings, promocta: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan focus:border-brand-cyan outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Pesan WA Tujuan (Klaim Promo)</label>
                      <input type="text" value={localSettings.promomessage} onChange={e => setLocalSettings({...localSettings, promomessage: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan focus:border-brand-cyan outline-none" />
                    </div>
                  </div>
               </div>
               
               <button onClick={handleSaveSettings} className="px-8 py-3.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-brand-cyan shadow-lg shadow-slate-900/10 hover:shadow-cyan-500/30 transition-all flex items-center gap-2">
                  <Save className="w-5 h-5" /> Simpan Pengaturan
               </button>
             </div>
          </div>
        )}
      </main>

      {/* Admin Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative bg-white w-full max-w-2xl rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white z-10">
               <h3 className="font-heading font-bold text-xl">{editingProduct ? 'Edit Produk' : 'Tambah Produk'}</h3>
               <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full"><X className="w-5 h-5"/></button>
             </div>
             
             <div className="p-6 space-y-5 overflow-y-auto flex-1">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                 <div className="sm:col-span-2">
                   <label className="block text-sm font-semibold text-slate-700 mb-1">Nama Produk</label>
                   <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan outline-none" />
                 </div>
                 
                 <div>
                   <label className="block text-sm font-semibold text-slate-700 mb-1">Harga Jual (Rp)</label>
                   <input type="number" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan outline-none" />
                 </div>
                 <div>
                   <label className="block text-sm font-semibold text-slate-700 mb-1">Harga Coret / Asli (Rp)</label>
                   <input type="number" value={formData.originalPrice} onChange={e => setFormData({...formData, originalPrice: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan outline-none" placeholder="Isi 0 jika tidak ada promo" />
                 </div>

                 <div>
                   <label className="block text-sm font-semibold text-slate-700 mb-1">Stok Tersedia</label>
                   <input type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan outline-none" />
                 </div>
                 <div>
                   <label className="block text-sm font-semibold text-slate-700 mb-1">Kategori</label>
                   <input type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan outline-none" />
                 </div>

                 <div className="sm:col-span-2">
                   <label className="block text-sm font-semibold text-slate-700 mb-1">Warna Gradient (Tailwind Class)</label>
                   <input type="text" value={formData.imageGradient} onChange={e => setFormData({...formData, imageGradient: e.target.value})} placeholder="from-[#00B4D8] to-[#1E3A8A]" className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan outline-none text-sm font-mono bg-slate-50" />
                 </div>

                 <div className="sm:col-span-2">
                   <label className="block text-sm font-semibold text-slate-700 mb-1">Deskripsi Singkat</label>
                   <textarea rows="2" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan outline-none"></textarea>
                 </div>

                 <div className="sm:col-span-2">
                   <label className="block text-sm font-semibold text-slate-700 mb-1">Fitur Utama (Pisahkan dengan Enter)</label>
                   <textarea rows="3" value={formData.features} onChange={e => setFormData({...formData, features: e.target.value})} placeholder="Fitur premium 1&#10;Garansi 1 Tahun&#10;Full akses" className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan outline-none leading-relaxed"></textarea>
                 </div>

                 <div className="sm:col-span-2">
                   <label className="block text-sm font-semibold text-slate-700 mb-1">Persyaratan / Catatan Khusus</label>
                   <textarea rows="2" value={formData.requirements} onChange={e => setFormData({...formData, requirements: e.target.value})} placeholder="Harus kirim email aktif..." className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-cyan outline-none"></textarea>
                 </div>
               </div>
             </div>
             
             <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 rounded-b-3xl">
               <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-200 transition-colors">Batal</button>
               <button onClick={handleSaveProduct} className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-white bg-brand-cyan hover:bg-cyan-600 shadow-md shadow-cyan-500/30 transition-colors">
                 <Save className="w-4 h-4"/> Simpan Produk
               </button>
             </div>
          </div>
        </div>
      )}
    </div>);
};


// === COMPONENT: Main Storefront ===
export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  const [products, setProducts] = useState([]);
  const [currentView, setCurrentView] = useState('store'); 
  
  // TAMBAHKAN STATE PIN DISINI
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false)
  
const [settings, setSettings] = useState({
    whatsappnumber: "6282150246420",
    defaultmessage: "Halo Admin SolusiLokal.ID, saya ingin pesan *{product}*. Tolong diproses ya.",
    promotitle: "Promo Bundling Spesial",
    promodesc: "Dapatkan diskon ekstra 15% untuk pembelian 2 produk digital sekaligus.",
    promocta: "Klaim Promo via WA ",
    promomessage: "Halo Admin SolusiLokal.ID, saya mau klaim Promo Bundling. Gimana caranya?"
  });

  useEffect(() => {
    // Simulasi Fetch Supabase: Hapus ini dan ganti dengan fetch asli jika backend sudah siap
    const fetchSupabaseData = async () => {
      const { data: prodData } = await supabase.from('products').select('*');
      if (prodData && prodData.length > 0) setProducts(prodData);

      const { data: setData } = await supabase.from('settings').select('*').single();
      if (setData) setSettings(setData);
    };
    fetchSupabaseData();

    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (selectedProduct || mobileMenuOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
  }, [selectedProduct, mobileMenuOpen]);

// UBAH BAGIAN RENDER ADMIN INI
    if (currentView === 'admin') {
      if (!isAdminAuthenticated) {
        return (
          <AdminPinLogin 
            onSuccess={() => setIsAdminAuthenticated(true)}
            onBack={() => setCurrentView('store')}
          />
        );
      }
      return (
        <AdminDashboard 
          products={products} 
          setProducts={setProducts} 
          settings={settings} 
          setSettings={setSettings} 
          onLogout={() => {
            setIsAdminAuthenticated(false); // Reset sesi PIN saat logout
            setCurrentView('store');
          }} 
        />
      );
    }
    
  const visibleProducts = products.filter(p => p.isVisible);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-700 font-body antialiased scroll-smooth relative">
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=Poppins:wght@600;700;800&display=swap');
        :root {
          --color-brand-cyan: #00B4D8;
          --color-brand-magenta: #E6007E;
          --color-brand-orange: #FF8A00;
          --color-brand-yellow: #FFC400;
        }
        .font-heading { font-family: 'Poppins', sans-serif; }
        .font-body { font-family: 'IBM Plex Sans', sans-serif; }
        .bg-brand-cyan { background-color: var(--color-brand-cyan); }
        .bg-brand-magenta { background-color: var(--color-brand-magenta); }
        .text-brand-cyan { color: var(--color-brand-cyan); }
        .text-brand-magenta { color: var(--color-brand-magenta); }
        .gradient-text { background-clip: text; -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .premium-shadow { box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01); }
        .premium-shadow-hover:hover { box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05); transform: translateY(-3px); }
      `}} />

      {/* Floating WA Button (Khusus Mobile) */}
      <a 
        href={getWhatsAppLink(settings.whatsappnumber, "Halo Admin, saya butuh konsultasi produk digital.")} 
        target="_blank" rel="noreferrer"
        className={`md:hidden fixed bottom-6 right-6 z-[45] bg-emerald-500 text-white p-4 rounded-full shadow-xl shadow-emerald-500/30 transition-transform ${selectedProduct || mobileMenuOpen ? 'scale-0' : 'scale-100 hover:scale-110 active:scale-95'}`}
      >
        <MessageCircle className="w-7 h-7" />
      </a>

      {/* Navbar (Dikembalikan smooth transition & blur) */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          isScrolled || mobileMenuOpen 
            ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100 py-3' 
            : 'bg-white md:bg-transparent py-4 md:py-5'
        }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <a href="#" className="flex-shrink-0 z-50"><Logo lightText={false} /></a>
          <div className="hidden md:flex items-center gap-8">
            <a href="#produk" className="text-sm font-medium text-slate-700 hover:text-brand-cyan transition-colors">Produk</a>
            <a href="#testimoni" className="text-sm font-medium text-slate-700 hover:text-brand-cyan transition-colors">Testimoni</a>
            <a href="#cara-beli" className="text-sm font-medium text-slate-700 hover:text-brand-cyan transition-colors">Cara Beli</a>
          </div>
          <div className="hidden md:flex">
            <a href={getWhatsAppLink(settings.whatsappnumber, "Halo Admin SolusiLokal.ID")} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-900 text-white text-sm font-medium hover:bg-brand-cyan transition-all shadow-md">
              <MessageCircle className="w-4 h-4" /> Hubungi CS
            </a>
          </div>
          <button className="md:hidden z-50 p-2 rounded-xl bg-slate-50 border border-slate-200" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
        {/* Mobile Menu Overlay */}
        <div className={`fixed inset-0 bg-white z-40 transition-transform duration-300 ease-in-out ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'} md:hidden pt-24 px-6 flex flex-col gap-6`}>
            <a href="#produk" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-heading font-semibold text-slate-900">Produk Pilihan</a>
            <a href="#testimoni" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-heading font-semibold text-slate-900">Kata Mereka</a>
            <a href="#cara-beli" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-heading font-semibold text-slate-900">Cara Pembelian</a>
        </div>
      </nav>

      {/* Hero (Dikembalikan ke layout & headline awal yang rapi) */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[600px] h-[600px] bg-gradient-to-br from-brand-cyan/20 via-brand-magenta/10 to-transparent rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[500px] h-[500px] bg-gradient-to-tr from-brand-yellow/20 via-brand-orange/10 to-transparent rounded-full blur-3xl -z-10"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm mb-6">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-magenta opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-magenta"></span>
                </span>
                <span className="text-xs font-semibold text-slate-700 tracking-wide uppercase">Marketplace Digital Terpercaya</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-slate-900 leading-[1.1] tracking-tight mb-6">
                Tingkatkan Produktivitas, <br className="hidden lg:block"/>
                <span className="bg-gradient-to-r from-brand-cyan via-brand-magenta to-brand-orange gradient-text">Lebih Hemat.</span>
              </h1>
              
              <p className="text-lg md:text-xl text-slate-600 mb-8 max-w-2xl mx-auto lg:mx-0 font-body">
                Dapatkan akses ke aplikasi premium seperti Gemini Pro, Canva, dan Microsoft 365 dengan harga terjangkau, legal, dan bergaransi penuh.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <a href="#produk" className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-slate-900 text-white font-medium hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 flex items-center justify-center gap-2">
                  Lihat Produk
                  <ChevronDown className="w-4 h-4" />
                </a>
                <a href="#cara-beli" className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-white text-slate-700 border border-slate-200 font-medium hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                  Cara Kerja
                </a>
              </div>
              
              <div className="mt-10 flex items-center justify-center lg:justify-start gap-6 text-sm text-slate-500">
                <div className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-500"/> 100% Legal</div>
                <div className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-brand-orange"/> Aktivasi Cepat</div>
                <div className="flex items-center gap-1.5"><Award className="w-4 h-4 text-brand-cyan"/> Bergaransi</div>
              </div>
            </div>

            <div className="relative hidden lg:block h-[500px]">
              <div className="absolute inset-0 bg-white/50 backdrop-blur-md rounded-[40px] border border-white/80 shadow-2xl flex items-center justify-center overflow-hidden">
                <div className="absolute top-10 left-10 right-10 h-64 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col p-4 transform rotate-[-2deg] transition-transform hover:rotate-0 duration-500">
                   <div className="flex justify-between items-center mb-4 border-b border-slate-50 pb-4">
                      <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-rose-400"></div>
                        <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                        <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                      </div>
                      <div className="h-4 w-24 bg-slate-100 rounded-full"></div>
                   </div>
                   <div className="flex gap-4">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-brand-cyan to-blue-600 shadow-inner"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-slate-100 rounded-full w-3/4"></div>
                        <div className="h-3 bg-slate-50 rounded-full w-1/2"></div>
                        <div className="pt-2 flex justify-between">
                          <div className="h-5 bg-emerald-50 rounded text-emerald-500 text-[10px] font-bold px-2 py-0.5 w-16">READY</div>
                          <div className="h-5 bg-slate-100 rounded-full w-12"></div>
                        </div>
                      </div>
                   </div>
                </div>
                <div className="absolute -bottom-6 -right-6 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3 animate-bounce" style={{animationDuration: '3s'}}>
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">Transaksi Berhasil</div>
                    <div className="text-xs text-slate-500">Canva Pro 1 Tahun</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Promo Section */}
      <section id="promo" className="py-6 px-4">
        <div className="max-w-7xl mx-auto bg-gradient-to-r from-brand-magenta via-brand-orange to-brand-yellow rounded-[2rem] p-1 shadow-2xl shadow-brand-magenta/20 hover:shadow-brand-orange/30 transition-shadow">
          <div className="bg-slate-900 rounded-[30px] w-full p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-white">
              <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
                <TrendingUp className="w-7 h-7 text-brand-yellow" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-xl md:text-2xl mb-1">{settings.promotitle}</h3>
                <p className="text-slate-300 text-sm max-w-xl">{settings.promodesc}</p>
              </div>
            </div>
            <a href={getWhatsAppLink(settings.whatsappnumber, settings.promomessage)} target="_blank" rel="noreferrer" className="px-8 py-3.5 rounded-xl bg-white text-slate-900 font-bold hover:bg-slate-100 hover:scale-105 transition-all text-center w-full md:w-auto shrink-0 shadow-lg shadow-white/10">
              {settings.promocta}
            </a>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section id="produk" className="py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-slate-900 mb-4">Pilihan Produk Premium</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">Lisensi legal, bergaransi, dan proses aktivasi instan.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {visibleProducts.map((product) => {
              const discountPercent = calculateDiscount(product.originalPrice, product.price);
              
              return (
              <div key={product.id} className="bg-white rounded-[2rem] p-3 border border-slate-100 premium-shadow premium-shadow-hover transition-all duration-300 flex flex-col h-full group">
                <div className={`h-52 rounded-3xl w-full bg-gradient-to-br ${product.imageGradient || 'from-slate-700 to-slate-900'} p-6 flex flex-col justify-end relative overflow-hidden`}>
                   
                   {discountPercent > 0 && (
                     <div className="absolute top-4 right-4 bg-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg shadow-rose-500/40 z-20 flex items-center gap-1 animate-pulse">
                        <TrendingUp className="w-3 h-3"/> Hemat {discountPercent}%
                     </div>
                   )}
                   
                   <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl transform translate-x-1/3 -translate-y-1/3"></div>
                   
                   <h3 className="font-heading font-bold text-white text-2xl relative z-10 leading-tight drop-shadow-md">
                     {product.name}
                   </h3>
                </div>

                <div className="p-5 flex flex-col flex-grow">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-cyan">{product.category}</span>
                  </div>
                  
                  <p className="text-slate-500 text-sm mb-4 line-clamp-2 leading-relaxed">{product.description}</p>
                  
                  <div className="mt-auto pt-4 border-t border-slate-50">
                    <div className="flex justify-between items-end mb-5">
                      <div>
                        {discountPercent > 0 && (
                          <div className="text-sm text-slate-400 line-through mb-0.5">{formatIDR(product.originalPrice)}</div>
                        )}
                        <div className="text-2xl font-heading font-bold text-slate-900">{formatIDR(product.price)}</div>
                      </div>
                      <Badge status={product.status} />
                    </div>

                    <div className="flex gap-3">
                      <button onClick={() => setSelectedProduct(product)} className="px-5 py-3 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 hover:text-brand-cyan transition-all text-sm">
                        Detail
                      </button>
                      <a 
                        href={product.status === 'out' ? '#' : getWhatsAppLink(settings.whatsappnumber, settings.defaultmessage.replace('{product}', product.name))} 
                        target={product.status === 'out' ? '_self' : '_blank'} rel="noreferrer" 
                        className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${product.status === 'out' ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-slate-900 text-white hover:bg-brand-cyan shadow-lg shadow-slate-900/20'}`} 
                        onClick={(e) => product.status === 'out' && e.preventDefault()}
                      >
                        {product.status === 'out' ? 'Stok Habis' : 'Pesan Sekarang'}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )})}
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section id="testimoni" className="py-20 bg-slate-900 text-white overflow-hidden relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-cyan/10 rounded-full blur-3xl -z-10 pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-heading font-bold mb-4">Kata Mereka</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">Ratusan pelanggan telah membuktikan kecepatan dan keamanan layanan kami.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((testi, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 backdrop-blur-md p-8 rounded-[2rem] hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-1 text-brand-yellow mb-4">
                  {[...Array(testi.rating)].map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
                </div>
                <p className="text-slate-300 italic mb-6 leading-relaxed">"{testi.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-cyan/20 flex items-center justify-center font-bold text-brand-cyan border border-brand-cyan/30">
                    {testi.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold text-white">{testi.name}</div>
                    <div className="text-xs text-slate-400">{testi.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How To Buy */}
      <section id="cara-beli" className="py-20 lg:py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-heading font-bold text-slate-900 mb-4">Proses Pemesanan</h2>
            <p className="text-lg text-slate-600">Hanya 3 langkah mudah untuk mengaktifkan layanan premium Anda.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
             <div className="text-center group">
                <div className="w-16 h-16 mx-auto bg-cyan-50 text-brand-cyan rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <ShoppingCart className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg mb-2 text-slate-900">1. Pilih Produk</h3>
                <p className="text-slate-500 text-sm">Pilih produk dan paket yang sesuai kebutuhan Anda.</p>
             </div>
             <div className="text-center group">
                <div className="w-16 h-16 mx-auto bg-orange-50 text-brand-orange rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <MessageCircle className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg mb-2 text-slate-900">2. Hubungi Admin</h3>
                <p className="text-slate-500 text-sm">Klik tombol WA, admin akan memandu proses pembayaran.</p>
             </div>
             <div className="text-center group">
                <div className="w-16 h-16 mx-auto bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Zap className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg mb-2 text-slate-900">3. Aktivasi Instan</h3>
                <p className="text-slate-500 text-sm">Kirim bukti transfer, pesanan langsung diaktifkan (5-15 mnt).</p>
             </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 bg-slate-50 border-t border-slate-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-heading font-bold text-slate-900 mb-4">Pertanyaan Umum</h2>
          </div>
          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <details key={i} className="group bg-white rounded-2xl border border-slate-200 overflow-hidden [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex items-center justify-between cursor-pointer p-6 font-semibold text-slate-900 group-open:bg-slate-50 group-open:text-brand-cyan transition-colors">
                  {faq.q}
                  <span className="transition group-open:rotate-180">
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  </span>
                </summary>
                <div className="p-6 pt-0 text-slate-600 bg-slate-50 border-t border-slate-100 leading-relaxed">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 md:gap-8 border-b border-slate-800 pb-12 mb-8">
            <div className="md:col-span-2">
              <div className="bg-white/10 p-3 rounded-2xl inline-block mb-6"><Logo lightText={true} /></div>
              <p className="text-slate-400 mb-6 max-w-sm">Marketplace produk digital terpercaya. Menyediakan lisensi dan akses aplikasi premium untuk menunjang produktivitas Anda.</p>
            </div>
            <div>
              <h4 className="text-white font-heading font-bold mb-6">Navigasi Utama</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#produk" className="hover:text-brand-cyan transition-colors">Daftar Produk</a></li>
                <li><a href="#testimoni" className="hover:text-brand-cyan transition-colors">Testimoni Pelanggan</a></li>
                <li><a href="#cara-beli" className="hover:text-brand-cyan transition-colors">Cara Pembelian</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-heading font-bold mb-6">Bantuan & Admin</h4>
              <ul className="space-y-3 text-sm">
                <li><button onClick={() => setCurrentView('admin')} className="text-brand-orange hover:text-white transition-colors flex items-center gap-2"><Settings className="w-4 h-4"/> Login Admin Panel</button></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
            <p>&copy; {new Date().getFullYear()} Toko.SolusiLokal.ID. All rights reserved.</p>
            <p>Sistem by <a href="https://www.solusilokal.id" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white underline decoration-slate-600 hover:decoration-white underline-offset-4 ml-1">SolusiLokal.id</a></p>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm transition-opacity" onClick={() => setSelectedProduct(null)}></div>
          
          <div className="relative bg-white w-full max-w-2xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95">
            <div className={`h-40 sm:h-52 bg-gradient-to-br ${selectedProduct.imageGradient || 'from-slate-700 to-slate-900'} p-6 flex flex-col justify-end relative`}>
              <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 w-10 h-10 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-3xl font-heading font-bold text-white relative z-10">{selectedProduct.name}</h2>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto flex-1 bg-slate-50">
              <div className="bg-white rounded-2xl p-5 border border-slate-100 mb-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
                <div>
                  {selectedProduct.originalPrice > selectedProduct.price && (
                    <div className="text-sm text-rose-500 font-bold mb-1 flex items-center gap-1">
                      <span className="line-through text-slate-400 font-normal">{formatIDR(selectedProduct.originalPrice)}</span>
                      (Hemat {calculateDiscount(selectedProduct.originalPrice, selectedProduct.price)}%)
                    </div>
                  )}
                  <div className="text-3xl font-heading font-bold text-slate-900">{formatIDR(selectedProduct.price)}</div>
                </div>
                <Badge status={selectedProduct.status} />
              </div>

              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-wider flex items-center gap-2"><Award className="w-4 h-4 text-brand-cyan" /> Keunggulan Utama</h3>
                  <ul className="space-y-3">
                    {(selectedProduct.features || []).map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-slate-700 text-sm">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" /><span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {selectedProduct.requirements && (
                  <div className="bg-orange-50 border border-orange-100 p-5 rounded-2xl">
                    <h3 className="text-sm font-bold text-orange-800 mb-2 flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Syarat & Catatan</h3>
                    <p className="text-orange-700 text-sm">{selectedProduct.requirements}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 bg-white border-t border-slate-100">
              <div className="flex justify-center items-center gap-4 text-xs font-bold text-slate-500 mb-4 pb-4 border-b border-slate-50">
                <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-emerald-500"/> Transaksi Aman</span>
                <span className="flex items-center gap-1"><Zap className="w-4 h-4 text-brand-orange"/> Proses Instan</span>
              </div>
              
              <a 
                href={selectedProduct.status === 'out' ? '#' : getWhatsAppLink(settings.whatsappnumber, settings.defaultmessage.replace('{product}', selectedProduct.name))}
                target={selectedProduct.status === 'out' ? '_self' : '_blank'} rel="noreferrer"
                className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
                  selectedProduct.status === 'out' ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-brand-cyan text-white hover:bg-cyan-600 shadow-xl shadow-cyan-500/30 hover:scale-[1.02]'
                }`}
                onClick={(e) => selectedProduct.status === 'out' && e.preventDefault()}
              >
                {selectedProduct.status === 'out' ? 'Maaf, Stok Habis' : (
                  <><MessageCircle className="w-6 h-6" /> Proses Pembelian via WA</>
                )}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}