import React from 'react';
import { Shield, AlertTriangle, Cpu, Layers, Film, Sparkles, CheckCircle2 } from 'lucide-react';
import './AboutPage.css';

export default function AboutPage({ health, status }) {
  return (
    <div className="about-page">
      <div className="about-page__header">
        <span className="eyebrow">Academic Research & Methodology</span>
        <h1 className="about-page__title display-heading">About & Limitations</h1>
        <p className="about-page__subtitle">
          TrueLens is an AI-powered media forensics platform developed as a university research project.
        </p>
      </div>

      <div className="about-page__content">
        {/* Mandatory Disclaimer Box */}
        <section className="about-section about-section--alert">
          <div className="about-alert">
            <AlertTriangle className="about-alert__icon" size={20} />
            <div className="about-alert__text">
              <h2 className="about-alert__title">Legal & Operational Disclaimer</h2>
              <p>
                TrueLens produces probabilistic model outputs based on convolutional pattern recognition. <strong>Results are not a legal determination</strong> and should never be used as singular evidence in judicial proceedings, disciplinary actions, or legal audits. Results must be cross-verified by qualified forensic examiners using independent techniques.
              </p>
            </div>
          </div>
        </section>

        {/* Model & Engine Status (Direct from GET /api/health) */}
        <section className="about-section">
          <div className="about-section__header">
            <Cpu size={18} className="about-section__icon" />
            <h2 className="section-title">Engine Architecture & Diagnostics</h2>
          </div>
          <div className="engine-card">
            <div className="engine-card__grid">
              <div className="engine-item">
                <span className="engine-item__label">Service Status</span>
                <span className={`engine-item__badge engine-item__badge--${status}`}>
                  {status === 'connected' ? 'Connected' : status === 'connecting' ? 'Connecting...' : 'Unavailable'}
                </span>
              </div>
              <div className="engine-item">
                <span className="engine-item__label">Model Loaded</span>
                <span className="engine-item__value">
                  {health ? (health.modelLoaded ? 'True' : 'False') : 'Not available'}
                </span>
              </div>
              <div className="engine-item">
                <span className="engine-item__label">Model Version</span>
                <span className="engine-item__value">
                  {health?.modelVersion || 'effb0_v3b_artifact'}
                </span>
              </div>
              <div className="engine-item">
                <span className="engine-item__label">Inference Hardware</span>
                <span className="engine-item__value">
                  {health?.device?.toUpperCase() || 'CPU'}
                </span>
              </div>
            </div>
            {health?.error && (
              <div className="engine-card__error">
                <strong>Engine Error:</strong> {health.error}
              </div>
            )}
          </div>
        </section>

        {/* Training Distribution */}
        <section className="about-section">
          <div className="about-section__header">
            <Layers size={18} className="about-section__icon" />
            <h2 className="section-title">Training Data Distribution</h2>
          </div>
          <div className="about-card">
            <p className="about-text">
              The detection model is built on an EfficientNet-B0 backbone trained specifically to differentiate between high-resolution authentic facial portraits and synthetic generator distributions:
            </p>
            <div className="distribution-grid">
              <div className="distribution-col">
                <h3 className="distribution-title distribution-title--cerulean">Real Sample Baseline</h3>
                <ul className="distribution-list">
                  <li><strong>Flickr-Faces-HQ (FFHQ):</strong> 70,000 high-quality PNG portraits with varied age, ethnicity, and lighting.</li>
                  <li><strong>CelebA-HQ:</strong> 30,000 high-resolution celebrity portraits from large-scale face attributes dataset.</li>
                </ul>
              </div>
              <div className="distribution-col">
                <h3 className="distribution-title distribution-title--rose">Synthetic Generators</h3>
                <ul className="distribution-list">
                  <li><strong>StyleGAN1 / 2 / 3:</strong> Alias-free generative adversarial network synthetic faces.</li>
                  <li><strong>Stable Diffusion:</strong> Latent diffusion model portrait generations.</li>
                  <li><strong>ProjectedGAN:</strong> Multi-scale projected discriminator syntheses.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Known Limitations */}
        <section className="about-section">
          <div className="about-section__header">
            <Shield size={18} className="about-section__icon" />
            <h2 className="section-title">Critical Limitations</h2>
          </div>
          <div className="about-card limitations-card">
            <ul className="limitations-list">
              <li>
                <strong>Camera Artifacts & Mobile Diversity:</strong> Because training sets heavily utilized curated studio and high-resolution web portraits, real mobile phone photos with lens flare, ISO sensor noise, or optical distortion can occasionally be misjudged.
              </li>
              <li>
                <strong>Inconclusive Verdicts:</strong> When model confidence falls between the decision bounds (0.35 to 0.99), the system issues an <em>INCONCLUSIVE</em> verdict. This means: <em>Not enough evidence either way. Verify by other means.</em>
              </li>
              <li>
                <strong>Facial Cascades Required:</strong> The pipeline expects a human face. When OpenCV Haar cascades fail to detect a face, the entire image is resized and analyzed without cropping, placing it outside the primary training distribution.
              </li>
              <li>
                <strong>Grad-CAM Interpretation:</strong> The Gradient-weighted Class Activation Mapping displays spatial feature maps that exerted mathematical leverage on the classification head. It is an explainability heuristic, not absolute proof of localized manipulation.
              </li>
            </ul>
          </div>
        </section>

        {/* Roadmap / Coming Soon */}
        <section className="about-section">
          <div className="about-section__header">
            <Sparkles size={18} className="about-section__icon" />
            <h2 className="section-title">Pipeline Roadmap</h2>
          </div>
          <div className="roadmap-grid">
            <div className="roadmap-card roadmap-card--active">
              <div className="roadmap-card__badge roadmap-card__badge--active">Operational</div>
              <div className="roadmap-card__header">
                <Film size={20} className="roadmap-card__icon--active" />
                <h3>Temporal Video Analysis</h3>
              </div>
              <p>
                Sequential keyframe extraction, facial alignment, inter-frame temporal variance analysis, and Grad-CAM activation mapping across video streams.
              </p>
            </div>

            <div className="roadmap-card">
              <div className="roadmap-card__badge roadmap-card__badge--active">Operational</div>
              <div className="roadmap-card__header">
                <Sparkles size={20} />
                <h3>Source Attribution Classifier</h3>
              </div>
              <p>
                Multi-class 2D-FFT and high-frequency residual analysis to isolate generator architectures: distinguishing between Latent Diffusion, StyleGAN variations, neural face-swaps, and authentic optical camera sensors.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
