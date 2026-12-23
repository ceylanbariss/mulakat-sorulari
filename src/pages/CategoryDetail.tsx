import { useNavigate, useParams, Link } from 'react-router-dom'
import { CreditCard, ListChecks, PenLine } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { PageWrapper } from '../components/layout/PageWrapper'
import { useCategories } from '../hooks/useCategories'
import { useQuestions } from '../hooks/useQuestions'
import { dosyaRengi } from '../data/dosyaRenkleri'
import { getAll, subcategoriesCol, where } from '../lib/firestore'

const MODES = [
  { id: 'flashcard', label: 'Flash Card', description: 'Soruyu gör, cevabını düşün, kartı çevir.', icon: CreditCard },
  { id: 'quiz', label: 'Quiz', description: 'Dört şıktan doğru olanı bul.', icon: ListChecks },
  { id: 'written', label: 'Yazılı Cevap', description: 'Kendi cümlenle yaz, örnek cevapla karşılaştır.', icon: PenLine },
]

const ZORLUK: Record<string, string> = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' }

export function CategoryDetail() {
  const { kategori } = useParams<{ kategori: string }>()
  const navigate = useNavigate()

  const [subcats, setSubcats] = useState<Array<{ _id: string; name: string; slug: string; parentId?: string }>>([])
  // selectedPath: her seviyede seçilen node (en derin seçim filtreyi belirler)
  const [selectedPath, setSelectedPath] = useState<Array<{ _id: string; slug: string; name: string }>>([])

  useEffect(() => {
    if (!kategori) return
    setSelectedPath([])
    getAll<{ name: string; slug: string; orderIndex?: number; parentId?: string }>(subcategoriesCol(), where('categoryId', '==', kategori))
      .then(docs => {
        const sorted = [...docs].sort((a, b) => ((a as any).orderIndex ?? 0) - ((b as any).orderIndex ?? 0))
        setSubcats(sorted as any)
      })
      .catch(() => { /* izin hatası — alt kategorisiz devam et */ })
  }, [kategori])

  // Top-level alanlar
  const topLevel = subcats.filter(s => !s.parentId || s.parentId === '')
  const isHierarchical = topLevel.length > 0

  // Verilen parentId'nin doğrudan çocukları
  const getChildren = (parentId: string) => subcats.filter(s => s.parentId === parentId)

  // Bir node'un tüm torun slug'ları (recursive)
  function getAllDescendantSlugs(nodeId: string): string[] {
    const children = subcats.filter(s => s.parentId === nodeId)
    if (!children.length) return []
    return children.flatMap(c => [c.slug, ...getAllDescendantSlugs(c._id)])
  }

  // Seçili en derin node + tüm torunları → question filter slugs
  function getFilterSlugs(): string[] | undefined {
    if (!selectedPath.length) return undefined
    const deepest = selectedPath[selectedPath.length - 1]
    const descendants = getAllDescendantSlugs(deepest._id)
    return descendants.length > 0 ? descendants : [deepest.slug]
  }

  // Seviye seçim handler
  function handleSelect(level: number, node: { _id: string; slug: string; name: string } | null) {
    if (!node) setSelectedPath(prev => prev.slice(0, level))
    else setSelectedPath(prev => [...prev.slice(0, level), node])
  }

  function toggleSub(slug: string) {
    // flat kategoriler için (isHierarchical === false)
    setSelectedPath(prev => {
      const exists = prev.find(p => p.slug === slug)
      if (exists) return []
      const node = subcats.find(s => s.slug === slug)
      return node ? [{ _id: node._id, slug: node.slug, name: node.name }] : prev
    })
  }

  const { categories, loading: catsLoading } = useCategories()
  const filterSlugs = getFilterSlugs()
  const { questions, allCategoryQuestions, loading: qsLoading } = useQuestions(kategori, filterSlugs)

  // Alt dal (ve çocukları) altındaki toplam soru sayısını hesapla
  function getSubCount(nodeId: string, nodeSlug: string) {
    if (!allCategoryQuestions) return 0
    const descendants = getAllDescendantSlugs(nodeId)
    const validSlugs = new Set([nodeSlug, ...descendants])
    return allCategoryQuestions.filter(q => q.subcategory && validSlugs.has(q.subcategory)).length
  }

  if (catsLoading || qsLoading) return <div className="kap sayfa" aria-busy="true"><div className="skeleton" style={{ height: 260 }} /></div>

  const category = categories.find((c) => c.id === kategori)

  if (!category) {
    return (
      <PageWrapper className="sayfa">
        <p className="text-slate-500 dark:text-slate-400">Kategori bulunamadı.</p>
      </PageWrapper>
    )
  }

  const canonicalUrl = `https://mulakatsorulari.com.tr/sorular/${kategori}`
  const metaTitle = `${category.label} Mülakat Soruları | Mulakatsorulari.com.tr`
  const metaDesc = category.description
    ? `${category.description} Flash Card, Quiz ve Yazılı Cevap modlarıyla çalış.`
    : `${category.label} kategorisinde mülakat sorularını Flash Card, Quiz ve Yazılı Cevap modlarıyla çalış.`

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.slice(0, 10).map(q => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: q.answer,
      },
    })),
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 120 }}>
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDesc} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDesc} />
        <meta property="og:url" content={canonicalUrl} />
        <link rel="canonical" href={canonicalUrl} />
        {questions.length > 0 && (
          <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        )}
      </Helmet>
      <header className="kategori-ust" style={{ background: dosyaRengi(category.id) }}>
        <div className="kap">
          <nav aria-label="Konum"><Link to="/sorular">Tüm dosyalar</Link></nav>
          <h1 className="baslik">{category.label} mülakat soruları</h1>
          {category.description && <p>{category.description}</p>}
        </div>
      </header>

      <div className="kap">
        {subcats.length > 0 && (
          <section className="kategori-bolum">
            <h2>Konu seç</h2>
            {isHierarchical ? (
              [0, 1, 2].map(level => {
                const parentId = level === 0 ? '' : selectedPath[level - 1]?._id
                if (level > 0 && !selectedPath[level - 1]) return null
                const items = getChildren(parentId ?? '').sort((a, b) => getSubCount(b._id, b.slug) - getSubCount(a._id, a.slug))
                if (!items.length) return null
                const currentSelection = selectedPath[level]
                return (
                  <div key={level} className="secenekler" role="group" aria-label={['Alan', 'Alt alan', 'Rol'][level]}>
                    <button className="secenek" aria-pressed={!currentSelection} onClick={() => handleSelect(level, null)}>Tümü</button>
                    {items.map(item => {
                      const active = currentSelection?._id === item._id
                      return (
                        <button key={item._id} className="secenek" aria-pressed={active}
                          onClick={() => handleSelect(level, active ? null : { _id: item._id, slug: item.slug, name: item.name })}>
                          {item.name}
                        </button>
                      )
                    })}
                  </div>
                )
              })
            ) : (
              <div className="secenekler" role="group" aria-label="Alt dal">
                <button className="secenek" aria-pressed={selectedPath.length === 0} onClick={() => setSelectedPath([])}>Tümü</button>
                {[...subcats].sort((a, b) => getSubCount(b._id, b.slug) - getSubCount(a._id, a.slug)).map(sub => (
                  <button key={sub.slug} className="secenek" aria-pressed={selectedPath.some(p => p.slug === sub.slug)} onClick={() => toggleSub(sub.slug)}>{sub.name}</button>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="kategori-bolum">
          <h2>{questions.length.toLocaleString('tr-TR')} soruya nasıl çalışacaksın?</h2>
          <div className="modlar">
            {MODES.map(({ id, label, description, icon: Icon }) => (
              <button key={id} className="mod" onClick={() => navigate(`/antrenman/${id}?kategori=${kategori}${filterSlugs ? `&altdal=${filterSlugs.join(',')}` : ''}`)}>
                <Icon size={34} strokeWidth={1.6} aria-hidden="true" />
                <b>{label}</b>
                <span>{description}</span>
              </button>
            ))}
          </div>
        </section>

        {questions.length > 0 && (
          <section className="kategori-bolum">
            <h2>Dosyadan birkaç soru</h2>
            {questions.slice(0, 5).map(q => (
              <div key={q.id} className="soru-satiri">
                <p>{q.question}</p>
                <span>{ZORLUK[q.difficulty] ?? q.difficulty}</span>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  )
}
