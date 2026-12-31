/**
 * ============================================================
 * OSIS WEB GALLERY — SMOOTH SCROLL AND NAVIGATION SYSTEM
 * ============================================================
 *
 * Library  : Lenis
 * API      : requestAnimationFrame
 * Features : Smooth Scrolling, Section Navigation
 *
 * Description:
 * This module manages the application's smooth scrolling
 * behavior and section-based navigation using the Lenis
 * smooth scrolling library.
 *
 * Core Responsibilities:
 * - Initialize and configure the Lenis scrolling instance.
 * - Manage continuous scroll animation updates.
 * - Synchronize scrolling with the browser animation frame loop.
 * - Initialize navigation elements and section references.
 * - Implement smooth scrolling through navigation menu items.
 * - Handle dropdown navigation interactions.
 * - Navigate to specific gallery sections using the hero button.
 * - Configure scroll duration and positional offsets.
 *
 * ============================================================
 */


// ============================================================
// 01. LENIS INITIALIZATION AND CONFIGURATION
// ============================================================
// Creates a new Lenis instance to manage the application's
// smooth scrolling behavior.
//
// Configures animation duration, easing behavior, scrolling
// direction, gesture handling, and input sensitivity.
//
// These settings determine how scrolling behaves when users
// interact with the mouse wheel or touch input.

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
// 02. CONTINUOUS ANIMATION FRAME LOOP
// ============================================================
// Defines a recursive animation function that updates
// the Lenis scrolling engine on every animation frame.
//
// Receives the browser animation timestamp and passes it
// to lenis.raf() to synchronize scrolling animations
// with the browser rendering cycle.
//
// requestAnimationFrame() schedules the next update,
// maintaining continuous scroll animation processing.

// 2. Hubungkan Lenis dengan requestAnimationFrame (Logika Looping)
function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}


// ============================================================
// 03. ANIMATION LOOP ACTIVATION
// ============================================================
// Starts the animation frame loop by scheduling the
// initial execution of the raf() function.
//
// Subsequent animation frames are requested recursively
// from within the raf() function.

requestAnimationFrame(raf);


// ============================================================
// 04. NAVIGATION ELEMENT INITIALIZATION
// ============================================================
// Retrieves the navigation menu items, dropdown elements,
// hero button, and main gallery section references.
//
// These DOM elements are used as scroll targets and
// interaction triggers for section-based navigation.

// asset
let list1 = document.querySelector(`#list1`);
let list2 = document.querySelector(`#list2`);
let list3 = document.querySelector(`#list3`);
let dropdown1 = document.querySelector(`#dropdown1`);
let dropdown2 = document.querySelector(`#dropdown2`);
let dropdown3 = document.querySelector(`#dropdown3`);
let heroButton = document.querySelector(`#hero-button`);

let main = document.querySelector(`.main`);
let main2 = document.querySelector(`.main2`);


// ============================================================
// 05. PRIMARY NAVIGATION SCROLL CONTROLS
// ============================================================
// Registers click event listeners on the primary navigation
// menu items.
//
// Each listener uses lenis.scrollTo() to smoothly navigate
// to the corresponding page position or gallery section.
//
// A duration of 1.5 seconds is applied to each navigation
// animation. Section-based navigation also uses an offset
// to adjust the final scroll position.


// ------------------------------------------------------------
// 05.1. NAVIGATION ITEM 1
// ------------------------------------------------------------
// Scrolls smoothly to the top of the page when the first
// navigation item is clicked.

list1.addEventListener(`click`, () => {
    lenis.scrollTo(0, { duration: 1.5 });
});


// ------------------------------------------------------------
// 05.2. NAVIGATION ITEM 2
// ------------------------------------------------------------
// Scrolls smoothly to the main section when the second
// navigation item is clicked.
//
// An offset of -150 adjusts the final scroll position.

list2.addEventListener(`click`, () => {
    lenis.scrollTo(main, { duration: 1.5, offset: -150 });
});


// ------------------------------------------------------------
// 05.3. NAVIGATION ITEM 3
// ------------------------------------------------------------
// Scrolls smoothly to the main2 section when the third
// navigation item is clicked.
//
// An offset of -150 adjusts the final scroll position.

list3.addEventListener(`click`, () => {
    lenis.scrollTo(main2, { duration: 1.5, offset: -150 });
});


// ============================================================
// 06. DROPDOWN NAVIGATION SCROLL CONTROLS
// ============================================================
// Registers click event listeners on the dropdown menu items.
//
// Each dropdown item performs the same navigation behavior
// as its corresponding primary navigation item.
//
// Uses Lenis to animate scrolling to the requested
// page position or section.


// ------------------------------------------------------------
// 06.1. DROPDOWN ITEM 1
// ------------------------------------------------------------
// Scrolls smoothly to the top of the page when the first
// dropdown item is clicked.

dropdown1.addEventListener(`click`, () => {
    lenis.scrollTo(0, { duration: 1.5 });
});


// ------------------------------------------------------------
// 06.2. DROPDOWN ITEM 2
// ------------------------------------------------------------
// Scrolls smoothly to the main section when the second
// dropdown item is clicked.
//
// Applies a -150 offset to adjust the final scroll position.

dropdown2.addEventListener(`click`, () => {
    lenis.scrollTo(main, { duration: 1.5, offset: -150 });
});


// ------------------------------------------------------------
// 06.3. DROPDOWN ITEM 3
// ------------------------------------------------------------
// Scrolls smoothly to the main2 section when the third
// dropdown item is clicked.
//
// Applies a -150 offset to adjust the final scroll position.

dropdown3.addEventListener(`click`, () => {
    lenis.scrollTo(main2, { duration: 1.5, offset: -150 });
});


// ============================================================
// 07. HERO BUTTON NAVIGATION
// ============================================================
// Registers a click event listener on the hero button.
//
// When activated, smoothly navigates the user to the main2
// section using Lenis with a 1.5-second animation duration
// and a -150 positional offset.

heroButton.addEventListener(`click`, () => {
    lenis.scrollTo(main2, { duration: 1.5, offset: -150 });
});