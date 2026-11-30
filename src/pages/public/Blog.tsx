import { Link } from 'react-router-dom'
import { Calendar, User, BookOpen, ArrowRight } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { getBlogs } from '@/api/blog.api'
import { PageBand } from '@/components/common/PageBand'
import { PaintedFrame, type PlatePaint } from '@/components/frame/PaintedFrame'

function SkeletonCard() {
  return <div className="rounded-2xl bg-teal-100/70 h-80 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
}

function EmptyState() {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-marigold-100 ring-2 ring-marigold-300 flex items-center justify-center mb-5">
        <BookOpen className="w-8 h-8 text-teal-700" aria-hidden="true" />
      </div>
      <h2 className="font-display text-2xl font-bold text-teal-900 mb-2">No posts yet</h2>
      <p className="text-sm text-slate-700 max-w-xs">
        Travel notes and stay guides from the Dayfuna team will appear here.
      </p>
    </div>
  )
}

interface BlogPost {
  id: number
  slug: string
  title: string
  excerpt?: string
  thumbnail?: string
  author?: { name: string; avatar?: string }
  publishedAt?: string
  createdAt: string
}

const PAINTS: PlatePaint[] = ['marigold', 'magenta', 'parrot', 'teal']

function BlogCard({ post, paint }: { post: BlogPost; paint: PlatePaint }) {
  const date = post.publishedAt ?? post.createdAt

  return (
    <Link to={`/blog/${post.slug}`} className="block group h-full">
      <PaintedFrame compact paint={paint} className="h-full plate-link" bodyClassName="h-full flex flex-col">
        {post.thumbnail ? (
          <img src={post.thumbnail} alt="" className="w-full aspect-[16/10] object-cover" />
        ) : (
          <div className="w-full aspect-[16/10] bg-teal-700 flex items-center justify-center">
            <BookOpen className="w-10 h-10 text-marigold-300" aria-hidden="true" />
          </div>
        )}
        <div className="p-4 flex flex-col flex-1 gap-3">
          <h2 className="font-display text-lg font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-teal-700">
            {post.title}
          </h2>
          {post.excerpt && <p className="text-sm text-slate-700 line-clamp-3 flex-1">{post.excerpt}</p>}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-700 mt-auto pt-3 border-t border-slate-200">
            <div className="flex items-center gap-1.5 min-w-0">
              {post.author?.avatar ? (
                <img src={post.author.avatar} alt="" className="w-5 h-5 rounded-full object-cover" />
              ) : (
                <User className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="truncate">{post.author?.name ?? 'Dayfuna Team'}</span>
            </div>
            {date && (
              <div className="flex items-center gap-1 flex-shrink-0">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-bold text-teal-800">
            Read post <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </PaintedFrame>
    </Link>
  )
}

export default function Blog() {
  const { data, loading, error } = useApi<any>(() => getBlogs(), { immediate: true })

  const posts: BlogPost[] = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []

  return (
    <div className="bg-paper min-h-screen">
      <PageBand title="Blog" description="Notes on stays, trips and using Dayfuna, from the Dayfuna team." />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <p role="alert" className="text-center text-red-800 py-8">{error}</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7" aria-busy={loading}>
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : posts.length === 0
              ? <EmptyState />
              : posts.map((post, i) => <BlogCard key={post.id} post={post} paint={PAINTS[i % 4]} />)}
        </div>
      </div>
    </div>
  )
}
