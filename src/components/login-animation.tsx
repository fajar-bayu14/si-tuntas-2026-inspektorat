"use client"

import { useSyncExternalStore } from "react"
import { Lottie } from "lottie-react"

import checklist from "@/assets/lottie/checklist.json"

const subscribe = (onChange: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
  mq.addEventListener("change", onChange)
  return () => mq.removeEventListener("change", onChange)
}

const getSnapshot = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

const getServerSnapshot = () => false

export function LoginAnimation({ className }: { className?: string }) {
  const reduceMotion = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )

  return (
    <Lottie
      src={checklist}
      autoplay={!reduceMotion}
      loop
      aria-hidden="true"
      className={className}
    />
  )
}
