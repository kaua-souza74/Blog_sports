export default function Sidebar() {
  return (
    <aside className="card">
      <h3 className="text-lg font-bold text-white mb-4">Categorias</h3>
      <div className="space-y-2">
        {['Futebol', 'Basquete', 'Tênis', 'Fórmula 1', 'MMA'].map(cat => (
          <button
            key={cat}
            className="w-full text-left px-3 py-2 rounded-lg bg-slate-800/50 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-400 transition"
          >
            {cat}
          </button>
        ))}
      </div>
    </aside>
  );
}
