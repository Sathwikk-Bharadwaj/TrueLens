import { useNavigate } from 'react-router-dom';
import { ArrowRight, Upload, Cpu, FileCheck } from 'lucide-react';
import heroPortrait from '../assets/hero-portrait.png';
import './HomePage.css';

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero__content">
          <div className="hero__left">
            <span className="eyebrow">AI Media Forensics Platform</span>
            <h1 className="hero__headline display-heading">
              <span className="hero__line hero__line--cerulean">See What The</span>
              <span className="hero__line hero__line--rose">Human Eye Misses</span>
            </h1>
            <p className="hero__subtitle">
              Upload images or video clips. Detect AI-generated faces and deepfake manipulations with Grad-CAM & temporal consistency analysis.
            </p>
            <button
              className="hero__cta"
              onClick={() => navigate('/analyze')}
              aria-label="Start analyzing media"
            >
              <span className="hero__cta-icon">
                <ArrowRight size={20} />
              </span>
              <span className="hero__cta-label eyebrow">Explore</span>
            </button>
          </div>
          <div className="hero__right" aria-hidden="true">
            <div className="hero__portrait-wrapper">
              <div className="hero__portrait-glow hero__portrait-glow--cerulean" />
              <div className="hero__portrait-glow hero__portrait-glow--rose" />
              <div className="hero__portrait-frame">
                <img
                  src={heroPortrait}
                  alt="AI Media Forensics Biometric Profile"
                  className="hero__portrait-img"
                />
                {/* Tech HUD corner accents */}
                <div className="hero__hud-bracket hero__hud-bracket--tl" />
                <div className="hero__hud-bracket hero__hud-bracket--tr" />
                <div className="hero__hud-bracket hero__hud-bracket--bl" />
                <div className="hero__hud-bracket hero__hud-bracket--br" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <h2 className="section-title how-it-works__title">How It Works</h2>
        <div className="how-it-works__steps">
          <div className="step">
            <div className="step__icon">
              <Upload size={24} />
            </div>
            <div className="step__number eyebrow">01</div>
            <h3 className="step__title">Upload</h3>
            <p className="step__desc">
              Submit digital media — face photos (PNG, JPG, WEBP) or video clips (MP4, MOV, WEBM).
            </p>
          </div>
          <div className="step__connector" aria-hidden="true" />
          <div className="step">
            <div className="step__icon step__icon--rose">
              <Cpu size={24} />
            </div>
            <div className="step__number eyebrow">02</div>
            <h3 className="step__title">Analyze</h3>
            <p className="step__desc">
              The model extracts keyframes, isolates facial features, and scores spatial and temporal artifacts.
            </p>
          </div>
          <div className="step__connector" aria-hidden="true" />
          <div className="step">
            <div className="step__icon">
              <FileCheck size={24} />
            </div>
            <div className="step__number eyebrow">03</div>
            <h3 className="step__title">Review</h3>
            <p className="step__desc">
              Inspect the classification verdict, frame filmstrip, and Grad-CAM neural attention heatmaps.
            </p>
          </div>
        </div>
      </section>

      {/* Capabilities note */}
      <section className="capabilities">
        <div className="capabilities__grid">
          <div className="capability">
            <h4 className="capability__title">Image Analysis</h4>
            <p className="capability__status capability__status--active">Available</p>
            <p className="capability__desc">Single-frame face images analyzed with EfficientNet-B0 and Grad-CAM</p>
          </div>
          <div className="capability capability--active-highlight">
            <h4 className="capability__title">Video Analysis</h4>
            <p className="capability__status capability__status--active">Available</p>
            <p className="capability__desc">Frame-by-frame video deepfake detection & temporal variance inspection</p>
          </div>
          <div className="capability capability--active-highlight">
            <h4 className="capability__title">Source Attribution</h4>
            <p className="capability__status capability__status--active">Available</p>
            <p className="capability__desc">Multi-generator spectral fingerprinting (GAN, Latent Diffusion, Face-Swap, Optical Sensor)</p>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="home-disclaimer">
        <p className="home-disclaimer__text">
          TrueLens is an experimental university research project. Model predictions should not be treated as definitive proof of authenticity or manipulation. Results are not a legal determination.
        </p>
      </section>
    </div>
  );
}
