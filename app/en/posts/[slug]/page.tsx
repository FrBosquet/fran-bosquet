import { PageTransition } from 'components/page-transition'
import { PostBacklink } from 'components/post-backlink'
import { PostContent } from 'components/post-content'
import { PostHeader } from 'components/post-header'
import { Lang, engDescription, getPost, getPostSlugs } from 'lib/posts'
import { Metadata } from 'next'

type Props = {
  params: Promise<{
    slug: string
  }>
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const { frontmatter, content } = await getPost(slug, Lang.EN)

  return (
    <PageTransition>
      <PostContent>
        <PostBacklink href="/en" />
        <PostHeader lang={Lang.EN} {...frontmatter} slug={slug} />
        {content}
      </PostContent>
    </PageTransition>
  )
}

export async function generateStaticParams() {
  const filenames = getPostSlugs(Lang.EN)

  return filenames.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug, Lang.EN)

  return {
    title: `${post.frontmatter.title as string} | Fran Bosquet`,
    description: (post.frontmatter.description as string) || engDescription,
    robots: 'index, follow',
    alternates: {
      canonical: `/posts/${slug}`,
      languages: {
        'en-US': `/en/posts/${slug}`,
        ...(post.frontmatter.esSlug && {
          'es-ES': `https://www.franbosquet.com/posts/${post.frontmatter.esSlug}`
        })
      }
    },
    twitter: {
      card: 'summary_large_image',
      title: `${post.frontmatter.title as string} | Fran Bosquet`,
      description: (post.frontmatter.description as string) || engDescription,
      creator: '@frbosquet',
      images: [`/images/${post.frontmatter.image.src}.webp`]
    },
    openGraph: {
      description: (post.frontmatter.description as string) || engDescription,
      type: 'website',
      locale: 'en_US',
      siteName: 'Fran Bosquet',
      images: [
        {
          url: `/images/${post.frontmatter.image.src}.webp`,
          width: 700,
          height: 700,
          alt: 'Fran Bosquet'
        }
      ]
    }
  }
}
