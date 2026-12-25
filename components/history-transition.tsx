'use client'

import { usePathname } from 'next/navigation'
import { startTransition, useEffect, useLayoutEffect, useState } from 'react'

// Minimal Navigation API types: TypeScript does not ship them yet
type NavigateEvent = Event & {
  navigationType: 'push' | 'replace' | 'reload' | 'traverse'
  canIntercept: boolean
  hasUAVisualTransition?: boolean
  destination: { url: string; key: string }
  intercept: (options: { scroll: 'manual'; focusReset: 'manual' }) => void
}

type Navigation = EventTarget & {
  currentEntry: { key: string } | null
}

// Scroll position of each history entry when it was left
const scrollPositions = new Map<string, number>()

// Position to restore once the page of the traversal in flight is rendered
let pendingScroll: number | null = null

// React renders popstate navigations synchronously, without view transitions,
// so the browser can restore the scroll right away. This animates the browser
// back and forward buttons:
//
// 1. Intercepting the traversal stops the browser from scrolling the old page
//    before its snapshot is taken. The position is restored here instead, once
//    the new page is in the DOM. `scroll: 'after-transition'` can't be used: the
//    router calls replaceState while rendering, which aborts the traversal.
// 2. React only renders eagerly the first transition of each popstate event. An
//    empty one, fired before the router's, takes that slot.
//
// Without the Navigation API, or for entries left before a reload, the browser
// handles the traversal as usual: scroll restored, no animation.
export const HistoryTransition = () => {
  const pathname = usePathname()
  const [, setTick] = useState(0)

  useLayoutEffect(() => {
    if (pendingScroll === null) return

    window.scrollTo({ top: pendingScroll, behavior: 'instant' })
    pendingScroll = null
  }, [pathname])

  useEffect(() => {
    const { navigation } = window as unknown as { navigation?: Navigation }

    if (!navigation || !('startViewTransition' in document)) return

    const onNavigate = (e: Event) => {
      const event = e as NavigateEvent

      // The router replaces the current entry on every render
      if (event.navigationType === 'replace') return

      pendingScroll = null

      if (navigation.currentEntry) {
        scrollPositions.set(navigation.currentEntry.key, window.scrollY)
      }

      if (event.navigationType !== 'traverse' || !event.canIntercept) return
      // The browser already animates it, like the swipe gesture in iOS
      if (event.hasUAVisualTransition) return
      if (new URL(event.destination.url).pathname === location.pathname) return

      const position = scrollPositions.get(event.destination.key)

      if (position === undefined) return

      pendingScroll = position
      event.intercept({ scroll: 'manual', focusReset: 'manual' })
    }

    const onPopState = () => {
      if (pendingScroll === null) return

      startTransition(() => setTick((tick) => tick + 1))
    }

    navigation.addEventListener('navigate', onNavigate)
    // Capture: it has to run before the listener of the router
    window.addEventListener('popstate', onPopState, true)

    return () => {
      navigation.removeEventListener('navigate', onNavigate)
      window.removeEventListener('popstate', onPopState, true)
    }
  }, [])

  return null
}
