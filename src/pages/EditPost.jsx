import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Send, Loader } from 'lucide-react';

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'Futebol',
    author: '',
    image_url: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const categories = ['Futebol', 'Basquete', 'Vôlei', 'Tênis', 'Fórmula 1', 'MMA'];

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('posts')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      if (data) {
        setFormData({
          title: data.title || '',
          content: data.content || '',
          category: data.category || 'Futebol',
          author: data.author || '',
          image_url: data.image_url || ''
        });
      }
      setError('');
    } catch (err) {
      console.error('Erro ao carregar post:', err);
      setError('Erro ao carregar o post');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError('Título é obrigatório');
      return false;
    }
    if (!formData.content.trim()) {
      setError('Conteúdo é obrigatório');
      return false;
    }
    if (!formData.author.trim()) {
      setError('Autor é obrigatório');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setSaving(true);
      setError('');

      const { error: updateError } = await supabase
        .from('posts')
        .update(formData)
        .eq('id', id);

      if (updateError) throw updateError;

      setSuccess('Post atualizado com sucesso!');
      setTimeout(() => {
        navigate(`/post/${id}`);
      }, 1500);
    } catch (err) {
      console.error('Erro ao atualizar post:', err);
      setError(err.message || 'Erro ao salvar as alterações');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0a0f1f] flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-cyan-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Carregando post...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0a0f1f]">
      {/* Header */}
      <header className="glass border-b border-slate-700/30">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-4 transition"
          >
            <ArrowLeft size={20} />
            Voltar
          </button>
          <h1 className="gradient-text text-3xl font-bold">✏️ Editar Post</h1>
          <p className="text-slate-400 text-sm mt-2">Atualize as informações do seu post</p>
        </div>
      </header>

      {/* Form */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Alerts */}
        {error && (
          <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg mb-6 animate-slide-in">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-500/20 border border-green-500/50 text-green-200 px-4 py-3 rounded-lg mb-6 animate-slide-in">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Título */}
          <div className="card">
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Título do Post *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full bg-slate-900/50 border border-slate-700/50 text-white rounded-lg px-4 py-3 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
              required
            />
          </div>

          {/* Autor */}
          <div className="card">
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Autor *
            </label>
            <input
              type="text"
              name="author"
              value={formData.author}
              onChange={handleChange}
              className="w-full bg-slate-900/50 border border-slate-700/50 text-white rounded-lg px-4 py-3 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
              required
            />
          </div>

          {/* Categoria */}
          <div className="card">
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Categoria *
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full bg-slate-900/50 border border-slate-700/50 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500"
              required
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Imagem URL */}
          <div className="card">
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              URL da Imagem
            </label>
            <input
              type="url"
              name="image_url"
              value={formData.image_url}
              onChange={handleChange}
              className="w-full bg-slate-900/50 border border-slate-700/50 text-white rounded-lg px-4 py-3 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Conteúdo */}
          <div className="card">
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Conteúdo *
            </label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              rows="10"
              className="w-full bg-slate-900/50 border border-slate-700/50 text-white rounded-lg px-4 py-3 placeholder-slate-600 focus:outline-none focus:border-cyan-500 resize-none"
              required
            />
          </div>

          {/* Botões */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-outline flex-1"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader size={20} className="animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Send size={20} />
                  Salvar Alterações
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-slate-500 text-center">
            * Campos obrigatórios
          </p>
        </form>
      </main>
    </div>
  );
}
