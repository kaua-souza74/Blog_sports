import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Trash2, Edit, MessageCircle, Send, Loader } from 'lucide-react';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [newComment, setNewComment] = useState({ author: '', message: '' });
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    fetchPost();
    fetchComments();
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
      setPost(data);
      setError('');
    } catch (err) {
      console.error('Erro ao buscar post:', err);
      setError('Post não encontrado');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('comments')
        .select('*')
        .eq('post_id', id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setComments(data || []);
    } catch (err) {
      console.error('Erro ao buscar comentários:', err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();

    if (!newComment.author.trim() || !newComment.message.trim()) {
      setCommentError('Preencha nome e mensagem');
      return;
    }

    try {
      setCommentLoading(true);
      setCommentError('');

      const { error: insertError } = await supabase
        .from('comments')
        .insert([{
          post_id: id,
          author: newComment.author,
          message: newComment.message
        }]);

      if (insertError) throw insertError;

      setNewComment({ author: '', message: '' });
      fetchComments();
    } catch (err) {
      console.error('Erro ao adicionar comentário:', err);
      setCommentError('Erro ao adicionar comentário');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (confirm('Deseja realmente excluir este comentário?')) {
      try {
        const { error: deleteError } = await supabase
          .from('comments')
          .delete()
          .eq('id', commentId);

        if (deleteError) throw deleteError;
        fetchComments();
      } catch (err) {
        console.error('Erro ao deletar comentário:', err);
        alert('Erro ao deletar comentário');
      }
    }
  };

  const handleDeletePost = async () => {
    if (confirm('Deseja realmente excluir este post? Esta ação não pode ser desfeita.')) {
      try {
        // Deletar comentários primeiro (por causa da foreign key)
        await supabase.from('comments').delete().eq('post_id', id);
        
        // Depois deletar o post
        const { error: deleteError } = await supabase
          .from('posts')
          .delete()
          .eq('id', id);

        if (deleteError) throw deleteError;
        navigate('/');
      } catch (err) {
        console.error('Erro ao deletar post:', err);
        alert('Erro ao deletar post');
      }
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

  if (error || !post) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0a0f1f]">
        <header className="glass border-b border-slate-700/30">
          <div className="max-w-4xl mx-auto px-4 py-6">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-4"
            >
              <ArrowLeft size={20} />
              Voltar
            </button>
          </div>
        </header>
        <div className="flex items-center justify-center min-h-[calc(100vh-100px)]">
          <div className="text-center">
            <p className="text-red-400 text-lg">{error || 'Post não encontrado'}</p>
          </div>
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
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-4 transition"
          >
            <ArrowLeft size={20} />
            Voltar
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Post */}
        <article className="card mb-12">
          {/* Image */}
          {post.image_url && (
            <img
              src={post.image_url}
              alt={post.title}
              className="w-full h-96 object-cover rounded-lg mb-8"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/800x400?text=Imagem';
              }}
            />
          )}

          {/* Category Badge */}
          <div className="inline-block">
            <span className="bg-cyan-500/20 text-cyan-400 px-4 py-1 rounded-full text-sm font-semibold border border-cyan-500/50">
              {post.category}
            </span>
          </div>

          {/* Title */}
          <h1 className="gradient-text text-4xl font-bold my-6">{post.title}</h1>

          {/* Meta */}
          <div className="flex justify-between items-center text-slate-400 pb-6 border-b border-slate-700/30 mb-6">
            <div>
              <p className="font-semibold text-slate-300">{post.author}</p>
              <p className="text-sm">{new Date(post.created_at).toLocaleDateString('pt-BR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/edit/${id}`)}
                className="btn-secondary flex items-center gap-2 text-sm"
              >
                <Edit size={16} />
                Editar
              </button>
              <button
                onClick={handleDeletePost}
                className="px-4 py-2 bg-red-500/20 border border-red-500/50 text-red-400 rounded-lg hover:bg-red-500/30 transition flex items-center gap-2 text-sm"
              >
                <Trash2 size={16} />
                Excluir
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="prose prose-invert max-w-none mb-8">
            <p className="text-slate-300 leading-relaxed whitespace-pre-wrap text-lg">
              {post.content}
            </p>
          </div>
        </article>

        {/* Comments Section */}
        <section className="card">
          <div className="flex items-center gap-2 mb-8">
            <MessageCircle size={24} className="text-cyan-500" />
            <h2 className="text-2xl font-bold text-white">Comentários ({comments.length})</h2>
          </div>

          {/* Add Comment */}
          <form onSubmit={handleAddComment} className="mb-8 pb-8 border-b border-slate-700/30">
            {commentError && (
              <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg mb-4">
                {commentError}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  Seu nome
                </label>
                <input
                  type="text"
                  value={newComment.author}
                  onChange={(e) => setNewComment(prev => ({ ...prev, author: e.target.value }))}
                  placeholder="Digite seu nome..."
                  className="w-full bg-slate-900/50 border border-slate-700/50 text-white rounded-lg px-4 py-2 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  Seu comentário
                </label>
                <textarea
                  value={newComment.message}
                  onChange={(e) => setNewComment(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="O que você acha sobre essa notícia?"
                  rows="3"
                  className="w-full bg-slate-900/50 border border-slate-700/50 text-white rounded-lg px-4 py-2 placeholder-slate-600 focus:outline-none focus:border-cyan-500 resize-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={commentLoading}
                className="btn-primary flex items-center gap-2 disabled:opacity-50 w-full justify-center"
              >
                {commentLoading ? (
                  <>
                    <Loader size={18} className="animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    Enviar Comentário
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Comments List */}
          {comments.length > 0 ? (
            <div className="space-y-6">
              {comments.map(comment => (
                <div key={comment.id} className="bg-slate-900/30 border border-slate-700/30 rounded-lg p-6">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold text-white">{comment.author}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(comment.created_at).toLocaleDateString('pt-BR', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="text-red-400 hover:text-red-300 transition"
                      title="Excluir comentário"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <p className="text-slate-300">{comment.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-400">Nenhum comentário ainda. Seja o primeiro a comentar!</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
