'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { apiFetch } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import useSpeechToText from '../../hooks/useSpeechToText';
import {
  MicIcon,
  VideoIcon,
  SparklesIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  ClockIcon,
} from '../../components/Icons';

export default function MockInterviewPage() {
  const { addToast } = useToast();
  const [role, setRole] = useState('Software Engineer');
  const [questions, setQuestions] = useState([]);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const { transcript, listening, start, stop, reset } = useSpeechToText();
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [mediaStream, setMediaStream] = useState(null);
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const [recordedChunks, setRecordedChunks] = useState([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const urlRole = params.get('role');
    const urlPrompt = params.get('prompt');
    const savedRole = localStorage.getItem('apex_target_role');

    if (urlRole) {
      setRole(urlRole);
    } else if (savedRole) {
      setRole(savedRole);
    }

    if (urlPrompt) {
      setQuestion(urlPrompt);
    }
  }, []);

  useEffect(() => {
    if (isCameraOn && mediaStream && videoRef.current) {
      videoRef.current.srcObject = mediaStream;
    } else if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [isCameraOn, mediaStream]);

  async function toggleMedia(camera = false, mic = false) {
    try {
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
      }
      if (!camera && !mic) {
        setMediaStream(null);
        setIsCameraOn(false);
        setIsMicOn(false);
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: camera, audio: mic });
      setMediaStream(stream);
      setIsCameraOn(camera);
      setIsMicOn(mic);
    } catch (e) {
      setError('Media device access was declined or is unavailable.');
    }
  }

  function startRecording() {
    if (mediaStream) {
      try {
        const recorder = new MediaRecorder(mediaStream);
        mediaRecorderRef.current = recorder;
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) setRecordedChunks((prev) => [...prev, e.data]);
        };
        recorder.start();
      } catch (err) {
        console.warn('Audio recorder initialization failed:', err);
      }
    }
    start();
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    stop();
  }

  const analyzeAnswer = useCallback(
    async (audioBlob = null) => {
      if (!question) {
        setError('Please select or generate a question first.');
        return;
      }
      setAnalyzing(true);
      setError('');

      try {
        let body;
        if (audioBlob) {
          const fd = new FormData();
          fd.append('role', role);
          fd.append('question', question);
          fd.append('transcript', transcript);
          fd.append('audio', audioBlob, 'answer.webm');
          body = fd;
        } else {
          if (!answer.trim() && !transcript.trim()) {
            setError('Please provide text or audio before requesting evaluation.');
            setAnalyzing(false);
            return;
          }
          body = JSON.stringify({ role, question, answerText: answer, transcript });
        }

        const res = await apiFetch('/interview/answer', { method: 'POST', body });
        setResult(res);
        addToast({
          title: 'Answer Evaluated',
          message: `Overall score: ${Math.round((res?.overall || 0) * 100)}%`,
          type: 'success',
        });
      } catch (e) {
        setError(e?.message || 'Answer evaluation failed');
      } finally {
        setAnalyzing(false);
      }
    },
    [question, role, transcript, answer, addToast]
  );

  const generateQuestions = async () => {
    setGenerating(true);
    setError('');
    try {
      const res = await apiFetch(`/interview/questions?role=${encodeURIComponent(role)}`, {
        method: 'POST',
      });
      const qList = res.questions || [];
      setQuestions(qList);
      if (qList.length) setQuestion(qList[0].text);
    } catch (e) {
      setError(e?.message || 'Failed to fetch interview questions');
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    if (!listening && recordedChunks.length > 0) {
      const blob = new Blob(recordedChunks, { type: 'audio/webm' });
      analyzeAnswer(blob);
      setRecordedChunks([]);
    }
  }, [listening, recordedChunks, analyzeAnswer]);

  return (
    <div className="space-y-8 py-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-secondary px-3 py-1 text-xs font-medium text-text-secondary">
            <SparklesIcon className="w-3.5 h-3.5 text-accent-primary" />
            <span>Interactive Interview Studio</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
            Mock Interview Studio
          </h1>
          <p className="text-sm text-text-secondary">
            Simulate a live interview environment with speech-to-text transcription, camera preview, and structured rubric scoring.
          </p>
        </div>

        {/* Role input + generate trigger */}
        <div className="flex items-center gap-2">
          <input
            className="input-field max-w-[200px] text-xs !py-2"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Target role"
          />
          <button
            type="button"
            className="btn-primary text-xs !py-2"
            onClick={generateQuestions}
            disabled={generating}
          >
            {generating ? 'Generating...' : 'Load Questions'}
          </button>
        </div>
      </div>

      {error && (
        <div
          className="flex items-start gap-2.5 rounded-lg border border-feedback-error/30 bg-feedback-error/10 p-3 text-xs text-feedback-error"
          role="alert"
        >
          <AlertCircleIcon className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Device & Camera Preview */}
        <div className="card-surface space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-primary">Video & Audio Feed</h2>
            <span className="text-xs text-text-muted">Local preview only</span>
          </div>

          <div className="relative aspect-video rounded-lg overflow-hidden bg-bg-primary border border-border-subtle flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              aria-label="Webcam video feed preview"
              className={`w-full h-full object-cover ${isCameraOn ? '' : 'hidden'}`}
            />
            {!isCameraOn && (
              <div className="text-center space-y-2 p-6">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-bg-secondary text-text-muted">
                  <VideoIcon className="w-6 h-6" />
                </div>
                <p className="text-xs text-text-muted">Camera preview is off</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              className={`btn-secondary text-xs !py-1.5 ${isCameraOn ? 'border-accent-primary text-accent-primary' : ''}`}
              onClick={() => toggleMedia(!isCameraOn, isMicOn)}
            >
              <VideoIcon className="w-3.5 h-3.5" />
              {isCameraOn ? 'Disable Camera' : 'Enable Camera'}
            </button>

            <button
              type="button"
              className={`btn-secondary text-xs !py-1.5 ${isMicOn ? 'border-accent-primary text-accent-primary' : ''}`}
              onClick={() => toggleMedia(isCameraOn, !isMicOn)}
            >
              <MicIcon className="w-3.5 h-3.5" />
              {isMicOn ? 'Mute Mic' : 'Unmute Mic'}
            </button>

            {(isCameraOn || isMicOn) && (
              <button
                type="button"
                className="btn-ghost text-xs !py-1.5 text-feedback-error hover:text-feedback-error"
                onClick={() => toggleMedia(false, false)}
              >
                Turn off all
              </button>
            )}
          </div>
        </div>

        {/* Right: Question Selection & Answer Form */}
        <div className="card-surface space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-primary">Active Question</h2>
            {questions.length > 0 && (
              <span className="text-xs text-text-muted">{questions.length} questions loaded</span>
            )}
          </div>

          {questions.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm text-text-muted">
                No question active. Click <strong>Load Questions</strong> to begin.
              </p>
              <button
                type="button"
                className="btn-primary text-xs"
                onClick={generateQuestions}
                disabled={generating}
              >
                Load Questions for {role}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <select
                className="input-field text-xs"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              >
                {questions.map((q) => (
                  <option key={q.id} value={q.text}>
                    {q.text}
                  </option>
                ))}
              </select>

              <textarea
                className="input-field text-xs h-32"
                placeholder="Type your response or click Start Speech below to transcribe your voice..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
              />

              {/* Speech Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  {!listening ? (
                    <button
                      type="button"
                      className="btn-secondary text-xs !py-1.5"
                      onClick={startRecording}
                    >
                      <MicIcon className="w-3.5 h-3.5 text-accent-primary" />
                      Start Speech
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-secondary text-xs !py-1.5 border-feedback-error text-feedback-error"
                      onClick={stopRecording}
                    >
                      <span className="h-2 w-2 rounded-full bg-feedback-error animate-ping" />
                      Stop Recording
                    </button>
                  )}

                  {transcript && (
                    <button
                      type="button"
                      className="btn-ghost text-xs !py-1.5 text-text-muted"
                      onClick={reset}
                    >
                      Clear Transcript
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  className="btn-primary text-xs !py-1.5"
                  onClick={() => analyzeAnswer()}
                  disabled={analyzing}
                >
                  {analyzing ? 'Evaluating...' : 'Evaluate Answer'}
                  <CheckCircleIcon className="w-3.5 h-3.5" />
                </button>
              </div>

              {transcript && (
                <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3 text-xs space-y-1">
                  <span className="font-semibold text-text-primary block">Live Transcript:</span>
                  <p className="text-text-secondary italic">{transcript}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Results View */}
      <div aria-live="polite">
        {analyzing && (
          <div className="card-surface space-y-6 animate-pulse">
            <div className="h-14 bg-bg-secondary rounded-lg" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-20 bg-bg-secondary rounded-lg" />
              ))}
            </div>
            <div className="h-32 bg-bg-secondary rounded-lg" />
          </div>
        )}

        {!analyzing && result && (
          <div className="card-surface space-y-6">
            <div className="flex items-center justify-between border-b border-border-subtle pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-accent-primary">
                  Evaluation Breakdown
                </span>
                <h3 className="text-xl font-bold text-text-primary">Performance Analysis</h3>
              </div>
              <div className="text-right">
                <span className="text-xs text-text-muted block">Overall Score</span>
                <span className="text-2xl font-bold text-accent-primary">
                  {Math.round((result.overall || 0) * 100)}%
                </span>
              </div>
            </div>

            {/* Sub-score grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <SubScoreCard label="Communication" score={result.analysis?.scores?.communication} />
              <SubScoreCard label="Tone & Clarity" score={result.analysis?.scores?.tone} />
              <SubScoreCard label="Confidence" score={result.analysis?.scores?.confidence} />
              <SubScoreCard label="Technical Depth" score={result.analysis?.scores?.technical} />
            </div>

            {/* Feedback Points */}
            {result.analysis?.feedback && result.analysis.feedback.length > 0 && (
              <div className="space-y-2 border-t border-border-subtle pt-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Actionable Observations:
                </h4>
                <ul className="space-y-2">
                  {result.analysis.feedback.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs text-text-secondary">
                      <CheckCircleIcon className="w-4 h-4 text-feedback-success flex-shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Voice Analytics */}
            {result.voiceAnalysis && (
              <div className="rounded-lg border border-border-subtle bg-bg-secondary p-4 space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-text-primary">
                  Acoustic Voice Analysis (AssemblyAI)
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-text-muted block">Speech Pace:</span>
                    <span className="font-semibold text-text-primary">
                      {result.voiceAnalysis.pace} wpm
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted block">Clarity Score:</span>
                    <span className="font-semibold text-text-primary">
                      {result.voiceAnalysis.clarity}%
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted block">Filler Words:</span>
                    <span className="font-semibold text-text-primary">
                      {result.voiceAnalysis.fillerWords?.length || 0} detected
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SubScoreCard({ label, score = 0 }) {
  const percentage = Math.round(Number(score || 0) * 100);

  return (
    <div className="rounded-lg border border-border-subtle bg-bg-secondary p-3 space-y-1">
      <span className="text-[11px] font-medium text-text-muted block">{label}</span>
      <span className="text-base font-bold text-text-primary">{percentage}%</span>
      <div className="w-full bg-bg-surface rounded-full h-1 overflow-hidden mt-1">
        <div className="bg-accent-primary h-1 rounded-full" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
