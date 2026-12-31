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
 * image previews, original file downloads, lightbox controls,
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
// lightbox preview, download interface, and system notifications.
//
// These references are used throughout the module to update
// the interface and respond to user interactions.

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
// Initializes a boolean flag to prevent multiple download
// operations from being processed simultaneously.
//
// The flag is updated during the download lifecycle.

// guard
let guard = false;


// ============================================================
// 03. GLOBAL CLICK EVENT AND LIGHTBOX MANAGEMENT
// ============================================================
// Registers a document-level click event listener to manage
// gallery interactions and lightbox-related operations.
//
// This event handler handles image previews, download actions,
// system reload requests, and lightbox dismissal.

// lightbox logic
document.addEventListener(`click`, (e) => {
    download.style.display = `flex`;


    // --------------------------------------------------------
    // 03.1. IMAGE METADATA RETRIEVAL
    // --------------------------------------------------------
    // Retrieves image metadata from the clicked element's
    // dataset properties.
    //
    // The extracted values include the image title,
    // creation date, and original download URL.

    // metadata
    let metaDataJudul = e.target.dataset.judul;
    let metaDataTanggal = e.target.dataset.tanggal;
    let metaDataDownload = e.target.dataset.download;


    // --------------------------------------------------------
    // 03.2. IMAGE PREVIEW ACTIVATION
    // --------------------------------------------------------
    // Checks whether the clicked element is a gallery image
    // by verifying the presence of the "klikOn" class.
    //
    // When matched, prepares the selected image for display
    // inside the lightbox.

    // logic preview
    if (e.target.classList.contains(`klikOn`)) {

        // Resets the previous preview source and retrieves
        // the URL of the newly selected image.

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


        // Assigns the selected image URL to the preview element.

        preview.src = linkPreview;


        // ----------------------------------------------------
        // 03.3. LIGHTBOX DISPLAY AFTER IMAGE LOAD
        // ----------------------------------------------------
        // Defines a function that displays the lightbox
        // after the preview image has successfully loaded.
        //
        // Updates the image metadata, reveals the download
        // control, removes the image load event listener,
        // and creates a browser history entry.

        // munculin preview
        function muncul() {
            lightbox.classList.remove(`lightbox-hilang`);
            dataSet.innerHTML = metaHtml;
            download.classList.remove(`download-hilang`);

            preview.removeEventListener('load', muncul)

            // history back
            // Adds a browser history entry to track the
            // currently displayed image preview.
            history.pushState({ previewMuncul: true }, ``)
        }

        preview.addEventListener(`load`, muncul);
    }


    // ========================================================
    // 04. IMAGE DOWNLOAD SYSTEM
    // ========================================================
    // Defines an asynchronous function for retrieving and
    // downloading the original image file.
    //
    // The function receives a download URL and communicates
    // with the backend download endpoint using Fetch API.

    // download
    async function downloadFile(urlDownload) {

        // ----------------------------------------------------
        // 04.1. DOWNLOAD REQUEST VALIDATION
        // ----------------------------------------------------
        // Prevents another download operation from starting
        // while an existing download is being processed.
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
            // Hides the download icon, displays the loader,
            // and enables pointer interaction on the
            // download defender element.

            downloadNotif.classList.remove(`lightbox-hilang`);
            iconDownload.style.display = `none`;
            loader.style.display = `block`;
            downloadDefender.style.pointerEvents = `all`;


            // ------------------------------------------------
            // 04.3. BACKEND DOWNLOAD REQUEST
            // ------------------------------------------------
            // Sends an HTTP request to the provided download URL.
            //
            // The backend is expected to return a JSON response
            // containing the Base64 file content, MIME type,
            // and original filename.

            const response = await fetch(urlDownload);


            // Checks whether the HTTP response was successful.
            // Throws an error containing the HTTP status code
            // when the request fails.

            if (!response.ok) {
                throw new Error(`${response.status}`);
            }


            // Parses the JSON response returned by the backend
            // to retrieve the original file data and metadata.

            const d = await response.json();


            // ------------------------------------------------
            // 04.4. FILE DOWNLOAD GENERATION
            // ------------------------------------------------
            // Creates a temporary anchor element and assigns
            // a Base64 data URL as its download source.
            //
            // The data URL combines the returned MIME type
            // and Base64 content to represent the original file.
            //
            // The original filename is assigned before
            // programmatically triggering the download.

            const a = document.createElement("a"); // ← ini INVISIBLE, user tidak lihat
            a.href = "data:" + d.mime + ";base64," + d.base64;
            a.download = d.nama;
            a.click();


            // ------------------------------------------------
            // 04.5. DOWNLOAD SUCCESS STATE
            // ------------------------------------------------
            // Updates the interface after the download
            // operation reaches the success path.
            //
            // Hides the loader, displays the success checkmark,
            // disables pointer interaction on the download
            // defender, resets the guard, and hides the
            // download notification.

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
            // The error message includes the corresponding
            // error information.

            system.classList.remove(`lightbox-hilang`);
            mainTextSystem.innerHTML = `Gagal Mengunduh Foto`;
            textSystem1.innerHTML = `Silakan periksa kembali koneksi internet Anda dan muat ulang halaman ini untuk mencoba lagi.`;
            textSystem2.innerHTML = `Eror code: ${error.message}`;


            // Checks the browser's network connectivity.
            //
            // If the browser reports an offline state,
            // displays a connection-specific error notification
            // instead of the general download error message.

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
    // Detects clicks on the system notification button.
    // Reloads the current page when the button is clicked.

    if (e.target.matches('#system-button')) {
        location.reload();
    }


    // ========================================================
    // 06. DOWNLOAD BUTTON INTERACTION
    // ========================================================
    // Checks whether the clicked element or one of its
    // parent elements belongs to the download interface.
    //
    // Retrieves the stored download URL, starts the download
    // operation, and disables further pointer interaction
    // on the download element.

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
        // 07.1. DOWNLOAD ICON STATE RESET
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
        // Checks whether the current history entry represents
        // an opened image preview.
        //
        // Navigates back to the previous history entry
        // when a preview-related state is detected.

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
// The event's default behavior is prevented only
// for image elements.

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
// Creates a media query to detect landscape orientation.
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
// Registers a popstate event listener to detect browser
// history navigation, including back and forward navigation.
//
// When a history change occurs, the handler closes the
// lightbox and restores the default download interface.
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
    // 10.1. DOWNLOAD ICON STATE RESET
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
// Displays copyright and developer information in the
// browser console using styled console messages.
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
    `%c Github: https://github.com/jason133dev/OSIS-WEB-GALLERY`,
    'color: #edefef; font-weight: bold; font-size: 30px; padding: 0 25%; text-align: center;'
);