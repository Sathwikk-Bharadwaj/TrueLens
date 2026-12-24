import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  AlertTriangle,
  Info,
  Download,
  Printer,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Film,
  Activity,
  Fingerprint,
  Layers,
  Globe,
  ExternalLink,
  Maximize2
} from 'lucide-react';
import VerdictBadge from '../components/common/VerdictBadge';
import ConfidenceMeter from '../components/common/ConfidenceMeter';
import ThreatBadge from '../components/common/ThreatBadge';
import Button from '../components/common/Button';
import './ResultView.css';

export default function ResultView({ result, previewUrl, onReset }) {
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [selectedFrameIndex, setSelectedFrameIndex] = useState(0);
  const [notesOpen, setNotesOpen] = useState(true);
  const reportRef = useRef(null);
  const framestripRef = useRef(null);

  if (!result) return null;

  const {
    verdict,
    confidence,
    fakeProbability,
    peakProbability,
    threatLevel,
    faceDetected,
    heatmap,
    attribution = null,
    filename,
    type = 'image',
    frames = [],
    temporalMetrics = null,
    metadata = {},
    notes = [],
    timestamp,
    id,
  } = result;

  const isVideo = type === 'video' || (frames && frames.length > 0);
  const activeFrame = isVideo && frames[selectedFrameIndex] ? frames[selectedFrameIndex] : null;

  const handlePrint = () => {
    window.print();
  };

  const handleExportJSON = () => {
    const exportData = {
      id,
      timestamp,
      filename,
      type,
      verdict,
      fakeProbability,
      peakProbability: peakProbability || fakeProbability,
      confidence,
      threatLevel,
      faceDetected,
      attribution,
      temporalMetrics,
      metadata,
      notes,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `truelens-report-${id || 'analysis'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Horizontal scroll controls for framestrip
  const scrollFramestrip = (direction) => {
    if (framestripRef.current) {
      framestripRef.current.scrollBy({ left: direction * 240, behavior: 'smooth' });
    }
  };

  const handleFramestripWheel = (e) => {
    if (framestripRef.current && e.deltaY !== 0) {
      e.preventDefault();
      framestripRef.current.scrollLeft += e.deltaY;
    }
  };

  // Determine current media surface to display
  let currentDisplayImage = null;
  if (isVideo && activeFrame) {
    currentDisplayImage = showHeatmap && activeFrame.heatmap ? activeFrame.heatmap : (activeFrame.preview || activeFrame.thumbnail || activeFrame.heatmap);
  } else {
    currentDisplayImage = showHeatmap && heatmap ? heatmap : (previewUrl || result.preview || heatmap);
  }

  return (
    <div className="result-view" ref={reportRef}>
      {/* Top action and header toolbar */}
      <div className="result-view__top-toolbar no-print">
        <Button variant="ghost" size="sm" onClick={onReset} icon={<ArrowLeft size={16} />}>
          New Investigation
        </Button>
        <div className="result-view__header-actions">
          <Button variant="secondary" size="sm" onClick={handleExportJSON} icon={<Download size={14} />}>
            Export JSON
          </Button>
          <Button variant="secondary" size="sm" onClick={handlePrint} icon={<Printer size={14} />}>
            Print Report
          </Button>
        </div>
      </div>

      {/* Header bar */}
      <div className="result-view__header">
        <div className="result-view__header-text">
          <div className="result-view__header-badges">
            <span className="eyebrow">
              {isVideo ? 'Temporal Video Forensics' : 'Digital Image Forensics'}
            </span>
            {result.socialPlatform && (
              <span className="result-view__social-badge">
                <Globe size={11} />
                <span>{result.socialPlatform}</span>
              </span>
            )}
            {id && <span className="result-view__case-tag">INV-{id.slice(0, 8).toUpperCase()}</span>}
          </div>
          <h1 className="result-view__title display-heading">
            {result.socialContext || (isVideo ? 'Video Authenticity Analysis' : 'Image Authenticity Analysis')}
          </h1>
        </div>
        <div className="result-view__header-status">
          <ThreatBadge level={threatLevel} />
        </div>
      </div>

      {/* Compact Disclaimer Bar */}
      <div className="result-view__disclaimer-banner">
        <AlertTriangle size={14} aria-hidden="true" />
        <span>Experimental university model. Results reflect automated pattern scoring and are not a legal determination.</span>
      </div>

      {/* Main Forensic Grid */}
      <div className="result-view__grid">
        {/* Left Column: Media Forensic Viewer & Interactive Timeline */}
        <div className="result-view__media-column">
          <div className="result-view__viewer-container">
            <div className="result-view__viewer-header">
              <div className="result-view__viewer-title-group">
                <span className="eyebrow">
                  {isVideo && activeFrame
                    ? `Keyframe #${activeFrame.frameIndex} (${activeFrame.timestamp}s)`
                    : 'Inspection Viewport'}
                </span>
                <span className="result-view__viewer-filename" title={filename}>{filename}</span>
                {result.sourceUrl && (
                  <a
                    href={result.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="result-view__source-link no-print"
                    title={`Inspect original post: ${result.sourceUrl}`}
                  >
                    <ExternalLink size={10} />
                    <span>Source Feed</span>
                  </a>
                )}
              </div>
              <div className="result-view__viewer-controls no-print">
                <button
                  type="button"
                  className={`viewer-toggle ${!showHeatmap ? 'viewer-toggle--active' : ''}`}
                  onClick={() => setShowHeatmap(false)}
                >
                  <Eye size={13} />
                  Original
                </button>
                <button
                  type="button"
                  className={`viewer-toggle ${showHeatmap ? 'viewer-toggle--active' : ''}`}
                  onClick={() => setShowHeatmap(true)}
                >
                  <EyeOff size={13} />
                  Grad-CAM Heatmap
                </button>
              </div>
            </div>

            <div className="result-view__viewer">
              {currentDisplayImage ? (
                <img
                  src={currentDisplayImage}
                  alt={showHeatmap ? 'Grad-CAM neural activation heatmap' : `Inspected media: ${filename}`}
                  className="result-view__image"
                />
              ) : (
                <div className="result-view__image-placeholder">No visual preview stream available</div>
              )}
            </div>

            <div className="result-view__viewer-footer">
              <p className="result-view__heatmap-caption">
                Regions the model focused on (Grad-CAM). Not proof of manipulation.
              </p>
              {isVideo && activeFrame && (
                <span className="result-view__frame-score-tag">
                  Frame Risk: <strong>{(activeFrame.fakeProbability * 100).toFixed(1)}%</strong>
                </span>
              )}
            </div>
          </div>

          {/* Sequential Video Frame Strip (When Video Analyzed) */}
          {isVideo && frames.length > 0 && (
            <div className="result-view__framestrip-card no-print">
              <div className="result-view__framestrip-header">
                <div className="result-view__framestrip-title-group">
                  <Film size={15} />
                  <span>Sequential Keyframes ({frames.length} Extracted Frames)</span>
                  <span className="result-view__framestrip-active-count">
                    Selected: Frame #{frames[selectedFrameIndex]?.frameIndex} ({selectedFrameIndex + 1}/{frames.length})
                  </span>
                </div>
                <div className="result-view__framestrip-nav-btns">
                  <button
                    type="button"
                    className="framestrip-nav-btn"
                    onClick={() => scrollFramestrip(-1)}
                    aria-label="Scroll left in timeline"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="framestrip-nav-btn"
                    onClick={() => scrollFramestrip(1)}
                    aria-label="Scroll right in timeline"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              <div
                className="result-view__framestrip-scroll"
                ref={framestripRef}
                onWheel={handleFramestripWheel}
              >
                {frames.map((frame, idx) => {
                  const isSelected = idx === selectedFrameIndex;
                  const isHighRisk = frame.fakeProbability >= 0.70;
                  return (
                    <div
                      key={frame.frameIndex}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedFrameIndex(idx)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedFrameIndex(idx); }}
                      className={`framestrip-item ${isSelected ? 'framestrip-item--selected' : ''} ${isHighRisk ? 'framestrip-item--suspicious' : ''}`}
                    >
                      <div className="framestrip-item__thumb-wrap">
                        <img
                          src={frame.thumbnail}
                          alt={`Frame ${frame.frameIndex}`}
                          className="framestrip-item__thumb"
                        />
                        <span className={`framestrip-item__badge ${isHighRisk ? 'framestrip-item__badge--fake' : 'framestrip-item__badge--real'}`}>
                          {(frame.fakeProbability * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="framestrip-item__meta">
                        <span className="framestrip-item__num">F#{frame.frameIndex}</span>
                        <span className="framestrip-item__time">{frame.timestamp}s</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Compact Forensic Metrics & Parameters */}
        <div className="result-view__details-column">
          {/* Primary Assessment Header Card (Verdict + Circular Score) */}
          <div className="result-view__card result-view__assessment-card">
            <div className="result-view__assessment-left">
              <span className="eyebrow">Model Classification</span>
              <div className="result-view__verdict-wrapper">
                <VerdictBadge verdict={verdict} size="lg" />
              </div>
              <p className="result-view__verdict-explanation">
                {verdict === 'AUTHENTIC' && (isVideo
                  ? 'Temporal video consistency and facial features align with authentic recordings.'
                  : 'The visual features closely align with genuine facial images in the reference distribution.')}
                {verdict === 'DEEPFAKE' && (isVideo
                  ? 'High-confidence facial manipulation and inter-frame temporal anomalies detected.'
                  : 'High-probability synthetic artifacts and facial inconsistencies detected.')}
                {verdict === 'INCONCLUSIVE' && 'Not enough evidence either way. Verify by alternative forensic means.'}
              </p>
            </div>
            <div className="result-view__assessment-right">
              <ConfidenceMeter value={confidence} />
            </div>
          </div>

          {/* Key Metric Ribbon Grid */}
          <div className="result-view__metrics-ribbon">
            <div className="metric-pill">
              <span className="metric-pill__label">
                {isVideo ? 'Avg Fake Probability' : 'Fake Probability'}
              </span>
              <span className="metric-pill__value">
                {typeof fakeProbability === 'number' ? `${(fakeProbability * 100).toFixed(1)}%` : 'N/A'}
              </span>
            </div>

            {isVideo && (
              <div className="metric-pill">
                <span className="metric-pill__label">Peak Frame Anomaly</span>
                <span className="metric-pill__value metric-pill__value--rose">
                  {typeof peakProbability === 'number' ? `${(peakProbability * 100).toFixed(1)}%` : 'N/A'}
                </span>
              </div>
            )}

            {isVideo && temporalMetrics && (
              <>
                <div className="metric-pill">
                  <span className="metric-pill__label">Consistency Score</span>
                  <span className="metric-pill__value metric-pill__value--cerulean">
                    {temporalMetrics.consistencyScore}%
                  </span>
                </div>
                <div className="metric-pill">
                  <span className="metric-pill__label">Temporal Variance</span>
                  <span className="metric-pill__value">
                    {temporalMetrics.temporalVariance}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Face Detected Warning (If applicable) */}
          {!faceDetected && (
            <div className="result-view__warning-card" role="alert">
              <AlertTriangle className="result-view__warning-icon" size={16} />
              <div className="result-view__warning-body">
                <p className="result-view__warning-title">No Human Face Isolated</p>
                <p className="result-view__warning-text">
                  The face crop cascade did not isolate a facial region. Whole-frame fallback was utilized, placing the analysis outside the model&apos;s primary training bounds.
                </p>
              </div>
            </div>
          )}

          {/* Technical Metadata */}
          <div className="result-view__card result-view__meta-card">
            <div className="result-view__card-title">
              <Info size={14} />
              <span>Inspection Parameters</span>
            </div>
            <div className="result-view__meta-grid">
              <div className="meta-item">
                <span className="meta-item__label">Media Format</span>
                <span className="meta-item__value">{isVideo ? 'Video Stream' : 'Static Image'}</span>
              </div>
              <div className="meta-item">
                <span className="meta-item__label">Inference Latency</span>
                <span className="meta-item__value">{metadata.inferenceMs ? `${metadata.inferenceMs} ms` : 'N/A'}</span>
              </div>
              <div className="meta-item">
                <span className="meta-item__label">Frame Dimensions</span>
                <span className="meta-item__value">{metadata.width && metadata.height ? `${metadata.width} × ${metadata.height} px` : 'N/A'}</span>
              </div>
              {isVideo && (
                <>
                  <div className="meta-item">
                    <span className="meta-item__label">Duration</span>
                    <span className="meta-item__value">{metadata.duration ? `${metadata.duration}s` : 'N/A'}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-item__label">Video FPS</span>
                    <span className="meta-item__value">{metadata.fps ? `${metadata.fps} fps` : '30 fps'}</span>
                  </div>
                </>
              )}
              <div className="meta-item">
                <span className="meta-item__label">Model Checkpoint</span>
                <span className="meta-item__value">{metadata.modelVersion || 'effb0_v3b_artifact'}</span>
              </div>
              <div className="meta-item">
                <span className="meta-item__label">Inference Hardware</span>
                <span className="meta-item__value">{metadata.device?.toUpperCase() || 'CPU'}</span>
              </div>
              <div className="meta-item">
                <span className="meta-item__label">Face Detection</span>
                <span className="meta-item__value">{faceDetected ? 'Face Isolated' : 'Full Frame'}</span>
              </div>
              {result.socialPlatform && (
                <>
                  <div className="meta-item">
                    <span className="meta-item__label">Social Origin</span>
                    <span className="meta-item__value meta-item__value--social">
                      <Globe size={11} /> {result.socialPlatform}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-item__label">Compression Profile</span>
                    <span className="meta-item__value">{result.compressionProfile || 'Dynamic CDN Transcode'}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Limitations Notes Accordion */}
          {notes && notes.length > 0 && (
            <div className="result-view__card result-view__notes-card">
              <button
                type="button"
                className="result-view__notes-toggle"
                onClick={() => setNotesOpen(!notesOpen)}
                aria-expanded={notesOpen}
              >
                <div className="result-view__card-title">
                  <AlertTriangle size={14} />
                  <span>Limitations & Training Bounds</span>
                </div>
                {notesOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {notesOpen && (
                <ul className="result-view__notes-list">
                  {notes.map((note, index) => (
                    <li key={index} className="result-view__note-item">
                      {note}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Manipulation Source Attribution Panel */}
          <div className="result-view__card result-view__attribution-card">
            <div className="result-view__attribution-header">
              <div className="result-view__attribution-title-group">
                <Fingerprint size={16} className="text-cerulean" />
                <span className="eyebrow">Generative Architecture Attribution</span>
              </div>
              {attribution && attribution.status === 'ATTRIBUTED' && (
                <span className={`attribution-badge ${verdict === 'AUTHENTIC' ? 'attribution-badge--sensor' : 'attribution-badge--ai'}`}>
                  {attribution.modelFamily}
                </span>
              )}
              {attribution && attribution.status === 'INDETERMINATE' && (
                <span className="attribution-badge attribution-badge--indeterminate">
                  Indeterminate
                </span>
              )}
            </div>

            {attribution && (attribution.status === 'ATTRIBUTED' || attribution.status === 'INDETERMINATE') ? (
              <div className="result-view__attribution-body">
                {attribution.status === 'ATTRIBUTED' ? (
                  <div className="result-view__attribution-main">
                    <div className="attribution-target">
                      <span className="attribution-target__label">Identified Signature</span>
                      <h4 className="attribution-target__name">{attribution.detectedArchitecture}</h4>
                      <p className="attribution-target__desc">{attribution.description}</p>
                    </div>
                    {typeof attribution.confidence === 'number' && (
                      <div className="attribution-confidence-box">
                        <span className="attribution-confidence-box__score">{attribution.confidence}%</span>
                        <span className="attribution-confidence-box__label">Attribution Confidence</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="result-view__attribution-unavailable">
                    {attribution.description || 'Forensic confidence below threshold to attribute a specific generative architecture.'}
                  </p>
                )}

                {/* 2D-FFT Power Spectrum & Spectral Metrics */}
                {attribution.spectrumImage && (
                  <div className="result-view__attribution-spectrum-row">
                    <div className="attribution-spectrum-preview">
                      <img
                        src={attribution.spectrumImage}
                        alt="2D Fast Fourier Transform Residual Power Spectrum"
                        className="attribution-spectrum-img"
                      />
                      <span className="attribution-spectrum-caption">2D-FFT Power Spectrum</span>
                    </div>
                    <div className="attribution-spectrum-metrics">
                      <div className="spectrum-metric-item">
                        <span className="spectrum-metric-item__label">Periodic Peak Ratio</span>
                        <strong className="spectrum-metric-item__value">
                          {attribution.metrics?.spectralPeakRatio ?? '1.000'}x
                        </strong>
                        <span className="spectrum-metric-item__hint">Grid spike resonance</span>
                      </div>
                      <div className="spectrum-metric-item">
                        <span className="spectrum-metric-item__label">High-Freq Energy</span>
                        <strong className="spectrum-metric-item__value">
                          {attribution.metrics?.highFrequencyRatio ?? '0.350'}
                        </strong>
                        <span className="spectrum-metric-item__hint">Azimuthal power ratio</span>
                      </div>
                      <div className="spectrum-metric-item">
                        <span className="spectrum-metric-item__label">Boundary Variance</span>
                        <strong className="spectrum-metric-item__value">
                          {attribution.metrics?.boundaryVariance ?? '0.0'}
                        </strong>
                        <span className="spectrum-metric-item__hint">Laplacian perimeter gradient</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Comparative Architecture Probabilities */}
                {attribution.familyProbabilities && Object.keys(attribution.familyProbabilities).length > 0 && (
                  <div className="attribution-prob-breakdown">
                    <span className="attribution-prob-breakdown__title eyebrow">
                      Generative Architecture Probability Distribution
                    </span>
                    <div className="attribution-prob-bars">
                      {Object.entries(attribution.familyProbabilities).map(([fam, prob]) => {
                        const pct = Math.round(prob * 100);
                        return (
                          <div key={fam} className="attribution-prob-bar-row">
                            <span className="attribution-prob-bar-label">{fam}</span>
                            <div className="attribution-prob-bar-track">
                              <div
                                className={`attribution-prob-bar-fill ${
                                  attribution.status === 'INDETERMINATE'
                                    ? 'attribution-prob-bar-fill--indeterminate'
                                    : fam.includes('Diffusion')
                                    ? 'attribution-prob-bar-fill--diffusion'
                                    : fam.includes('GAN')
                                    ? 'attribution-prob-bar-fill--gan'
                                    : fam.includes('Swap')
                                    ? 'attribution-prob-bar-fill--swap'
                                    : 'attribution-prob-bar-fill--sensor'
                                }`}
                                style={{ width: `${Math.max(4, pct)}%` }}
                              />
                            </div>
                            <span className="attribution-prob-bar-val">{pct}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Forensic Architectural Fingerprints */}
                {attribution.fingerprintSignals && attribution.fingerprintSignals.length > 0 && (
                  <div className="attribution-signals">
                    <span className="attribution-signals__title eyebrow">Diagnostic Hardware / Model Markers</span>
                    <ul className="attribution-signals__list">
                      {attribution.fingerprintSignals.map((signal, sIdx) => (
                        <li key={sIdx} className="attribution-signals__item">
                          <span className="attribution-signals__dot" />
                          <span>{signal}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="result-view__attribution-body">
                <p className="result-view__attribution-unavailable">
                  Multi-generator spectral fingerprinting offline or uncalibrated for this input.
                </p>
              </div>
            )}
          </div>

          {/* Print-Only Keyframe Timeline Table for Video Dossiers */}
          {isVideo && frames.length > 0 && (
            <div className="result-view__card print-only">
              <div className="result-view__card-title">
                <Film size={14} />
                <span>Sampled Keyframe Timeline ({frames.length} Frames)</span>
              </div>
              <table className="print-keyframes-table">
                <thead>
                  <tr>
                    <th>Frame</th>
                    <th>Timestamp</th>
                    <th>Face Isolated</th>
                    <th>Fake Prob</th>
                    <th>Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {frames.map((fr) => (
                    <tr key={fr.frameIndex}>
                      <td>#{fr.frameIndex}</td>
                      <td>{fr.timestamp}s</td>
                      <td>{fr.faceDetected ? 'Yes' : 'No'}</td>
                      <td>{(fr.fakeProbability * 100).toFixed(1)}%</td>
                      <td>{fr.confidence}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
