import { Head } from 'vite-react-ssg'
import { cardUrl } from '../lib/site'

interface Props {
  title: string
  desc: string
  url: string
  /** Link preview image made by scripts/og-cards.ts. */
  card: string
  /** Structured data from src/lib/seo.ts. */
  data: string
}

/** What search engines and link previews read. */
export function PageHead({ title, desc, url, card, data }: Props) {
  return (
    <Head>
      <meta charSet="UTF-8" />
      <title>{title}</title>
      <link rel="canonical" href={url} />
      <meta name="description" content={desc} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={desc} />
      <meta property="og:type" content="article" />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={cardUrl(card)} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={cardUrl(card)} />
      <script type="application/ld+json">{data}</script>
    </Head>
  )
}
