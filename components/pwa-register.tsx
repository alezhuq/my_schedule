"use client"

import { useEffect } from "react"

export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return
    if (!('serviceWorker' in navigator)) return

    const register = async () => {
      try {
        // The service worker file will be emitted by next-pwa when built
        const reg = await navigator.serviceWorker.register('/sw.js')
        console.log('Service worker registered:', reg)

        reg.addEventListener('updatefound', () => {
          const installing = reg.installing
          if (!installing) return
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed') {
              if (navigator.serviceWorker.controller) {
                // New content available, prompt user to refresh
                console.log('New content available; please refresh.')
              } else {
                // Content cached for offline use
                console.log('Content cached for offline use.')
              }
            }
          })
        })
      } catch (err) {
        console.error('Service worker registration failed:', err)
      }
    }

    register()
  }, [])

  return null
}
