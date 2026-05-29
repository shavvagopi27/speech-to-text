import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiMicrophone, HiStop, HiUpload, HiSparkles, HiClipboardCopy,
  HiDownload, HiTrash, HiCheckCircle, HiVolumeUp,
} from 'react-icons/hi';
import { useSpeechRecognition, useFileUpload } from '../hooks';
import { transcriptAPI } from '../services/api';
import {
  Button, Card, Badge, StatCard, WaveformVisualizer,
  EmptyState, ProgressBar, Spinner,
} from '../components/UI';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const speech = useSpeechRecognition();
  const { uploading, progress, upload } = useFileUpload();
  const [savedTranscript, setSavedTranscript] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [drag, setDrag] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editText, setEditText] = useState('');
  const fileRef = useRef(null);
  const bodyRef = useRef(null);

  const fullTranscript = speech.transcript + (speech.interimTranscript ? ' ' + speech.interimTranscript : '');
  const wordCount = speech.transcript.trim() ? speech.transcript.trim().split(/\s+/).length : 0;
  const charCount = speech.transcript.length;

  // ── File drop handlers ────────────────────────────────────────────────────
  const handleDrop = useCallback(async (e) => {
    e.preventDefault();
    setDrag(false);
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const result = await upload(file);
    if (result) {
      speech.setTranscript(result.transcript);
      setSavedTranscript(result);
    }
  }, [upload, speech]);

  const handleFileChange = useCallback(async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const result = await upload(file);
    if (result) {
      speech.setTranscript(result.transcript);
      setSavedTranscript(result);
    }
    e.target.value = '';
  }, [upload, speech]);

  // ── AI Summary ────────────────────────────────────────────────────────────
  const generateSummary = async () => {
    if (!speech.transcript.trim()) { toast.error('No transcript to summarize'); return; }
    setAiLoading(true);
    setAiResult(null);
    try {
      let id = savedTranscript?._id;
      if (!id) {
        // Save first so backend can summarize
        const res = await transcriptAPI.saveLive({
          transcript: speech.transcript,
          duration: speech.formatTime(speech.recordTime),
        });
        id = res.data.transcript._id;
        setSavedTranscript(res.data.transcript);
      }
      const res = await transcriptAPI.summarize(id);
      setAiResult(res.data.aiAnalysis);
    } catch {
      toast.error('AI summary failed. Check your API key.');
    } finally {
      setAiLoading(false);
    }
  };

  // ── Save live transcript ──────────────────────────────────────────────────
  const saveTranscript = async () => {
    if (!speech.transcript.trim()) { toast.error('Nothing to save'); return; }
    setSaving(true);
    try {
      const res = await transcriptAPI.saveLive({
        transcript: speech.transcript,
        duration: speech.formatTime(speech.recordTime),
      });
      setSavedTranscript(res.data.transcript);
      toast.success('Transcript saved to history!');
    } catch {
      toast.error('Failed to save transcript');
    } finally {
      setSaving(false);
    }
  };

  // ── Edit & save edits ─────────────────────────────────────────────────────
  const startEdit = () => { setEditText(speech.transcript); setEditMode(true); };
  const saveEdit = async () => {
    speech.setTranscript(editText);
    setEditMode(false);
    if (savedTranscript?._id) {
      await transcriptAPI.update(savedTranscript._id, { transcript: editText });
    }
  };

  // ── Copy & download ───────────────────────────────────────────────────────
  const copy = () => {
    navigator.clipboard.writeText(speech.transcript);
    toast.success('Copied to clipboard!');
  };

  const download = async (format) => {
    if (!speech.transcript.trim()) { toast.error('No transcript to download'); return; }
    if (savedTranscript?._id) {
      try {
        const res = await transcriptAPI.download(savedTranscript._id, format);
        const url = URL.createObjectURL(new Blob([res.data]));
        const a = document.createElement('a');
        a.href = url; a.download = `transcript.${format}`; a.click();
        URL.revokeObjectURL(url);
        return;
      } catch { /* fallback to client-side */ }
    }
    const blob = new Blob([speech.transcript], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `transcript.${format}`;
    a.click();
    toast.success(`Downloaded as ${format.toUpperCase()}`);
  };

  const clear = () => {
    speech.clear();
    setSavedTranscript(null);
    setAiResult(null);
    setEditMode(false);
    toast('Transcript cleared');
  };

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: 30 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800, letterSpacing: -0.5, marginBottom: 4 }}>
          Transcription Studio
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>Record live audio or upload a file to get started</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
        <StatCard label="Words" value={wordCount.toLocaleString()} color="var(--accent)" />
        <StatCard label="Characters" value={charCount.toLocaleString()} color="var(--accent2)" />
        <StatCard label="Duration" value={speech.isRecording ? speech.formatTime(speech.recordTime) : savedTranscript?.duration || '0:00'} color="var(--accent3)" />
        <StatCard label="Status" value={speech.isRecording ? 'LIVE' : savedTranscript ? 'Saved' : 'Ready'} color="var(--gold)" />
      </div>

      {/* Upload zone */}
      <motion.div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={handleDrop}
        onClick={() => !uploading && fileRef.current?.click()}
        animate={{ borderColor: drag ? '#3b82f6' : 'rgba(255,255,255,0.07)', background: drag ? 'rgba(59,130,246,0.05)' : 'rgba(255,255,255,0.01)' }}
        style={{ border: '2px dashed', borderRadius: 18, padding: '40px 32px', textAlign: 'center', cursor: uploading ? 'default' : 'pointer', marginBottom: 22, transition: 'all .25s' }}
      >
        <input ref={fileRef} type="file" accept=".mp3,.wav,.mp4,.m4a,.webm,.ogg" style={{ display: 'none' }} onChange={handleFileChange} />
        <div style={{ width: 58, height: 58, borderRadius: 14, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', color: 'var(--accent)' }}>
          {uploading ? <Spinner size={24} color="#3b82f6" /> : <HiUpload size={26} />}
        </div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, margin: '14px 0 6px' }}>
          {uploading ? 'Transcribing...' : 'Drop audio / video file here'}
        </h3>
        <p style={{ color: 'var(--muted)', fontSize: 13 }}>
          {uploading ? '' : 'MP3, WAV, MP4, M4A — or click to browse (max 25MB)'}
        </p>
        {uploading && <div style={{ maxWidth: 320, margin: '16px auto 0' }}><ProgressBar value={progress} label="Uploading & transcribing" /></div>}
      </motion.div>

      {/* Controls row */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 24 }}>
        {/* Record button */}
        <motion.button
          onClick={speech.isRecording ? speech.stop : speech.start}
          animate={speech.isRecording ? { boxShadow: ['0 0 0 0 rgba(239,68,68,0.4)', '0 0 0 12px rgba(239,68,68,0)', '0 0 0 0 rgba(239,68,68,0.4)'] } : {}}
          transition={{ repeat: Infinity, duration: 2 }}
          style={{
            display: 'flex', alignItems: 'center', gap: 9, padding: '11px 22px', borderRadius: 12,
            fontSize: 14, fontWeight: 600, cursor: 'pointer', border: 'none', fontFamily: 'var(--font-body)',
            background: speech.isRecording ? 'var(--danger)' : 'rgba(239,68,68,0.1)',
            color: speech.isRecording ? '#fff' : '#fca5a5',
            border: speech.isRecording ? 'none' : '1px solid rgba(239,68,68,0.2)',
          }}
        >
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor', animation: speech.isRecording ? 'pulse 1s infinite' : 'none' }} />
          {speech.isRecording ? `⏹ Stop  ${speech.formatTime(speech.recordTime)}` : '🎙 Start Recording'}
        </motion.button>

        {speech.isRecording && <WaveformVisualizer active={true} />}

        {/* Action buttons */}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="outline" size="sm" onClick={generateSummary} disabled={!speech.transcript || aiLoading}>
            <HiSparkles size={14} /> AI Summary
          </Button>
          <Button variant="outline" size="sm" onClick={saveTranscript} disabled={!speech.transcript || saving}>
            {saving ? <Spinner size={13} /> : null} Save
          </Button>
          <Button variant="outline" size="sm" onClick={copy} disabled={!speech.transcript}>
            <HiClipboardCopy size={14} /> Copy
          </Button>
          <Button variant="outline" size="sm" onClick={() => download('txt')} disabled={!speech.transcript}>
            <HiDownload size={14} /> TXT
          </Button>
          <Button variant="outline" size="sm" onClick={() => download('pdf')} disabled={!speech.transcript}>
            <HiDownload size={14} /> PDF
          </Button>
          {speech.transcript && (
            <Button variant="danger" size="sm" onClick={clear}>
              <HiTrash size={14} />
            </Button>
          )}
        </div>
      </div>

      {/* Transcript panel */}
      <Card style={{ marginBottom: 20, overflow: 'hidden', padding: 0 }}>
        <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
            <HiVolumeUp style={{ color: 'var(--accent)' }} />
            Live Transcript
            {speech.isRecording && <Badge color="blue">LIVE</Badge>}
            {savedTranscript && <Badge color="green">Saved</Badge>}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {speech.transcript && !editMode && <Button variant="outline" size="sm" onClick={startEdit}>Edit</Button>}
            {editMode && <><Button variant="success" size="sm" onClick={saveEdit}>Save Edit</Button><Button variant="ghost" size="sm" onClick={() => setEditMode(false)}>Cancel</Button></>}
            <Badge color="purple">{wordCount} words</Badge>
          </div>
        </div>

        <div ref={bodyRef} style={{ padding: 24, minHeight: 220, maxHeight: 420, overflowY: 'auto' }}>
          <AnimatePresence mode="wait">
            {editMode ? (
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                style={{
                  width: '100%', minHeight: 200, background: 'transparent', border: '1px solid var(--border)',
                  borderRadius: 10, padding: 14, fontSize: 15, lineHeight: 1.85, color: 'var(--text)',
                  fontFamily: 'var(--font-body)', outline: 'none', resize: 'vertical',
                }}
              />
            ) : fullTranscript ? (
              <motion.p key="transcript" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ fontSize: 15, lineHeight: 1.85, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>
                {speech.transcript}
                {speech.interimTranscript && <span style={{ color: 'var(--muted)', fontStyle: 'italic' }}> {speech.interimTranscript}</span>}
                {speech.isRecording && <span style={{ display: 'inline-block', width: 2, height: 18, background: 'var(--accent)', marginLeft: 3, animation: 'blink 1s infinite', verticalAlign: 'text-bottom' }} />}
              </motion.p>
            ) : (
              <EmptyState
                icon="🎙"
                title="No transcript yet"
                description="Start recording from your microphone or upload an audio file to see your transcript appear here in real-time."
              />
            )}
          </AnimatePresence>
        </div>
      </Card>

      {/* AI Panel */}
      <AnimatePresence>
        {(aiLoading || aiResult) && (
          <motion.div key="ai" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Card style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
                <HiSparkles style={{ color: 'var(--gold)' }} />
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700 }}>AI Analysis</span>
                <Badge color="gold">Claude AI</Badge>
              </div>

              {aiLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 24, color: 'var(--muted)', fontSize: 14 }}>
                  <Spinner size={18} color="#f59e0b" /> Analyzing your transcript with Claude AI...
                </div>
              ) : aiResult && (
                <div style={{ padding: 24 }}>
                  {aiResult.summary && (
                    <div style={{ marginBottom: 20 }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 700, color: 'var(--accent)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Summary</div>
                      <p style={{ fontSize: 14, lineHeight: 1.8, color: 'var(--muted)' }}>{aiResult.summary}</p>
                    </div>
                  )}
                  {aiResult.keyPoints?.length > 0 && (
                    <div style={{ marginBottom: 20 }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 700, color: 'var(--accent)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Key Points</div>
                      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 7 }}>
                        {aiResult.keyPoints.map((p, i) => (
                          <li key={i} style={{ display: 'flex', gap: 9, fontSize: 14, color: 'var(--muted)' }}>
                            <HiCheckCircle size={15} style={{ color: 'var(--accent3)', flexShrink: 0, marginTop: 2 }} /> {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {aiResult.actionItems?.length > 0 && (
                    <div style={{ marginBottom: 20 }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 700, color: 'var(--accent)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Action Items</div>
                      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 7 }}>
                        {aiResult.actionItems.map((a, i) => (
                          <li key={i} style={{ display: 'flex', gap: 9, fontSize: 14, color: 'var(--muted)' }}>
                            <span style={{ color: 'var(--accent)', fontWeight: 700 }}>→</span> {a}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Badge color="blue">🌍 {aiResult.language || 'English'}</Badge>
                    <Badge color={aiResult.sentiment === 'positive' ? 'green' : 'purple'}>
                      {aiResult.sentiment === 'positive' ? '😊' : '😐'} {aiResult.sentiment || 'neutral'}
                    </Badge>
                    <Badge color="gold">📝 {wordCount} words</Badge>
                  </div>
                </div>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
