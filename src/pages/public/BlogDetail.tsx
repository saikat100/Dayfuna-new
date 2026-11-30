import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Calendar, User } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { getBlogBySlug } from '@/api/blog.api'
import { PaintedFrame } from '@/components/frame/PaintedFrame'

function BlogDetailSkeleton() {
  return (
    <div className="animate-pulse motion-reduce:animate-none space-y-6" aria-busy="true" aria-label="Loading post">
      <div className="w-full aspect-video bg-teal-100/70 rounded-2xl" />
      <div className="max-w-[70ch] mx-auto space-y-4">
        <div className="h-8 bg-teal-100/70 rounded w-3/4" />
        <div className="h-4 bg-teal-100/70 rounded w-1/2" />
        <div className="h-4 bg-teal-100/70 rounded w-full" />
        <div className="h-4 bg-teal-100/70 rounded w-5/6" />
      </div>
    </div>
  )
}

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>()

  const { data, loading, error } = useApi<any>(() => getBlogBySlug(slug!), { immediate: true, deps: [slug] })

  const blog = data?.data ?? data

  return (
    <div className="bg-paper min-h-screen">
      <div className="bg-teal-900 pt-24 lg:pt-28 pb-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 min-h-11 text-sm font-bold text-teal-100 hover:text-marigold-300"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to blog
          </Link>
        </div>
      </div>
      <div className="bunting" style={{ backgroundColor: 'var(--color-teal-900)' }} aria-hidden="true" />

      {loading && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <BlogDetailSkeleton />
        </div>
      )}

      {error && (
        <div className="max-w-3xl mx-auto px-4 py-20 text-center" role="alert">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {!loading && !error && blog && (
        <>
          {blog.thumbnail && (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
              <PaintedFrame compact paint="marigold">
                <img src={blog.thumbnail} alt={blog.title} className="w-full aspect-video object-cover" />
              </PaintedFrame>
            </div>
          )}

          <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="max-w-[70ch] mx-auto space-y-6">
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-teal-900 leading-tight">
                {blog.title}
              </h1>

              <div className="flex flex-wrap items-center gap-5 text-sm text-slate-700">
                <div className="flex items-center gap-2">
                  {blog.author?.avatar ? (
                    <img src={blog.author.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-teal-100 flex items-center justify-center">
                      <User className="w-4 h-4 text-teal-700" aria-hidden="true" />
                    </span>
                  )}
                  <span className="font-semibold text-slate-900">{blog.author?.name ?? 'Dayfuna Team'}</span>
                </div>
                {blog.publishedAt || blog.createdAt ? (
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {new Date(blog.publishedAt ?? blog.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                ) : null}
              </div>

              <hr className="border-teal-900/15" />

              <div className="text-slate-800 leading-[1.75] text-lg whitespace-pre-wrap">{blog.content}</div>
            </div>
          </article>
        </>
      )}

      {!loading && !error && !blog && (
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h1 className="font-display text-3xl font-extrabold text-teal-900 mb-2">Post not found</h1>
          <Link to="/blog" className="inline-flex items-center min-h-11 font-bold text-teal-800 underline underline-offset-4">
            Back to blog
          </Link>
        </div>
      )}
    </div>
  )
}
