/**
 * ============================================================
 * OSIS WEB GALLERY — SMOOTH SCROLL SYSTEM
 * ============================================================
 *
 * Library  : Lenis
 * API      : requestAnimationFrame
 *
 * Description:
 * This module initializes and manages smooth scrolling
 * behavior throughout the OSIS Web Gallery using the
 * Lenis smooth scrolling library.
 *
 * Core Responsibilities:
 * - Initialize the Lenis scrolling instance.
 * - Configure scroll duration and easing behavior.
 * - Define vertical scrolling and gesture directions.
 * - Configure mouse wheel and touch sensitivity.
 * - Synchronize Lenis with the browser animation frame loop.
 * - Maintain continuous smooth scrolling updates.
 *
 * ============================================================
 */


// ============================================================
// 01. LENIS INITIALIZATION AND CONFIGURATION
// ============================================================
// Creates a new Lenis instance to control the application's
// smooth scrolling behavior.
//
// Configures animation duration, easing function, scrolling
// direction, gesture handling, and input sensitivity.
//
// The configuration applies to both mouse wheel and
// touch-based scrolling interactions.

// 1. Setup Lenis
const lenis = new Lenis({
  duration: .8,   // Berapa lama animasi scroll bertahan (detik)
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Fungsi matematika biar "licin"
  direction: 'vertical', 
  gestureDirection: 'vertical',
  smoothWheel: true,
  wheelMultiplier: 1, 
  touchMultiplier: 2, // Biar swipe di HP lebih berasa mantul
});


// ============================================================
// 02. ANIMATION FRAME LOOP
// ============================================================
// Defines a recursive animation frame function to update
// the Lenis scrolling engine.
//
// Receives the browser's animation timestamp and passes it
// to lenis.raf() to synchronize scroll animations with
// the browser's rendering cycle.
//
// requestAnimationFrame() schedules the next animation frame,
// allowing the scrolling engine to update continuously.

// 2. Hubungkan Lenis dengan requestAnimationFrame (Logika Looping)
function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}


// ============================================================
// 03. ANIMATION LOOP ACTIVATION
// ============================================================
// Starts the animation frame loop by scheduling the initial
// call to the raf() function.
//
// Subsequent frames are scheduled recursively from within
// the raf() function to maintain continuous updates.

requestAnimationFrame(raf);