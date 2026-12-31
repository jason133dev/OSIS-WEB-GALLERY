/**
 * ============================================================
 * OSIS WEB GALLERY — LIGHTBOX AND DOWNLOAD SYSTEM
 * ============================================================
 *
 * Platform : JavaScript (DOM API)
 * Features : Image Preview, File Download, Browser History
 *
 * Description:
 * This module manages gallery image interactions, including
 * image previews, original image downloads, lightbox controls,
 * and browser navigation behavior.
 *
 * Core Responsibilities:
 * - Initialize and manage lightbox interface elements.
 * - Display selected gallery images in a preview overlay.
 * - Display image metadata, including title and date.
 * - Retrieve original image files through the download API.
 * - Process Base64-encoded file responses.
 * - Manage download loading, success, and error states.
 * - Handle lightbox dismissal through user interactions.
 * - Synchronize lightbox visibility with browser history.
 * - Prevent the default context menu on image elements.
 * - Handle device orientation changes.
 * - Display application ownership information in the console.
 *
 * ============================================================
 */


// ============================================================
// 01. DOM ELEMENT INITIALIZATION
// ============================================================
// Retrieves the DOM elements required by the gallery,
// lightbox preview, download interface, and notification system.
//
// These references are used throughout the module to update
// interface elements and respond to user interactions.

// asset
let koleksi = document.querySelector(`.koleksi`);
let lightbox = document.querySelector(`.lightbox`);
let preview = lightbox.querySelector(`img`);
let download = document.querySelector(`.download`);
let iconDownload = document.querySelector(`#icon-download`);
let loader = document.querySelector(`.loader`);
let checkMark = document.querySelector(`.check-mark`);
let dataSet = document.querySelector(`#dataset`);
let downloadDefender = document.querySelector(`.download-defender`);
let system = document.querySelector(`.system`);
let mainTextSystem = document.querySelector(`#main-text-system`);
let textSystem1 = document.querySelector(`#text-system1`);
let textSystem2 = document.querySelector(`#text-system2`);
let systemBtn = document.querySelector(`#system-button`);
let downloadNotif = document.querySelector(`.download-notif`);


// ============================================================
// 02. DOWNLOAD REQUEST GUARD
// ============================================================
// Initializes a boolean flag used to prevent multiple
// download operations from running simultaneously.
//
// The flag indicates whether a download operation
// is currently being processed.

// guard
let guard = false;


// ============================================================
// 03. GLOBAL CLICK EVENT AND LIGHTBOX MANAGEMENT
// ============================================================
// Registers a document-level click event listener to handle
// gallery image interactions and lightbox operations.
//
// This listener manages image previews, download requests,
// system reload actions, and lightbox dismissal.


