import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'framer-motion';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  X,
} from 'lucide-react';
import { CERTIFICATES_DATA } from '../../data/certificatesData';
import CertificateStage3D from '../CertificateStage3D';
import { getOrientedPreviewUrl } from '../three/certificateTextures';
import './CertificatesScene.css';

const YEAR_FILTERS = ['ALL', '2026', '2025'];

export default function CertificatesScene({ storyStateRef }) {
  const containerRef = useRef(null);
  const [yearFilter, setYearFilter] = useState('ALL');
  const [activeIndex, setActiveIndex] = useState(0);
  const [showSecondary, setShowSecondary] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalImageUrl, setModalImageUrl] = useState('');
  const lastScrollBucketRef = useRef(0);

  const filteredCerts = useMemo(() => {
    if (yearFilter === 'ALL') return CERTIFICATES_DATA;
    return CERTIFICATES_DATA.filter((item) => item.year === yearFilter);
  }, [yearFilter]);

  const safeIndex = Math.min(activeIndex, Math.max(0, filteredCerts.length - 1));
  const activeCert = filteredCerts[safeIndex] || CERTIFICATES_DATA[0];

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Advance certificate index cleanly as scroll crosses bucket boundaries
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (filteredCerts.length <= 1 || modalOpen) return;
    const clamped = Math.max(0, Math.min(0.999, (v - 0.06) / 0.86));
    const bucket = Math.min(
      filteredCerts.length - 1,
      Math.max(0, Math.floor(clamped * filteredCerts.length)),
    );
    if (bucket !== lastScrollBucketRef.current) {
      lastScrollBucketRef.current = bucket;
      setActiveIndex(bucket);
      setShowSecondary(false);
    }
  });

  // Sync active certificate tier color with global ThreeBackground Honor Crown
  useEffect(() => {
    if (storyStateRef?.current && activeCert) {
      storyStateRef.current.activeCertColor = activeCert.tierColor;
      storyStateRef.current.activeCertIndex = safeIndex;
    }
  }, [storyStateRef, activeCert, safeIndex]);

  // Load oriented HD image when Lightbox Modal opens or toggles photo
  useEffect(() => {
    if (!modalOpen || !activeCert) return undefined;
    const useSec = showSecondary && activeCert.secondaryImage;
    const src = useSec ? activeCert.secondaryImage : activeCert.image;
    const rot = useSec ? activeCert.secondaryRotateDeg : activeCert.rotateDeg;
    let alive = true;
    getOrientedPreviewUrl(src, rot, 1600).then((url) => {
      if (alive) setModalImageUrl(url);
    });
    return () => {
      alive = false;
    };
  }, [modalOpen, activeCert, showSecondary]);

  useEffect(() => {
    if (!modalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const handleFilterChange = (filter) => {
    setYearFilter(filter);
    setActiveIndex(0);
    setShowSecondary(false);
    lastScrollBucketRef.current = 0;
  };

  const handleSelectIndex = (idx) => {
    setActiveIndex(idx);
    setShowSecondary(false);
  };

  const handlePrev = () => {
    handleSelectIndex(
      (safeIndex - 1 + filteredCerts.length) % filteredCerts.length,
    );
  };

  const handleNext = () => {
    handleSelectIndex((safeIndex + 1) % filteredCerts.length);
  };

  const displayNum = String(safeIndex + 1).padStart(2, '0');
  const displayTotal = String(filteredCerts.length).padStart(2, '0');

  return (
    <section
      ref={containerRef}
      className="certificates-scene"
      id="certificates"
    >
      <div className="certificates-sticky">
        <div
          className="certificates-shell"
          style={{ '--cert-accent': activeCert.tierColor }}
        >
          {/* Header & Filter */}
          <div className="certificates-header">
            <div>
              <p className="certificates-kicker">05 // CREDENTIALS &amp; HONORS • 誉</p>
              <h2 className="certificates-heading">CERTIFICATES (2025–2026)</h2>
            </div>

            <div className="certificates-filters" role="group" aria-label="Filter year">
              {YEAR_FILTERS.map((year) => (
                <button
                  key={year}
                  type="button"
                  className={`cert-filter-btn ${yearFilter === year ? 'is-active' : ''}`}
                  onClick={() => handleFilterChange(year)}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>

          {/* 3D Orbital Stage + Kinetic Motion Graphics Info Panel */}
          <div className="certificates-main-grid">
            <div className="certificates-stage-card">
              <CertificateStage3D
                items={filteredCerts}
                activeIndex={safeIndex}
                showSecondary={showSecondary}
                onSelectIndex={handleSelectIndex}
                onInspectActive={() => setModalOpen(true)}
              />
            </div>

            <div className="certificates-info-card">
              <div className="cert-info-top">
                <div className="cert-counter-big">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={displayNum}
                      initial={{ y: 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -14, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      style={{ display: 'inline-block' }}
                    >
                      {displayNum}
                    </motion.span>
                  </AnimatePresence>
                  <span className="cert-counter-total">/ {displayTotal}</span>
                </div>

                <motion.span
                  key={activeCert.tier}
                  className="cert-tier-pill"
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.25 }}
                >
                  {activeCert.tier}
                </motion.span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCert.id}
                  className="cert-kinetic-block"
                  initial={{ opacity: 0, y: 12, clipPath: 'inset(0 0 18% 0)' }}
                  animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="cert-meta-row">
                    <span className="cert-year-tag">{activeCert.year}</span>
                    <span>{activeCert.category}</span>
                    <span>•</span>
                    <span>{activeCert.date}</span>
                  </div>

                  <h3 className="cert-title">{activeCert.title}</h3>
                  <p className="cert-issuer">{activeCert.issuer}</p>

                  <div className="cert-highlight-bar">
                    <Award size={15} strokeWidth={2} />
                    <span>{activeCert.highlight}</span>
                  </div>

                  <p className="cert-desc">{activeCert.description}</p>
                </motion.div>
              </AnimatePresence>

              <div className="cert-actions-row">
                <button
                  type="button"
                  className="cert-inspect-btn"
                  onClick={() => setModalOpen(true)}
                >
                  <Expand size={14} />
                  <span>Inspect HD</span>
                </button>

                {activeCert.secondaryImage && (
                  <button
                    type="button"
                    className="cert-toggle-photo-btn"
                    onClick={() => setShowSecondary((prev) => !prev)}
                  >
                    <Images size={14} />
                    <span>
                      {showSecondary
                        ? activeCert.primaryLabel
                        : activeCert.secondaryLabel}
                    </span>
                  </button>
                )}
              </div>

              <div className="cert-controls-bar">
                <div className="cert-nav-buttons">
                  <button
                    type="button"
                    className="cert-nav-btn"
                    onClick={handlePrev}
                    aria-label="Previous certificate"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="cert-nav-btn"
                    onClick={handleNext}
                    aria-label="Next certificate"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                <div className="cert-dots-strip" role="tablist" aria-label="Certificate dots">
                  {filteredCerts.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === safeIndex}
                      aria-label={item.title}
                      className={`cert-dot-btn ${idx === safeIndex ? 'is-active' : ''}`}
                      onClick={() => handleSelectIndex(idx)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* HD Lightbox Inspector Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            className="cert-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              className="cert-modal-dialog"
              initial={{ scale: 0.92, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 12, opacity: 0 }}
              transition={{ duration: 0.24 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={activeCert.title}
            >
              <div className="cert-modal-header">
                <div className="cert-modal-title-wrap">
                  <Award size={16} />
                  <span className="cert-modal-title">{activeCert.title}</span>
                </div>
                <button
                  type="button"
                  className="cert-modal-close"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close certificate preview"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="cert-modal-body">
                {modalImageUrl && (
                  <img
                    src={modalImageUrl}
                    alt={activeCert.title}
                    className="cert-modal-image"
                  />
                )}

                {activeCert.secondaryImage && (
                  <button
                    type="button"
                    className="cert-toggle-photo-btn"
                    onClick={() => setShowSecondary((prev) => !prev)}
                  >
                    <Images size={14} />
                    <span>
                      {showSecondary
                        ? `Lihat ${activeCert.primaryLabel}`
                        : `Lihat ${activeCert.secondaryLabel}`}
                    </span>
                  </button>
                )}

                <div className="cert-modal-meta">
                  <p className="cert-modal-meta-line">
                    <strong>Penyelenggara:</strong> {activeCert.issuer}
                  </p>
                  <p className="cert-modal-meta-line">
                    <strong>Tanggal / Nomor:</strong> {activeCert.date} •{' '}
                    {activeCert.certNumber}
                  </p>
                  <p className="cert-modal-meta-line">{activeCert.description}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
