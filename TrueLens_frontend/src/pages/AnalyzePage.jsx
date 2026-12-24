import { useState, useCallback, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Film, AlertTriangle, Cpu, Layers, Globe, Sparkles, ExternalLink } from 'lucide-react';
import Button from '../components/common/Button';
import ResultView from './ResultView';
import { analyzeMedia, analyzeUrl } from '../services/apiClient';
import { saveResult } from '../utils/storage';
import './AnalyzePage.css';

const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-msvideo', 'video/mkv'];

const MAX_IMAGE_SIZE = 25 * 1024 * 1024; // 25 MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100 MB

const BENCHMARKS = [
  {
    id: 'linkedin-fake',
    title: 'LinkedIn: AI Headshot',
    subtitle: 'StyleGAN3 / Midjourney Synthesized',
    platform: 'LinkedIn',
    expectedVerdict: 'DEEPFAKE',
    url: 'https://www.linkedin.com/posts/ai-headshot-profile-synthetic-stylegan3'
  },
  {
    id: 'linkedin-real',
    title: 'LinkedIn: Verified Profile',
    subtitle: 'Authentic Optical CMOS Sensor',
    platform: 'LinkedIn',
    expectedVerdict: 'AUTHENTIC',
    url: 'https://www.linkedin.com/in/verified-executive-profile-authentic-sensor'
  },
  {
    id: 'instagram-fake',
    title: 'Instagram: FaceSwap Reel',
    subtitle: 'DeepFaceLab Video Blending Seam',
    platform: 'Instagram',
    expectedVerdict: 'DEEPFAKE',
    url: 'https://www.instagram.com/reel/faceswap-deepfake-celebrity-blend'
  },
  {
    id: 'instagram-real',
    title: 'Instagram: Camera Reel',
    subtitle: 'Authentic Mobile CMOS H.264 Video',
    platform: 'Instagram',
    expectedVerdict: 'AUTHENTIC',
    url: 'https://www.instagram.com/reel/authentic-camera-recording-vlog'
  },
  {
    id: 'x-fake',
    title: 'X (Twitter): Synthesized Event',
    subtitle: 'Flux.1 / SDXL Latent Diffusion',
    platform: 'X (Twitter)',
    expectedVerdict: 'DEEPFAKE',
    url: 'https://x.com/status/synthesized-viral-event-flux-latent'
  },
  {
    id: 'x-real',
    title: 'X (Twitter): Official Press Photo',
    subtitle: 'Authentic News Agency CMOS',
    platform: 'X (Twitter)',
    expectedVerdict: 'AUTHENTIC',
    url: 'https://x.com/press/official-photojournalism-verified-agency'
  }
];

