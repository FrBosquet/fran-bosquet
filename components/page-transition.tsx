import { ReactNode, ViewTransition } from 'react'

type Props = {
  children: ReactNode
}

// Must be rendered by each page, not by a layout: layouts persist across
// navigations, so enter and exit would never fire there.
export const PageTransition = ({ children }: Props) => {
  return (
    <ViewTransition default="none" enter="page" exit="page">
      {children}
    </ViewTransition>
  )
}
