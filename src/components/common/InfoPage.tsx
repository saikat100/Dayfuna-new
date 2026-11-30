import { PageBand } from '@/components/common/PageBand'

interface InfoPageProps {
  title: string
  intro?: string
  children: React.ReactNode
  /** short honest notice shown above the text, e.g. draft legal copy */
  notice?: string
}

/** Read-mode page for About, Contact, FAQ, Careers and legal copy. 70ch measure. */
export function InfoPage({ title, intro, notice, children }: InfoPageProps) {
  return (
    <div className="bg-paper">
      <PageBand title={title} description={intro} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="max-w-[70ch]">
          {notice && (
            <p role="note" className="mb-8 rounded-xl border-2 border-marigold-400 bg-marigold-50 px-4 py-3 text-sm font-medium text-slate-900">
              {notice}
            </p>
          )}
          <div className="info-prose">{children}</div>
        </div>
      </div>
    </div>
  )
}

export default InfoPage
