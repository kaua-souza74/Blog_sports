import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Heart, MessageCircle, Share2, Plus, Search, Loader } from 'lucide-react';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todas');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentCounts, setCommentCounts] = useState({});

  const categories = ['Todas', 'Futebol', 'Basquete', 'Vôlei', 'Tênis', 'Fórmula 1', 'MMA'];

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    fetchCommentCounts();
  }, [posts]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setPosts(data || []);
      setError('');
    } catch (err) {
      console.error('Erro ao buscar posts:', err);
      setError('Erro ao carregar os posts');
    } finally {
      setLoading(false);
    }
  };

  const fetchCommentCounts = async () => {
    try {
      const postIds = posts.map(p => p.id);
      if (postIds.length === 0) return;

      const { data, error: fetchError } = await supabase
        .from('comments')
        .select('post_id')
        .in('post_id', postIds);

      if (fetchError) throw fetchError;

      const counts = {};
      data?.forEach(comment => {
        counts[comment.post_id] = (counts[comment.post_id] || 0) + 1;
      });
      setCommentCounts(counts);
    } catch (err) {
      console.error('Erro ao contar comentários:', err);
    }
  };

  const filteredPosts = posts.filter(post => {
    const matchCategory = category === 'Todas' || post.category === category;
    const matchSearch = 
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.author.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0a0f1f]">
      {/* Header */}
      <header className="glass border-b border-slate-700/30 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="gradient-text text-4xl font-bold">🏆 Sports Blog</h1>
              <p className="text-slate-400 text-sm mt-1">As melhores notícias do mundo esportivo</p>
            </div>
            <Link to="/create" className="btn-primary flex items-center gap-2">
              <Plus size={20} />
              Novo Post
            </Link>
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={20} className="absolute left-3 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por título ou autor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-900/50 border border-slate-700/50 text-white rounded-lg placeholder-slate-600 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Categories */}
        <div className="flex gap-3 mb-10 overflow-x-auto pb-3 scrollbar-hide">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition ${
                category === cat
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/50'
                  : 'bg-slate-800/50 border border-slate-700/50 text-slate-300 hover:border-cyan-500 hover:text-cyan-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block">
              <Loader className="w-12 h-12 text-cyan-500 animate-spin" />
              <p className="text-slate-400 mt-4">Carregando posts...</p>
            </div>
          </div>
        )}

        {/* Posts Grid */}
        {!loading && filteredPosts.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map(post => (
              <Link key={post.id} to={`/post/${post.id}`}>
                <div className="card cursor-pointer group h-full flex flex-col overflow-hidden">
                  {/* Image */}
                  {post.image_url && (
                    <div className="relative overflow-hidden rounded-lg mb-4">
                      <img
                        src={post.image_url}
                        alt={post.title}
                        className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/400x250?text=Imagem';
                        }}
                      />
                      <div className="absolute top-3 right-3">
                        <span className="bg-cyan-500/90 text-white px-3 py-1 rounded-full text-xs font-semibold">
                          {post.category}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-1 flex flex-col">
                    <h2 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition line-clamp-2">
                      {post.title}
                    </h2>

                    <p className="text-slate-400 text-sm mb-4 line-clamp-2 flex-1">
                      {post.content?.substring(0, 100) || 'Sem descrição'}...
                    </p>

                    {/* Meta */}
                    <div className="text-slate-400 text-sm mb-4 mt-auto">
                      <p className="font-semibold text-slate-300">{post.author}</p>
                      <p>{new Date(post.created_at).toLocaleDateString('pt-BR')}</p>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-4 text-slate-400 pt-4 border-t border-slate-700/30">
                      <button className="flex items-center gap-2 hover:text-red-400 transition text-xs">
                        <Heart size={16} />
                        <span>0</span>
                      </button>
                      <button className="flex items-center gap-2 hover:text-blue-400 transition text-xs">
                        <MessageCircle size={16} />
                        <span>{commentCounts[post.id] || 0}</span>
                      </button>
                      <button className="flex items-center gap-2 hover:text-green-400 transition">
                        <Share2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : !loading && (
          <div className="text-center py-12">
            <p className="text-slate-400 text-lg mb-4">
              {search || category !== 'Todas' ? 'Nenhum post encontrado' : 'Nenhum post disponível'}
            </p>
            <Link to="/create" className="btn-primary inline-block mt-6">
              Criar o primeiro post
            </Link>
          </div>
        )}

        {/* Stats Footer */}
        {!loading && filteredPosts.length > 0 && (
          <div className="mt-12 text-center text-slate-400">
            <p>Mostrando {filteredPosts.length} de {posts.length} posts</p>
          </div>
        )}
      </main>
    </div>
  );
}
