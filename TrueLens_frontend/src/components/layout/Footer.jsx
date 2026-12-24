import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer no-print">
      <div className="footer__inner">
        <p className="footer__disclaimer">
          Experimental model. Results are not a legal determination.
        </p>
        <p className="footer__copy">
          TrueLens — AI Media Forensics · University Project
        </p>
      </div>
    </footer>
  );
}
