import React from 'react'
import { withBase } from '@/lib/site'

/**
 * The project's logo (the emblem from the Telegram channel, saved in public/images/logo.png).
 * To change it, replace that file (and the icon files next to it) with the new picture.
 */
export function LogoMark({ className = 'h-12 w-12' }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={withBase('/images/logo.png')} alt="Al-Forob avlodidan" width={320} height={320} className={`rounded-xl bg-[#FFFBFA] object-contain ${className}`} />
  )
}

export function Wordmark({ light = false, compact = false }) {
  return (
    <span className="flex items-center gap-2 sm:gap-3">
      <LogoMark className={compact ? 'h-11 w-11' : 'h-11 w-11 sm:h-14 sm:w-14'} />
      <span className={`${compact ? 'flex' : 'hidden min-[370px]:flex'} flex-col leading-none`}>
        <span className={`font-display text-[1.02rem] font-bold sm:text-[1.15rem] tracking-[0.04em] ${light ? 'text-paper' : 'text-brand-900'}`}>AL-FOROB</span>
        <span className={`mt-1 text-[0.66rem] font-semibold tracking-[0.3em] ${light ? 'text-gold-300' : 'text-gold-600'}`}>AVLODIDAN</span>
      </span>
    </span>
  )
}
