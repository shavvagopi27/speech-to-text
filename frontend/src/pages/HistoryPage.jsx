import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiSearch, HiTrash, HiDownload, HiClock, HiGlobe, HiDocument, HiFilter } from 'react-icons/hi';
import { useTranscripts } from '../hooks';
import { transcriptAPI } from '../services/api';
import { Card, Badge, Button, EmptyState, Spinner } from '../components/UI';
import toast from 'react-hot-toast';

export default function HistoryPage() {
  const { transcripts, loading, fetchAll, remove } = useTranscripts();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const filtered = transcripts.filter(t =>
    t.fileName?.toLowerCase().includes(search.toLowerCase()) ||
    t.transcript?.toLowerCase().includes(search.toLowerCase())
  );

  const download = async (t, format) => {
    try {
      const res = await transcriptAPI.download(t._id, format);
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${t.fileName || 'transcript'}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Downloaded as ${format.toUpperCase()}`);
    } catch {
      // Fallback: client-side TXT
      const blob = new Blob([t.transcript], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `transcript.txt`;
      a.click();
    }
  };

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 30 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800, letterSpacing: -0.5, marginBottom: 4 }}>
          Transcript History
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>{transcripts.length} transcripts saved in your account</p>
      </div>

      {/* Search bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 12, padding: '10px 16px', marginBottom: 24 }}>
        <HiSearch size={16} style={{ color: 'var(--muted)', flexShrink: 0 }} />
        <input
          placeholder="Search transcripts by filename or content..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: 14, color: 'var(--text)', fontFamily: 'var(--font-body)', flex: 1 }}
        />
        {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 18 }}>×</button>}
      </div>

      {/* Content */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0', gap: 12, color: 'var(--muted)' }}>
          <Spinner size={22} color="#3b82f6" /> Loading transcripts...
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon="📋" title={search ? 'No results found' : 'No transcripts yet'} description={search ? `No transcripts match "${search}". Try a different search.` : 'Start a new transcription from the Dashboard to see your history here.'} />
      ) : (
        <div style={{ display: 'flex', gap: 20 }}>
          {/* List */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <AnimatePresence>
              {filtered.map((t, i) => (
                <motion.div
                  key={t._id}
                  initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => setSelected(selected?._id === t._id ? null : t)}
                  whileHover={{ x: 4, borderColor: 'rgba(99,179,255,0.3)' }}
                  style={{
                    background: 'var(--surface)', border: `1px solid ${selected?._id === t._id ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: 16, padding: '18px 22px', cursor: 'pointer', transition: 'border-color .2s',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <HiDocument style={{ color: 'var(--accent)', flexShrink: 0 }} />
                      {t.fileName || 'Live Recording'}
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); download(t, 'txt'); }}>
                        <HiDownload size={13} />
                      </Button>
                      <Button variant="danger" size="sm" onClick={(e) => { e.stopPropagation(); remove(t._id); if (selected?._id === t._id) setSelected(null); }}>
                        <HiTrash size={13} />
                      </Button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 14, fontSize: 12, color: 'var(--muted)', marginBottom: 10, flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><HiClock size={12} />{t.duration || '--'}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><HiGlobe size={12} />{t.language || 'English'}</span>
                    <span>{t.transcript?.trim().split(/\s+/).length || 0} words</span>
                    <span style={{ marginLeft: 'auto', fontSize: 11 }}>{new Date(t.createdAt).toLocaleDateString()}</span>
                  </div>

                  <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {t.transcript}
                  </p>

                  {t.summary && (
                    <div style={{ marginTop: 10 }}>
                      <Badge color="purple">AI Summary available</Badge>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Detail panel */}
          <AnimatePresence>
            {selected && (
              <motion.div
                key="detail" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                style={{ width: 340, flexShrink: 0 }}
              >
                <Card style={{ position: 'sticky', top: 24, padding: 0, overflow: 'hidden' }}>
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700 }}>
                    Full Transcript
                  </div>
                  <div style={{ padding: 20, maxHeight: 380, overflowY: 'auto' }}>
                    <p style={{ fontSize: 13.5, lineHeight: 1.8, color: 'var(--text)' }}>{selected.transcript}</p>
                  </div>
                  {selected.summary && (
                    <>
                      <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>AI Summary</div>
                      <div style={{ padding: '0 20px 20px', fontSize: 13, color: 'var(--muted)', lineHeight: 1.75 }}>{selected.summary}</div>
                    </>
                  )}
                  <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
                    <Button variant="primary" size="sm" fullWidth onClick={() => download(selected, 'txt')}>
                      <HiDownload size={13} /> Download TXT
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => download(selected, 'pdf')}>PDF</Button>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
