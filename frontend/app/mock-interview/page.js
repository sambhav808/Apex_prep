'use client'
import React, { useEffect, useState, useRef } from 'react'
import { apiFetch } from '../../lib/api'
import useSpeechToText from '../../hooks/useSpeechToText'

function Score({ label, value = 0 }) {
  const percentage = Math.round(value * 100);
  return (
    <div className="capitalize">
      {label}: <span className="font-semibold">{percentage} / 100</span>
    </div>
  );
}

function VoiceScore({ label, value, unit }) {
  return (
    <div>
      {label}: <span className="font-semibold">{value}</span> {unit}
    </div>
  )
}

export default function MockInterviewPage() {
  const [role, setRole] = useState('software engineer')
  const [questions, setQuestions] = useState([])
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState(null)
  const { transcript, listening, start, stop, reset } = useSpeechToText()
  const [isCameraOn, setIsCameraOn] = useState(false)
  const [isMicOn, setIsMicOn] = useState(false)
  const [mediaStream, setMediaStream] = useState(null)
  const videoRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const [recordedChunks, setRecordedChunks] = useState([])

  useEffect(() => {
    if (isCameraOn && mediaStream && videoRef.current) {
      videoRef.current.srcObject = mediaStream
    } else if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }, [isCameraOn, mediaStream])

  async function getMedia(camera = false, mic = false) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: camera, audio: mic })
      setMediaStream(stream)
      setIsCameraOn(camera)
      setIsMicOn(mic)
    } catch (e) {
      console.error('Failed to get media', e)
    }
  }

  function stopMedia() {
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop())
      setMediaStream(null)
    }
    setIsCameraOn(false)
    setIsMicOn(false)
  }

  function startRecording() {
    if (mediaStream) {
      const recorder = new MediaRecorder(mediaStream)
      mediaRecorderRef.current = recorder
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          setRecordedChunks(prev => [...prev, e.data])
        }
      }
      recorder.start()
      start() // from useSpeechToText
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop()
    }
    stop() // from useSpeechToText
  }
  
  useEffect(() => {
    if (!listening && recordedChunks.length > 0) {
      const blob = new Blob(recordedChunks, { type: 'audio/webm' });
      analyze(blob)
      setRecordedChunks([]);
    }
  }, [listening, recordedChunks]);

  async function generate() {
    const res = await apiFetch(`/interview/questions?role=${encodeURIComponent(role)}`, { method: 'POST' })
    setQuestions(res.questions || [])
    if (res.questions?.length) setQuestion(res.questions[0].text)
  }

  async function analyze(audioBlob = null) {
    let payload;
    let opts = { method: 'POST' };

    if (audioBlob) {
      const formData = new FormData();
      formData.append('role', role);
      formData.append('question', question);
      formData.append('transcript', transcript);
      formData.append('audio', audioBlob, 'interview-answer.webm');
      payload = formData;
    } else {
      payload = JSON.stringify({ role, question, answerText: answer, transcript });
    }
    
    opts.body = payload;

    const res = await apiFetch('/interview/answer', opts);
    setResult(res);
  }

  return (
    <main className="space-y-4">
      <h2 className="text-lg font-semibold">Mock Interview</h2>
      <div className="flex gap-2">
        <input className="p-2 rounded bg-slate-900 flex-1" placeholder="Role" value={role} onChange={e=>setRole(e.target.value)} />
        <button className="bg-blue-600 px-4 py-2 rounded" onClick={generate}>Generate Questions</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-800/40 p-4 rounded space-y-2">
          <video ref={videoRef} autoPlay muted className={`w-full rounded bg-black ${isCameraOn ? '' : 'hidden'}`} />
          <div className="flex gap-2">
            <button className="bg-gray-600 px-3 py-1 rounded text-xs" onClick={() => getMedia(!isCameraOn, isMicOn)}>
              {isCameraOn ? '📷 Cam Off' : '📷 Cam On'}
            </button>
            <button className="bg-gray-600 px-3 py-1 rounded text-xs" onClick={() => getMedia(isCameraOn, !isMicOn)}>
              {isMicOn ? '🎙️ Mic Off' : '🎙️ Mic On'}
            </button>
            <button className="bg-gray-600 px-3 py-1 rounded text-xs" onClick={stopMedia}>Stop Media</button>
          </div>
        </div>

        {questions.length > 0 && (
          <div className="space-y-2 bg-slate-800/40 p-4 rounded">
            <div className="text-sm">Current Question</div>
            <select className="w-full p-2 rounded bg-slate-900" value={question} onChange={e=>setQuestion(e.target.value)}>
              {questions.map(q => <option key={q.id} value={q.text}>{q.text}</option>)}
            </select>
            <textarea className="w-full p-2 rounded bg-slate-900 h-28" placeholder="Type your answer..." value={answer} onChange={e=>setAnswer(e.target.value)} />
            <div className="flex items-center gap-2">
              <button className="bg-green-600 px-4 py-2 rounded" onClick={() => analyze()}>Analyze Text</button>
              {!listening ? (
                <button className="bg-slate-700 px-3 py-2 rounded" onClick={startRecording} disabled={!isMicOn}>🎙️ Start Voice</button>
              ) : (
                <button className="bg-slate-700 px-3 py-2 rounded" onClick={stopRecording}>⏹ Stop</button>
              )}
              <button className="bg-slate-700 px-3 py-2 rounded" onClick={reset}>Clear Transcript</button>
              <div className="text-xs text-slate-400">{listening ? 'Listening...' : 'Idle'}</div>
            </div>
            {transcript && (
              <div className="bg-slate-900 p-2 rounded text-xs">
                <div className="font-mono">Transcript:</div>
                <div>{transcript}</div>
              </div>
            )}
          </div>
        )}
      </div>

      {result && (
        <div className="bg-slate-800/40 p-4 rounded space-y-3">
          <h3 className="font-semibold text-lg">Analysis Results</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <Score label="Overall" value={result.overall} />
            <Score label="Communication" value={result.analysis?.scores?.communication} />
            <Score label="Tone" value={result.analysis?.scores?.tone} />
            <Score label="Confidence" value={result.analysis?.scores?.confidence} />
            <Score label="Technical" value={result.analysis?.scores?.technical} />
          </div>
          <div className="text-sm pt-2">
            <span className="font-semibold">Sentiment:</span> <span className="capitalize">{result.analysis?.sentiment}</span>
          </div>
          <div>
            <h4 className="font-semibold mt-2">Feedback:</h4>
            <ul className="list-disc pl-6 text-sm space-y-1 mt-1">
              {(result.analysis?.feedback || []).map((f, i)=> <li key={i}>{f}</li>)}
            </ul>
          </div>
          {result.voiceAnalysis && (
            <div>
              <h4 className="font-semibold mt-4">Voice Analysis:</h4>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mt-2">
                <VoiceScore label="Pace" value={result.voiceAnalysis.pace} unit="wpm" />
                <VoiceScore label="Clarity" value={`${result.voiceAnalysis.clarity}%`} />
              </div>
              <div className="text-sm mt-2">
                <span className="font-semibold">Filler Words:</span> {result.voiceAnalysis.fillerWords.join(', ') || 'None'}
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  )
}
