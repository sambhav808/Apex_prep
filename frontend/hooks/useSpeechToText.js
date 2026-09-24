'use client'
import { useEffect, useRef, useState } from 'react'

export default function useSpeechToText() {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const recRef = useRef(null)

  useEffect(()=>{
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    const rec = new SR()
    rec.interimResults = true
    rec.continuous = true
    rec.lang = 'en-US'
    rec.onresult = (e) => {
      let text = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        text += e.results[i][0].transcript
      }
      setTranscript(text)
    }
    rec.onend = () => setListening(false)
    recRef.current = rec
  }, [])

  const start = () => { if (recRef.current) { setTranscript(''); setListening(true); recRef.current.start() } }
  const stop = () => { if (recRef.current) recRef.current.stop() }
  const reset = () => setTranscript('')

  return { listening, transcript, start, stop, reset }
}
