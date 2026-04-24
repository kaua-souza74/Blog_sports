import { Search, Trophy, Home as HomeIcon, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Sidebar({ setSearch, setCategory, activeCategory }) {
  const categories = ['Todas', 'Futebol', 'Basquete', 'Vôlei', 'Tênis', 'Atletismo', 'Fórmula 1'];

  return (
    <aside className="w-80 hidden lg:flex flex-col gap-6 p-6 h-screen sticky top-0">
      {/* Busca */}
      <div className="glass p-4 rounded-2xl">
        <h3 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
          <Search size={14} /> Buscar
        </h3>
        <input 
          type="text" 
          placeholder="Título ou autor..." 
          className="w-full bg-[#0f172a] border border-slate-700 p-3 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Categorias */}
      <div className="glass p-4 rounded-2xl flex-1">
        <h3 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
          <Trophy size={14} /> Categorias
        </h3>
        <nav className="flex flex-col gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-all ${
                activeCategory === cat 
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                : 'hover:bg-slate-700/50 text-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </nav>
      </div>

      <Link to="/create" className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold p-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/10">
        <PlusCircle size={20} /> Criar Postagem
      </Link>
    </aside>
  );
}