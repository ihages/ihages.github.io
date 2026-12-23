'use client'

import {useEffect, useRef, useState} from 'react'

type CmsFrameProps = {
  src: string
  title: string
}

export function CmsFrame({src, title}: CmsFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = useState('100vh')

  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return

    let resizeObserver: ResizeObserver | undefined
    let mutationObserver: MutationObserver | undefined
    let frameWindow: Window | null = null
    let frameDocument: Document | null = null

    const updateHeight = () => {
      if (!frameDocument) return

      const {body, documentElement} = frameDocument
      const contentHeight = Math.max(
        body?.scrollHeight ?? 0,
        body?.offsetHeight ?? 0,
        documentElement.scrollHeight,
        documentElement.offsetHeight
      )

      setHeight(`${contentHeight}px`)
    }

    const disconnect = () => {
      resizeObserver?.disconnect()
      mutationObserver?.disconnect()
      frameWindow?.removeEventListener('resize', updateHeight)
      frameDocument?.removeEventListener('load', updateHeight, true)
    }

    const connect = () => {
      disconnect()

      frameWindow = iframe.contentWindow
      // The rendered route serves CMS HTML on this origin so it can be measured here.
      frameDocument = iframe.contentDocument
      if (!frameWindow || !frameDocument) return

      frameDocument.documentElement.style.overflow = 'hidden'
      if (frameDocument.body) frameDocument.body.style.overflow = 'hidden'

      resizeObserver = new ResizeObserver(updateHeight)
      resizeObserver.observe(frameDocument.documentElement)
      if (frameDocument.body) resizeObserver.observe(frameDocument.body)

      mutationObserver = new MutationObserver(updateHeight)
      mutationObserver.observe(frameDocument.documentElement, {
        childList: true,
        subtree: true,
      })

      frameWindow.addEventListener('resize', updateHeight)
      frameDocument.addEventListener('load', updateHeight, true)
      void frameDocument.fonts?.ready.then(updateHeight)
      updateHeight()
    }

    iframe.addEventListener('load', connect)
    if (iframe.contentDocument?.readyState === 'complete') connect()

    return () => {
      iframe.removeEventListener('load', connect)
      disconnect()
    }
  }, [src])

  return (
    <iframe
      ref={iframeRef}
      className="relative left-1/2 block w-screen -translate-x-1/2 border-0"
      src={src}
      title={title}
      style={{height}}
    />
  )
}