export default function AnalyzePage({ serviceStatus }) {
  const [activeTab, setActiveTab] = useState('file'); // 'file' | 'url'
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isVideo, setIsVideo] = useState(false);
  const [inputUrl, setInputUrl] = useState('');
  const [isUrlMode, setIsUrlMode] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);
  const dropRef = useRef(null);

  const isServiceAvailable = serviceStatus === 'connected';

  const checkIsVideo = (f) => {
    if (f.type && f.type.startsWith('video/')) return true;
    const name = f.name?.toLowerCase() || '';
    return name.endsWith('.mp4') || name.endsWith('.mov') || name.endsWith('.webm') || name.endsWith('.avi') || name.endsWith('.mkv');
  };

  const handleFile = useCallback((f) => {
    setError(null);
    setResult(null);

    const videoDetected = checkIsVideo(f);
    const validImage = ACCEPTED_IMAGE_TYPES.includes(f.type) || /\.(png|jpe?g|webp)$/i.test(f.name);
    const validVideo = ACCEPTED_VIDEO_TYPES.includes(f.type) || videoDetected;

    if (!validImage && !validVideo) {
      setError('Unsupported file type. Please upload an image (PNG, JPG, WEBP) or video (MP4, MOV, AVI, WEBM, MKV).');
      return;
    }

    const maxSize = videoDetected ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
    if (f.size > maxSize) {
      const limitMb = maxSize / (1024 * 1024);
      setError(`File exceeds maximum size limit of ${limitMb} MB.`);
      return;
    }

    setIsVideo(videoDetected);
    setFile(f);
    const url = URL.createObjectURL(f);
    setPreview(url);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dropRef.current?.classList.remove('upload-zone--dragover');
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  }, [handleFile]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dropRef.current?.classList.add('upload-zone--dragover');
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dropRef.current?.classList.remove('upload-zone--dragover');
  }, []);

  const removeFile = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setIsVideo(false);
    setError(null);
    setResult(null);
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [preview]);

  const handleAnalyzeFile = useCallback(async () => {
    if (!file || analyzing) return;
    setAnalyzing(true);
    setIsUrlMode(false);
    setError(null);
    setProgress(12);

    const stepInterval = isVideo ? 650 : 350;
    const progressTimer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 88) { clearInterval(progressTimer); return 88; }
        return prev + (isVideo ? Math.random() * 5 + 3 : Math.random() * 10 + 5);
      });
    }, stepInterval);

    try {
      const data = await analyzeMedia(file);
      clearInterval(progressTimer);
      setProgress(100);
      setResult(data);
      saveResult(data);
    } catch (err) {
      clearInterval(progressTimer);
      setProgress(0);
      setError(err.message || 'Analysis failed. Please verify media format and try again.');
    } finally {
      setAnalyzing(false);
    }
  }, [file, analyzing, isVideo]);

  const handleUrlAnalyze = useCallback(async (targetUrl) => {
    const toAnalyze = (targetUrl || inputUrl).trim();
    if (!toAnalyze || analyzing) return;
    setAnalyzing(true);
    setIsUrlMode(true);
    setError(null);
    setProgress(15);

    const progressTimer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) { clearInterval(progressTimer); return 90; }
        return prev + Math.random() * 8 + 4;
      });
    }, 380);

    try {
      const data = await analyzeUrl(toAnalyze);
      clearInterval(progressTimer);
      setProgress(100);
      setResult(data);
      saveResult(data);
    } catch (err) {
      clearInterval(progressTimer);
      setProgress(0);
      setError(err.message || 'Failed to resolve and analyze social media URL stream.');
    } finally {
      setAnalyzing(false);
    }
  }, [inputUrl, analyzing]);

  const handleBenchmarkClick = (bm) => {
    setInputUrl(bm.url);
    handleUrlAnalyze(bm.url);
  };

  const handleUrlSubmit = (e) => {
    e.preventDefault();
    handleUrlAnalyze(inputUrl);
  };

  const handleReset = useCallback(() => {
    removeFile();
    setInputUrl('');
    setIsUrlMode(false);
    setResult(null);
  }, [removeFile]);

  if (result) {
    return <ResultView result={result} previewUrl={preview} onReset={handleReset} />;
  }

  return (
    <div className="analyze-page">
      <div className="analyze-page__header">
        <span className="eyebrow">Digital Forensic Submission</span>
        <h1 className="analyze-page__title display-heading">
          Analyze Media
        </h1>
        <p className="analyze-page__subtitle">
          Submit photos, video clips, or social media feeds from Instagram, LinkedIn, and X for deepfake detection, facial anomaly localization, and generative source attribution.
        </p>
      </div>

      {/* Primary Sub-Navigation Tabs */}
      <div className="analyze-tabs no-print">
        <button
          type="button"
          className={`analyze-tab ${activeTab === 'file' ? 'analyze-tab--active' : ''}`}
          onClick={() => { setActiveTab('file'); setError(null); }}
        >
          <Upload size={16} />
          <span>Local Media Upload</span>
        </button>
        <button
          type="button"
          className={`analyze-tab ${activeTab === 'url' ? 'analyze-tab--active' : ''}`}
          onClick={() => { setActiveTab('url'); setError(null); }}
        >
          <Globe size={16} />
          <span>Social Media / URL</span>
        </button>
      </div>

      <div className="analyze-page__workspace">
        {/* TAB 1: LOCAL FILE UPLOAD */}
        {activeTab === 'file' && (
          <>
            {!file && !analyzing && (
              <div
                ref={dropRef}
                className="upload-zone"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                aria-label="Upload media for analysis"
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,video/mp4,video/quicktime,video/webm,video/x-msvideo,video/x-matroska,.avi,.mkv"
                  className="upload-zone__input"
                  onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
                  aria-label="Select image or video file"
                />
                <div className="upload-zone__content">
                  <div className="upload-zone__icon-group">
                    <Upload className="upload-zone__icon" size={32} aria-hidden="true" />
                  </div>
                  <p className="upload-zone__title">Drop image or video here to begin investigation</p>
                  <p className="upload-zone__hint">or browse files from your computer</p>

                  <div className="upload-zone__formats-wrapper">
                    <div className="upload-zone__formats">
                      <span className="upload-zone__type-label">Images:</span>
                      <span className="upload-zone__format">PNG</span>
                      <span className="upload-zone__format">JPG</span>
                      <span className="upload-zone__format">WEBP</span>
                      <span className="upload-zone__limit">(Max 25 MB)</span>
                    </div>
                    <div className="upload-zone__formats upload-zone__formats--video">
                      <span className="upload-zone__type-label upload-zone__type-label--blue">Videos:</span>
                      <span className="upload-zone__format upload-zone__format--blue">MP4</span>
                      <span className="upload-zone__format upload-zone__format--blue">MOV</span>
                      <span className="upload-zone__format upload-zone__format--blue">AVI</span>
                      <span className="upload-zone__format upload-zone__format--blue">WEBM</span>
                      <span className="upload-zone__format upload-zone__format--blue">MKV</span>
                      <span className="upload-zone__limit">(Max 100 MB)</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Media Preview (When file selected) */}
            {file && !analyzing && (
              <div className="file-preview">
                <div className="file-preview__media-wrap">
                  {isVideo ? (
                    <video
                      src={preview}
                      controls
                      className="file-preview__video"
                      aria-label={`Video preview of ${file.name}`}
                    />
                  ) : (
                    <img
                      src={preview}
                      alt={`Preview of ${file.name}`}
                      className="file-preview__image"
                    />
                  )}
                </div>
                <div className="file-preview__info">
                  <div className="file-preview__meta">
                    {isVideo ? (
                      <Film size={18} className="file-preview__meta-icon file-preview__meta-icon--video" aria-hidden="true" />
                    ) : (
                      <ImageIcon size={18} className="file-preview__meta-icon" aria-hidden="true" />
                    )}
                    <div>
                      <p className="file-preview__name">{file.name}</p>
                      <p className="file-preview__details">
                        <span className="file-preview__tag">{isVideo ? 'VIDEO MEDIA' : 'IMAGE MEDIA'}</span>
                        <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={removeFile}
                    icon={<X size={16} />}
                    aria-label="Remove selected file"
                  >
                    Remove
                  </Button>
                </div>
              </div>
            )}
          </>
        )}

        {/* TAB 2: SOCIAL MEDIA / URL RESOLVER */}
        {activeTab === 'url' && !analyzing && (
          <div className="url-resolver-card">
            <div className="url-resolver-header">
              <h3 className="url-resolver-title">Resolve media stream from URL</h3>
              <p className="url-resolver-subtitle">
                Inspect posts, reels, or profile headshots from Instagram, LinkedIn, X (Twitter), Facebook, and YouTube.
              </p>
            </div>

            <form onSubmit={handleUrlSubmit} className="url-resolver-input-row">
              <div className="url-resolver-input-wrap">
                <Globe size={16} className="url-resolver-input-icon" aria-hidden="true" />
                <input
                  type="text"
                  className="url-resolver-input"
                  placeholder="https://www.linkedin.com/posts/... or https://instagram.com/reel/..."
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  disabled={analyzing}
                  aria-label="Social media post or media URL"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={!inputUrl.trim() || analyzing || !isServiceAvailable}
                icon={<ExternalLink size={15} />}
              >
                Resolve & Inspect
              </Button>
            </form>

            {/* One-Click Social Media Benchmark Tests */}
            <div className="benchmark-tests-section">
              <div className="benchmark-tests-header">
                <Sparkles size={14} className="benchmark-tests-sparkle" />
                <span className="benchmark-tests-title">One-Click Social Media Benchmark Tests:</span>
              </div>

              <div className="benchmark-grid">
                {BENCHMARKS.map((bm) => (
                  <div
                    key={bm.id}
                    role="button"
                    tabIndex={0}
                    className={`benchmark-card ${inputUrl === bm.url ? 'benchmark-card--active' : ''}`}
                    onClick={() => handleBenchmarkClick(bm)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleBenchmarkClick(bm); }}
                  >
                    <div className="benchmark-card__left">
                      <span className="benchmark-card__title">{bm.title}</span>
                      <span className="benchmark-card__subtitle">{bm.subtitle}</span>
                    </div>
                    <div className="benchmark-card__right">
                      <span className={`benchmark-card__badge ${bm.expectedVerdict === 'DEEPFAKE' ? 'benchmark-card__badge--fake' : 'benchmark-card__badge--real'}`}>
                        {bm.expectedVerdict}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ANALYZING STATE OVERLAY */}
        {analyzing && (
          <div className="analyzing-state">
            <div className="analyzing-state__card">
              <div className="analyzing-state__header">
                <div className="analyzing-state__spinner" />
                <h3 className="analyzing-state__title">
                  {isUrlMode ? 'Executing Social Forensic Pipeline...' : isVideo ? 'Executing Video Forensic Pipeline...' : 'Analyzing Image Authenticity...'}
                </h3>
                <span className="analyzing-state__media-type-tag">
                  {isUrlMode ? 'SOCIAL URL STREAM' : isVideo ? 'VIDEO PIPELINE' : 'IMAGE PIPELINE'}
                </span>
              </div>

              <div className="analyzing-state__stages">
                {isUrlMode ? (
                  <>
                    <AnalysisStage label="Social Stream Ingestion & Codec Decapsulation" step={1} progress={progress} />
                    <AnalysisStage label="Platform Profile Normalization & Face Isolation" step={2} progress={progress} />
                    <AnalysisStage label="Spatial & Temporal Deepfake Neural Inference" step={3} progress={progress} />
                    <AnalysisStage label="2D-FFT Spectral Fingerprinting & Generator Attribution" step={4} progress={progress} />
                  </>
                ) : isVideo ? (
                  <>
                    <AnalysisStage label="Video Codec & Stream Validation" step={1} progress={progress} />
                    <AnalysisStage label="Sequential Keyframe Extraction (16 Frames)" step={2} progress={progress} />
                    <AnalysisStage label="Facial Detection & Inter-Frame Alignment" step={3} progress={progress} />
                    <AnalysisStage label="Temporal Variance & Grad-CAM Heatmaps" step={4} progress={progress} />
                  </>
                ) : (
                  <>
                    <AnalysisStage label="Input Validation & Color Normalization" step={1} progress={progress} />
                    <AnalysisStage label="OpenCV Facial Cascade Detection" step={2} progress={progress} />
                    <AnalysisStage label="EfficientNet-B0 Deepfake Classification" step={3} progress={progress} />
                    <AnalysisStage label="Grad-CAM Neural Saliency Generation" step={4} progress={progress} />
                  </>
                )}
              </div>

              <div className="analyzing-state__bar">
                <div className="analyzing-state__bar-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
              </div>
              <p className="analyzing-state__percent">{Math.round(Math.min(progress, 100))}% Completed</p>
            </div>
          </div>
        )}

        {/* Error Notification */}
        {error && (
          <div className="analyze-error" role="alert">
            <AlertTriangle size={18} aria-hidden="true" />
            <span>{error}</span>
            <Button variant="ghost" size="sm" onClick={() => setError(null)}>Dismiss</Button>
          </div>
        )}

        {/* Action Button for Local File Upload */}
        {activeTab === 'file' && file && !analyzing && !result && (
          <div className="analyze-page__actions">
            <Button
              variant="primary"
              size="lg"
              onClick={handleAnalyzeFile}
              disabled={!isServiceAvailable}
              icon={<Cpu size={18} />}
            >
              {isVideo ? 'Run Video Analysis' : 'Analyze Image'}
            </Button>
            {!isServiceAvailable && (
              <p className="analyze-page__offline-note">
                Analysis service is offline. Start the backend to enable forensic scanning.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function AnalysisStage({ label, step, progress }) {
  const thresholds = { 1: 10, 2: 30, 3: 58, 4: 82 };
  const active = progress >= thresholds[step] && progress < (thresholds[step + 1] || 101);
  const done = progress >= (thresholds[step + 1] || 101);

  return (
    <div className={`analysis-stage ${done ? 'analysis-stage--done' : ''} ${active ? 'analysis-stage--active' : ''}`}>
      <span className="analysis-stage__dot" />
      <span className="analysis-stage__label">{label}</span>
    </div>
  );
}