// lightbox logic
document.addEventListener(`click`, (e) => {
    download.style.display = `flex`;


    // --------------------------------------------------------
    // 03.1. IMAGE METADATA RETRIEVAL
    // --------------------------------------------------------
    // Retrieves image metadata from the clicked element's
    // dataset properties.
//
// The extracted information includes the image title,
// creation date, and original download URL.

    // metadata
    let metaDataJudul = e.target.dataset.judul;
    let metaDataTanggal = e.target.dataset.tanggal;
    let metaDataDownload = e.target.dataset.download;


    // --------------------------------------------------------
    // 03.2. IMAGE PREVIEW ACTIVATION
    // --------------------------------------------------------
    // Checks whether the clicked element contains the
    // "klikOn" class to identify a gallery image.
//
// When matched, prepares the selected image and its
// metadata for display inside the lightbox.

    // logic preview
    if (e.target.classList.contains(`klikOn`)) {

        // Resets the existing preview source before assigning
        // the URL of the newly selected gallery image.

        // preview
        preview.src = ``;
        let linkPreview = e.target.src;


        // Stores the selected image's original download URL
        // in the download element's dataset.

        // buat download
        download.dataset.download = metaDataDownload;


        // Generates HTML markup containing the selected
        // image title and creation date.

        let metaHtml = `
            <p id="dataset">${metaDataJudul} <br>
                <span class="date2">${metaDataTanggal}</span>
            </p>
        `;


        // Assigns the selected gallery image URL
        // to the lightbox preview element.

        preview.src = linkPreview;


        // ----------------------------------------------------
        // 03.3. LIGHTBOX DISPLAY AFTER IMAGE LOAD
        // ----------------------------------------------------
        // Defines a function that displays the lightbox
        // after the preview image has successfully loaded.
//
// Updates the image metadata, reveals the download control,
// removes the load event listener, and adds a browser
// history entry to track the opened preview.

        // munculin preview
        function muncul() {
            lightbox.classList.remove(`lightbox-hilang`);
            dataSet.innerHTML = metaHtml;
            download.classList.remove(`download-hilang`);

            preview.removeEventListener('load', muncul)

            // history back
            history.pushState({ previewMuncul: true }, ``)
        }

        preview.addEventListener(`load`, muncul);
    }


    // ========================================================
    // 04. IMAGE DOWNLOAD SYSTEM
    // ========================================================
    // Defines an asynchronous function responsible for
    // retrieving and downloading the original image file.
//
// The download URL is provided by the selected gallery
// image and is used to communicate with the backend API.

    // download
    async function downloadFile(urlDownload) {


        // ----------------------------------------------------
        // 04.1. DOWNLOAD REQUEST VALIDATION
        // ----------------------------------------------------
        // Prevents additional download operations while
        // another download is being processed.
//
// Also stops execution when the provided download URL
// is missing or contains an undefined value.

        if (guard) return;

        if (!urlDownload || urlDownload === `undefined`) { return; }

        guard = true;
        try {


            // ------------------------------------------------
            // 04.2. DOWNLOAD LOADING STATE
            // ------------------------------------------------
            // Displays the download notification and updates
            // the interface to indicate an active download.
//
// Hides the download icon, displays the loading indicator,
// and enables pointer interaction on the download defender.

            downloadNotif.classList.remove(`lightbox-hilang`);
            iconDownload.style.display = `none`;
            loader.style.display = `block`;
            downloadDefender.style.pointerEvents = `all`;


            // ------------------------------------------------
            // 04.3. BACKEND DOWNLOAD REQUEST
            // ------------------------------------------------
            // Sends an asynchronous HTTP request to the
            // provided download URL using the Fetch API.
//
// The backend is expected to return a JSON response
// containing the Base64-encoded file, MIME type,
// and original filename.

            const response = await fetch(urlDownload);


            // Checks whether the HTTP response indicates
            // a successful request.
//
// Throws an error containing the HTTP status code
// when the response is unsuccessful.

            if (!response.ok) {
                throw new Error(`${response.status}`);
            }


            // Parses the JSON response returned by the backend
            // to retrieve the file content and its metadata.

            const d = await response.json();


            // ------------------------------------------------
            // 04.4. FILE DOWNLOAD GENERATION
            // ------------------------------------------------
            // Creates a temporary anchor element and assigns
            // a Base64 data URL as its download source.
//
// The data URL combines the returned MIME type and Base64
// content to represent the original file.
//
// The original filename is assigned before the download
// is triggered programmatically.

            const a = document.createElement("a"); // ← ini INVISIBLE, user tidak lihat
            a.href = "data:" + d.mime + ";base64," + d.base64;
            a.download = d.nama;
            a.click();


            // ------------------------------------------------
            // 04.5. DOWNLOAD SUCCESS STATE
            // ------------------------------------------------
            // Updates the download interface after the
            // download operation reaches its success path.
//
// Hides the loading indicator, displays the success
// checkmark, disables the download defender interaction,
// resets the guard, and hides the download notification.

            // checkmark logic
            iconDownload.style.display = `none`;
            loader.style.display = `none`;
            checkMark.style.display = `block`;
            downloadDefender.style.pointerEvents = `none`;
            guard = false;
            downloadNotif.classList.add(`lightbox-hilang`);


        } catch (error) {


            // ------------------------------------------------
            // 04.6. DOWNLOAD ERROR HANDLING
            // ------------------------------------------------
            // Displays an error notification when the download
            // request or file processing operation fails.
//
// The error message includes the corresponding error
// information returned by the failed operation.

            system.classList.remove(`lightbox-hilang`);
            mainTextSystem.innerHTML = `Gagal Mengunduh Foto`;
            textSystem1.innerHTML = `Silakan periksa kembali koneksi internet Anda dan muat ulang halaman ini untuk mencoba lagi.`;
            textSystem2.innerHTML = `Eror code: ${error.message}`;


            // Checks the browser's network connectivity.
//
// When the browser reports an offline state, displays
// a connection-specific notification instead of the
// general download error message.

            // offline check
            if (!navigator.onLine) {
                system.classList.remove(`lightbox-hilang`);
                mainTextSystem.innerHTML = `Koneksi Internet Anda Terputus`;
                textSystem1.innerHTML = `Pastikan WiFi atau data seluler Anda aktif.`;
                textSystem2.innerHTML = `Eror code: Offline`;
            }


            // Resets the download guard and restores
            // the default download interface indicators.

            guard = false;
            iconDownload.style.display = `block`;
            loader.style.display = `none`;
            checkMark.style.display = `none`;
        }
    }


    // ========================================================
    // 05. SYSTEM RELOAD CONTROL
    // ========================================================
    // Checks whether the clicked element matches the
    // system notification button.
//
// Reloads the current page when the button is clicked.

    if (e.target.matches('#system-button')) {
        location.reload();
    }


    // ========================================================
    // 06. DOWNLOAD BUTTON INTERACTION
    // ========================================================
    // Checks whether the clicked element or one of its
    // ancestors belongs to the download interface.
//
// Retrieves the stored download URL, initiates the download
// operation, and disables pointer interaction on the
// download element while the request is being processed.

    let btnDownload = e.target.closest(`.download`);
    if (btnDownload) {
        let urlToDownload = download.dataset.download;
        downloadFile(urlToDownload);
        download.style.pointerEvents = `none`;
    }


    // ========================================================
    // 07. LIGHTBOX DISMISSAL
    // ========================================================
    // Detects clicks directly on the lightbox background
    // and closes the image preview interface.
//
// Resets the download element, hides the lightbox,
// and restores the default download interface state.

    // tutup lightbox
    if (e.target.classList.contains(`lightbox`)) {
        download.style.pointerEvents = `all`;
        lightbox.classList.add(`lightbox-hilang`);

        download.href = `#`;
        download.setAttribute(`download`, `#`);
        download.style.display = `none`;
        download.classList.add(`download-hilang`);


        // ----------------------------------------------------
        // 07.1. DOWNLOAD INTERFACE RESET
        // ----------------------------------------------------
        // Restores the download icon and hides the loading
        // indicator and success checkmark.

        // reset logic icon icon download
        iconDownload.style.display = `block`;
        loader.style.display = `none`;
        checkMark.style.display = `none`;


        // ----------------------------------------------------
        // 07.2. BROWSER HISTORY RESET
        // ----------------------------------------------------
        // Checks whether the current history state indicates
        // that an image preview was previously opened.
//
// Navigates back to the previous history entry when
// the preview-related state is present.

        // riset history
        if (history.state && history.state.previewMuncul) {
            history.back();
        }
    }
})


