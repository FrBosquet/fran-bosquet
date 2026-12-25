import { ReactNode, ViewTransition } from 'react'

type Props = {
  slug: string
  children: ReactNode
}

// Morphs the image of a post between the grid and the post page. Only the pair
// that exists on both sides of the navigation is animated.
export const PostImageTransition = ({ slug, children }: Props) => {
  return (
    <ViewTransition default="none" name={`img-${slug}`} share="post-image">
      {children}
    </ViewTransition>
  )
}
