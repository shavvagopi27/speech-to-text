import { useState, useRef, useCallback, useEffect } from 'react';
import { transcriptAPI } from '../services/api';
import toast from 'react-hot-toast';

// ─── useSpeechRecognition ─────────────────────────────────────────────────────
export function useSpeechRecognition() {
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const supported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => () => { clearInterval(timerRef.current); }, []);

  const start = useCallback(() => {
    if (!supported) {
      toast.error('Speech Recognition not supported. Please use Chrome.');
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recog = new SR();
    recog.continuous = true;
    recog.interimResults = true;
    recog.lang = 'en-US';

    recog.onresult = (e) => {
      let final = '';
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += t + ' ';
        else interim += t;
      }
      if (final) setTranscript(p => p + final);
      setInterimTranscript(interim);
    };

    recog.onerror = (e) => {
      if (e.error !== 'aborted') toast.error('Microphone error: ' + e.error);
      stop();
    };

    recog.onend = () => {
      if (isRecording) recog.start(); // auto-restart for continuous
    };

    recog.start();
    recognitionRef.current = recog;
    setIsRecording(true);
    setRecordTime(0);
    timerRef.current = setInterval(() => setRecordTime(p => p + 1), 1000);
    toast.success('Recording started — speak clearly');
  }, [supported, isRecording]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    clearInterval(timerRef.current);
    setIsRecording(false);
    setInterimTranscript('');
    toast('Recording stopped');
  }, []);

  const clear = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    setRecordTime(0);
  }, []);

  const formatTime = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return { transcript, interimTranscript, isRecording, recordTime, formatTime, start, stop, clear, supported, setTranscript };
}

// ─── useTranscripts ───────────────────────────────────────────────────────────
export function useTranscripts() {
  const [transcripts, setTranscripts] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAll = useCallback(async (params) => {
    setLoading(true);
    try {
      const res = await transcriptAPI.getAll(params);
      setTranscripts(res.data.transcripts);
    } catch {
      toast.error('Failed to load transcripts');
    } finally {
      setLoading(false);
    }
  }, []);

  const remove = useCallback(async (id) => {
    try {
      await transcriptAPI.delete(id);
      setTranscripts(p => p.filter(t => t._id !== id));
      toast.success('Transcript deleted');
    } catch {
      toast.error('Failed to delete transcript');
    }
  }, []);

  const update = useCallback(async (id, data) => {
    try {
      const res = await transcriptAPI.update(id, data);
      setTranscripts(p => p.map(t => t._id === id ? res.data.transcript : t));
      toast.success('Transcript saved');
      return res.data.transcript;
    } catch {
      toast.error('Failed to update transcript');
    }
  }, []);

  return { transcripts, loading, fetchAll, remove, update, setTranscripts };
}

// ─── useFileUpload ────────────────────────────────────────────────────────────
export function useFileUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const upload = useCallback(async (file) => {
    const allowed = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/x-m4a', 'video/mp4', 'audio/webm', 'audio/ogg'];
    if (!allowed.includes(file.type) && !file.name.match(/\.(mp3|wav|mp4|m4a|webm|ogg)$/i)) {
      toast.error('Unsupported file type. Use MP3, WAV, MP4, or M4A.');
      return null;
    }
    if (file.size > 25 * 1024 * 1024) {
      toast.error('File too large. Maximum size is 25MB.');
      return null;
    }

    setUploading(true);
    setProgress(0);
    const formData = new FormData();
    formData.append('audio', file);

    try {
      const res = await transcriptAPI.uploadFile(formData, setProgress);
      toast.success('File transcribed successfully!');
      return res.data.transcript;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transcription failed');
      return null;
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, []);

  return { uploading, progress, upload };
}
