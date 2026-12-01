import { useLayoutEffect } from 'react'

/**
 * Fait apparaître les éléments `data-reveal` quand ils entrent à l'écran, une seule fois. Ce qui est
 * déjà visible au chargement est marqué avant d'armer l'état caché (`html[data-motion]`) : rien ne
 * clignote, et sans JavaScript tout reste affiché. Relancé à chaque changement de page.
 */
export function useReveal(path: string) {
  useLayoutEffect(() => {
    if (!('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-visible', '')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )

    for (const element of document.querySelectorAll('[data-reveal]:not([data-visible])')) {
      if (element.getBoundingClientRect().top < window.innerHeight) element.setAttribute('data-visible', '')
      else observer.observe(element)
    }
    document.documentElement.setAttribute('data-motion', '')

    // Au clavier, un lien peut recevoir le focus en bas d'écran, sous le seuil d'apparition : sa section
    // se montre aussitôt, sinon le focus serait invisible.
    const revealFocused = (event: FocusEvent) => {
      if (event.target instanceof Element) event.target.closest('[data-reveal]')?.setAttribute('data-visible', '')
    }
    document.addEventListener('focusin', revealFocused)

    return () => {
      observer.disconnect()
      document.removeEventListener('focusin', revealFocused)
    }
  }, [path])
}