// ============================================================
// 08. CONTEXT MENU RESTRICTION
// ============================================================
// Registers a contextmenu event listener to prevent
// the default browser context menu from appearing
// when the target element is an image.
//
// The default action is prevented only for image elements.

// disable tahan lama
document.addEventListener('contextmenu', (e) => {
    if (e.target.tagName === 'IMG') {
        e.preventDefault();
        return false;
    }
});


// ============================================================
// 09. DEVICE ORIENTATION CHANGE HANDLING
// ============================================================
// Creates a media query that detects landscape orientation.
//
// Registers a change listener that reloads the current page
// whenever the orientation query changes.

// hp saat rotate
let mediaQuery = window.matchMedia(`(orientation: landscape)`);

mediaQuery.addEventListener(`change`, () => {
    location.reload();
});


// ============================================================
// 10. BROWSER BACK NAVIGATION HANDLING
// ============================================================
// Registers a popstate event listener to detect changes
// in the browser's session history.
//
// Closes the lightbox and restores the default download
// interface when a history navigation event occurs.
//
// The guard condition prevents the handler from continuing
// while a download operation is being processed.

// tutup light box dengan deteksi back navigation
window.addEventListener(`popstate`, () => {
    if (guard) return;

    guard = false;
    lightbox.classList.add(`lightbox-hilang`);

    download.href = `#`;
    download.setAttribute(`download`, `#`);
    download.style.display = `none`;
    download.classList.add(`download-hilang`);


    // --------------------------------------------------------
    // 10.1. DOWNLOAD INTERFACE RESET
    // --------------------------------------------------------
    // Restores the download icon and hides the loading
    // indicator and success checkmark.

    // reset logic icon icon download
    iconDownload.style.display = `block`;
    loader.style.display = `none`;
    checkMark.style.display = `none`;
})


// ============================================================
// 11. APPLICATION OWNERSHIP INFORMATION
// ============================================================
// Displays application copyright and developer information
// in the browser console using styled console messages.
//
// Includes the copyright notice, Instagram account,
// and GitHub repository URL.

console.log(
    `%c © ${new Date().getFullYear()} Jason Lee All Rights Reserved.`,
    'color: #edefef; font-weight: bold; font-size: 30px; padding: 0 25%; text-align: center;'
);

console.log(
    `%c Instagram: @zaxon_133`,
    'color: #edefef; font-weight: bold; font-size: 30px; padding: 0 25%; text-align: center;'
);

console.log(
    `%c https://github.com/jason133dev/OSIS-WEB-GALLERY`,
    'color: #edefef; font-weight: bold; font-size: 30px; padding: 0 25%; text-align: center;'
);