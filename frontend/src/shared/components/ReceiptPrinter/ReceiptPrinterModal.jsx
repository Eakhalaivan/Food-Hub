import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Printer,
  Sparkles,
  CheckCircle2,
  Volume2,
  VolumeX,
  RefreshCw,
  Download,
  X,
  FileText,
  Check,
  Zap,
} from "lucide-react";
import { normalizeReceiptData } from "./receiptCalculations";
import "./ReceiptPrinterModal.css";

const ReceiptPrinterModal = ({
  isOpen,
  onClose,
  order,
  autoStart = true,
}) => {
  // Animation states: "idle" | "printing" | "cutting" | "complete"
  const [printState, setPrintState] = useState("idle");
  const [feedProgress, setFeedProgress] = useState(0); // 0 to 100
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [copiedId, setCopiedId] = useState(false);
  const [paperTorn, setPaperTorn] = useState(false);

  const audioCtxRef = useRef(null);
  const stepperIntervalRef = useRef(null);
  const animationFrameRef = useRef(null);
  const viewportRef = useRef(null);

  // Normalize order & invoice data safely with guaranteed non-NaN numbers
  const {
    invNumber,
    formattedDate,
    restaurantName,
    restaurantAddress,
    customerName,
    deliveryAddress,
    items,
    subtotal,
    discount,
    deliveryFee,
    gst,
    grandTotal,
    paymentMethod,
    txnId,
  } = useMemo(() => normalizeReceiptData(order), [order]);

  // Sound Synthesizers via native Web Audio API
  const playStepperTick = () => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(95, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.035);

      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.035);
    } catch {
      // Audio is non-critical
    }
  };

  const playCutSound = () => {
    if (!soundEnabled) return;
    try {
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "square";
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.09);

      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {
      // Audio is non-critical
    }
  };

  // Start Printer Workflow
  const startPrinting = () => {
    setPrintState("printing");
    setFeedProgress(0);
    setPaperTorn(false);

    // Reset viewport scroll to top when starting print
    if (viewportRef.current) {
      viewportRef.current.scrollTop = 0;
    }

    let progress = 0;
    const duration = 2400; // 2.4s realistic stepper feed
    const startTime = performance.now();

    // Rhythmic mechanical stepper pulses
    if (stepperIntervalRef.current) clearInterval(stepperIntervalRef.current);
    stepperIntervalRef.current = setInterval(() => {
      playStepperTick();
    }, 110);

    const step = (now) => {
      const elapsed = now - startTime;
      progress = Math.min(100, (elapsed / duration) * 100);
      setFeedProgress(progress);

      // Auto-follow paper extrusion so bottom printing line is always visible
      if (viewportRef.current) {
        const vp = viewportRef.current;
        const maxScroll = vp.scrollHeight - vp.clientHeight;
        if (maxScroll > 0) {
          vp.scrollTop = maxScroll * (progress / 100);
        }
      }

      if (progress < 100) {
        animationFrameRef.current = requestAnimationFrame(step);
      } else {
        // Printing done -> scissor cut phase
        clearInterval(stepperIntervalRef.current);
        setPrintState("cutting");
        playCutSound();

        if (viewportRef.current) {
          viewportRef.current.scrollTo({
            top: viewportRef.current.scrollHeight,
            behavior: "smooth",
          });
        }

        setTimeout(() => {
          setPrintState("complete");
          if (viewportRef.current) {
            viewportRef.current.scrollTo({
              top: viewportRef.current.scrollHeight,
              behavior: "smooth",
            });
          }
        }, 350);
      }
    };

    animationFrameRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    if (isOpen) {
      if (viewportRef.current) {
        viewportRef.current.scrollTop = 0;
      }
      if (autoStart) {
        const timer = setTimeout(() => {
          startPrinting();
        }, 250);
        return () => clearTimeout(timer);
      } else {
        setPrintState("idle");
        setFeedProgress(0);
      }
    } else {
      if (stepperIntervalRef.current) clearInterval(stepperIntervalRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      setPrintState("idle");
      setFeedProgress(0);
    }

    return () => {
      if (stepperIntervalRef.current) clearInterval(stepperIntervalRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isOpen, autoStart]);

  if (!isOpen) return null;

  const handleCopyId = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(invNumber);
    }
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleSystemPrint = () => {
    window.print();
  };

  return (
    <div className="receipt-modal-backdrop" onClick={onClose}>
      <div
        className="receipt-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="printer-dialog-title"
      >
        {/* ======================================================== */}
        {/* TOP CONTROLS & MACHINE STATUS BAR                        */}
        {/* ======================================================== */}
        <div className="printer-top-bar">
          <div className="machine-branding">
            <span className="printer-brand-icon">🖨️</span>
            <div>
              <strong id="printer-dialog-title">FoodHub Cloud-POS 80mm</strong>
              <small>Thermal Direct Line Printing</small>
            </div>
          </div>

          <div className="top-actions-cluster">
            {/* Audio Mute/Unmute Pill */}
            <button
              type="button"
              className={`btn-sound-toggle ${soundEnabled ? "sound-on" : ""}`}
              onClick={() => setSoundEnabled((prev) => !prev)}
              title={soundEnabled ? "Mute Mechanical Printer Audio" : "Enable Stepper Audio"}
            >
              {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
              <span>{soundEnabled ? "Audio ON" : "Muted"}</span>
            </button>

            {/* Close Button */}
            <button
              type="button"
              className="btn-printer-close"
              onClick={onClose}
              title="Close Printer Simulation"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* THE PHYSICAL PRINTER MACHINE CASING                      */}
        {/* ======================================================== */}
        <div className={`thermal-printer-unit ${printState === "printing" ? "is-jittering" : ""}`}>
          {/* Printer Top Bezel Faceplate */}
          <div className="printer-faceplate">
            {/* LED Status Indicators */}
            <div className="printer-led-group">
              <div className="led-item">
                <span className="led-bulb power-led" />
                <span className="led-label">PWR</span>
              </div>
              <div className="led-item">
                <span
                  className={`led-bulb status-led ${
                    printState === "printing"
                      ? "printing-amber"
                      : printState === "complete"
                      ? "ready-green"
                      : "idle-blue"
                  }`}
                />
                <span className="led-label">
                  {printState === "printing" ? "BUSY" : printState === "complete" ? "OK" : "RDY"}
                </span>
              </div>
              <div className="led-item">
                <span className={`led-bulb feed-led ${printState === "printing" ? "feed-active" : ""}`} />
                <span className="led-label">FEED</span>
              </div>
            </div>

            {/* Status LCD Display */}
            <div className="printer-mini-lcd">
              <div className="lcd-content">
                {printState === "idle" && <span className="lcd-text">READY • PRESS FEED</span>}
                {printState === "printing" && (
                  <span className="lcd-text printing-pulse">
                    FEEDING PAPER {Math.round(feedProgress)}%...
                  </span>
                )}
                {printState === "cutting" && <span className="lcd-text">✂️ CUTTING PAPER...</span>}
                {printState === "complete" && <span className="lcd-text done-glow">✓ PRINT COMPLETE</span>}
              </div>
            </div>

            {/* Hardware Manual Feed Button */}
            <button
              type="button"
              className="btn-hardware-feed"
              onClick={startPrinting}
              disabled={printState === "printing"}
              title="Trigger Paper Feed"
            >
              <RefreshCw size={11} className={printState === "printing" ? "spin-icon" : ""} />
              <span>FEED</span>
            </button>
          </div>

          {/* THE PAPER DISPATCH MOUTH (SLOT) */}
          <div className="paper-ejection-slot">
            <div className="slot-dark-cavity">
              <div className="roller-bar left" />
              <div className="roller-bar right" />
            </div>

            {/* Laser Scissor Cut Flash Line */}
            {printState === "cutting" && <div className="cut-laser-flash" />}

            {/* Sparkles on Completion */}
            {printState === "complete" && !paperTorn && (
              <div className="completion-sparkles-burst">
                <span className="sparkle-particle p1">✨</span>
                <span className="sparkle-particle p2">🎉</span>
                <span className="sparkle-particle p3">✨</span>
              </div>
            )}
          </div>

          {/* ======================================================== */}
          {/* THE THERMAL RECEIPT PAPER                                */}
          {/* ======================================================== */}
          <div className="paper-feed-viewport" ref={viewportRef}>
            <div
              className={`thermal-receipt-paper ${paperTorn ? "is-torn-away" : ""} ${
                printState === "complete" ? "cut-released" : ""
              }`}
              style={{
                // Smooth line-by-line paper extrusion
                clipPath: `inset(0 0 ${100 - feedProgress}% 0)`,
                transform:
                  printState === "complete"
                    ? "translateY(8px)"
                    : printState === "cutting"
                    ? "translateY(3px)"
                    : "translateY(0)",
              }}
            >
              {/* Scanline Thermal Printhead Line (glides over paper) */}
              {printState === "printing" && (
                <div
                  className="thermal-printhead-beam"
                  style={{ top: `${feedProgress}%` }}
                />
              )}

              {/* Perforation Cut Mark at Top */}
              <div className="receipt-perforation-edge top" />

              {/* RECEIPT HEADER */}
              <div className="receipt-content-body">
                <div className="receipt-brand-header">
                  <div className="receipt-logo-ascii">
                    <span className="chef-hat-mono">╔═══════════════════════════════╗</span>
                    <span className="chef-hat-mono">║       🍔  FOODHUB  🍔        ║</span>
                    <span className="chef-hat-mono">║   Good Food. Good Mood. Live  ║</span>
                    <span className="chef-hat-mono">╚═══════════════════════════════╝</span>
                  </div>
                  <h3 className="receipt-kitchen-title">{restaurantName}</h3>
                  <p className="receipt-address-mono">{restaurantAddress}</p>
                  <p className="receipt-gst-mono">GSTIN: 33AAACF2491K1Z8 | FSSAI: 11223344556677</p>
                </div>

                <div className="receipt-divider-dash">- - - - - - - - - - - - - - - - - - - - - -</div>

                {/* META INFO */}
                <div className="receipt-meta-grid">
                  <div className="meta-line">
                    <span className="label">RECEIPT #:</span>
                    <strong className="value">{invNumber}</strong>
                  </div>
                  <div className="meta-line">
                    <span className="label">DATE/TIME:</span>
                    <span className="value">{formattedDate}</span>
                  </div>
                  <div className="meta-line">
                    <span className="label">DINER:</span>
                    <span className="value">{customerName}</span>
                  </div>
                  <div className="meta-line">
                    <span className="label">DELIVERY:</span>
                    <span className="value address-truncate">{deliveryAddress}</span>
                  </div>
                </div>

                <div className="receipt-divider-dash">============================================</div>

                {/* ITEMS TABLE */}
                <div className="receipt-items-table">
                  <div className="table-header-mono">
                    <span className="col-qty">QTY</span>
                    <span className="col-desc">ITEM DESCRIPTION</span>
                    <span className="col-amt">AMT (₹)</span>
                  </div>
                  <div className="receipt-divider-dots">............................................</div>

                  {items.map((it, i) => (
                    <div key={i} className="item-row-mono">
                      <span className="col-qty">{it.quantity}x</span>
                      <span className="col-desc">{it.name}</span>
                      <span className="col-amt">{it.total.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="receipt-divider-dash">============================================</div>

                {/* BREAKDOWN & TOTALS */}
                <div className="receipt-totals-block">
                  <div className="total-row-mono">
                    <span>SUBTOTAL</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>

                  {discount > 0 && (
                    <div className="total-row-mono discount">
                      <span>VOUCHER DISCOUNT</span>
                      <span>-₹{discount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="total-row-mono">
                    <span>EXPRESS DELIVERY</span>
                    <span>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toFixed(2)}`}</span>
                  </div>

                  <div className="total-row-mono">
                    <span>GST (CGST 2.5% + SGST 2.5%)</span>
                    <span>₹{gst.toFixed(2)}</span>
                  </div>

                  <div className="receipt-divider-dots">--------------------------------------------</div>

                  <div className="total-row-mono grand-total-line">
                    <strong className="grand-total-label">TOTAL PAID</strong>
                    <strong className="grand-total-amount">₹{grandTotal.toFixed(2)}</strong>
                  </div>
                </div>

                <div className="receipt-divider-dash">============================================</div>

                {/* PAYMENT VERIFICATION */}
                <div className="receipt-payment-info">
                  <div className="pay-line">
                    <span>PAY METHOD:</span>
                    <strong>{paymentMethod}</strong>
                  </div>
                  <div className="pay-line">
                    <span>TXN REF:</span>
                    <code>{txnId}</code>
                  </div>
                  <div className="pay-line">
                    <span>STATUS:</span>
                    <span className="paid-stamp">[PAID &amp; VERIFIED]</span>
                  </div>
                </div>

                {/* THERMAL BARCODE & QR CODE SIMULATION */}
                <div className="receipt-barcode-wrap">
                  <div className="simulated-barcode">
                    <div className="barcode-bars">
                      <span className="b w2" /><span className="b w1" /><span className="b w3" /><span className="b w1" /><span className="b w2" /><span className="b w4" /><span className="b w1" /><span className="b w2" /><span className="b w1" /><span className="b w3" /><span className="b w2" /><span className="b w1" /><span className="b w4" /><span className="b w2" /><span className="b w1" /><span className="b w3" /><span className="b w1" /><span className="b w2" /><span className="b w4" /><span className="b w1" /><span className="b w2" /><span className="b w3" /><span className="b w1" /><span className="b w2" /><span className="b w4" /><span className="b w1" /><span className="b w2" />
                    </div>
                    <span className="barcode-digits">*{invNumber}*</span>
                  </div>

                  <div className="receipt-footer-tag">
                    <p className="cheers-msg">*** THANK YOU FOR ORDERING ***</p>
                    <p className="support-phone">Helpline: +91 70106 38522 • foodhub.com</p>
                    <p className="eco-friendly">Thermal paper 100% BPA-Free &amp; Recyclable</p>
                  </div>
                </div>

                {/* SERRATED TEAR NOTCH AT BOTTOM */}
                <div className="receipt-perforation-edge bottom" />
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* INTERACTIVE ACTION DOCK                                  */}
        {/* ======================================================== */}
        <div className="printer-dock-actions">
          <div className="dock-left-hint">
            {printState === "printing" && (
              <span className="status-hint printing">
                <span className="spinner-gear" /> Printing in progress...
              </span>
            )}
            {printState === "cutting" && (
              <span className="status-hint cutting">✂️ Trimming receipt...</span>
            )}
            {printState === "complete" && (
              <span className="status-hint complete">
                <CheckCircle2 size={15} className="text-green" /> Paper ready! Tear or save below.
              </span>
            )}
            {printState === "idle" && (
              <span className="status-hint">Click &apos;Feed &amp; Print&apos; to trigger thermal feed.</span>
            )}
          </div>

          <div className="dock-buttons-row">
            {/* Copy Reference */}
            <button
              type="button"
              className="btn-dock-action secondary"
              onClick={handleCopyId}
              title="Copy Invoice ID"
            >
              {copiedId ? <Check size={14} className="text-green" /> : <FileText size={14} />}
              <span>{copiedId ? "Copied" : "Copy ID"}</span>
            </button>

            {/* Reprint Button */}
            <button
              type="button"
              className="btn-dock-action secondary"
              onClick={startPrinting}
              disabled={printState === "printing"}
              title="Run paper-feeding animation again"
            >
              <RefreshCw size={14} className={printState === "printing" ? "spin-icon" : ""} />
              <span>Reprint</span>
            </button>

            {/* System Print */}
            <button
              type="button"
              className="btn-dock-action secondary"
              onClick={handleSystemPrint}
              title="Open System Print Dialog"
            >
              <Printer size={14} />
              <span>System Print</span>
            </button>

            {/* Tear Away Receipt Button */}
            <button
              type="button"
              className={`btn-dock-action primary ${printState === "complete" ? "glow-ready" : ""}`}
              onClick={() => {
                setPaperTorn(true);
                setTimeout(() => {
                  onClose();
                }, 450);
              }}
            >
              <Sparkles size={14} />
              <span>Tear &amp; Keep Receipt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceiptPrinterModal;
