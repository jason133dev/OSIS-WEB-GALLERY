/**
 * ============================================================
 * OSIS WEB GALLERY — LIGHTBOX AND DOWNLOAD SYSTEM
 * ============================================================
 *
 * Platform : JavaScript (DOM API)
 * Features : Image Preview, File Download, Browser History
 *
 * Description:
 * This module manages user interactions with the gallery
 * images, including image previews, file downloads,
 * lightbox controls, and browser navigation behavior.
 *
 * Core Responsibilities:
 * - Initialize and manage lightbox interface elements.
 * - Display selected gallery images in a preview overlay.
 * - Display image metadata, including title and date.
 * - Retrieve original image files through the download API.
 * - Convert API responses into downloadable Base64 files.
 * - Manage download loading, success, and error states.
 * - Handle lightbox navigation through browser history.
 * - Prevent the default context menu on gallery images.
 * - Reload the page when the device orientation changes.
 * - Display application ownership information in the console.
 *
 * ============================================================
 */


// ============================================================
// 01. DOM ELEMENT INITIALIZATION
// ============================================================
// Retrieves the DOM elements required by the lightbox,
// image preview, download interface, and notification system.
//
// These references are reused throughout the module
// to manage interface updates and user interactions.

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
// Defines a guard variable used to prevent multiple
// download operations from running simultaneously.
//
// While a download is being processed, additional download
// requests are ignored until the current operation finishes.

// guard
let guard = false;


// ============================================================
// 03. GLOBAL CLICK EVENT AND LIGHTBOX MANAGEMENT
// ============================================================
// Registers a document-level click listener to handle
// gallery interactions and lightbox-related operations.
//
// This listener manages image previews, file downloads,
// system reload actions, and lightbox dismissal.
//
// It also retrieves image metadata from the clicked element
// through its data attributes.

// lightbox logic
document.addEventListener(`click`, (e) => {

    // Displays the download interface whenever the
    // document-level click handler is triggered.

    download.style.display = `flex`;


    // --------------------------------------------------------
    // 03.1. IMAGE METADATA RETRIEVAL
    // --------------------------------------------------------
    // Retrieves the selected image's metadata from
    // the clicked element's dataset.
    //
    // The metadata includes the image title, creation date,
    // and original file download URL.

    // metadata
    let metaDataJudul = e.target.dataset.judul;
    let metaDataTanggal = e.target.dataset.tanggal;
    let metaDataDownload = e.target.dataset.download;


    // --------------------------------------------------------
    // 03.2. IMAGE PREVIEW ACTIVATION
    // --------------------------------------------------------
    // Checks whether the clicked element has the "klikOn"
    // class, indicating that it is a gallery image.
    //
    // When the condition is met, the selected image is
    // prepared for display inside the lightbox.

    // logic preview
    if (e.target.classList.contains(`klikOn`)) {

        // Resets the existing preview source before assigning
        // the URL of the newly selected gallery image.

        // preview
        preview.src = ``;
        let linkPreview = e.target.src;


        // Stores the original download URL in the download
        // element's dataset for later use.

        // buat download
        download.dataset.download = metaDataDownload;


        // Generates the image metadata markup containing
        // the selected image title and creation date.

        let metaHtml = `
            <p id="dataset">${metaDataJudul} <br>
                <span class="date2">${metaDataTanggal}</span>
            </p>
        `;


        // Assigns the selected gallery image URL
        // to the lightbox preview element.

        preview.src = linkPreview;


        // ----------------------------------------------------
        // 03.3. LIGHTBOX DISPLAY HANDLER
        // ----------------------------------------------------
        // Defines a function that displays the lightbox
        // after the preview image has successfully loaded.
        //
        // Updates the image metadata, reveals the download
        // control, removes the load event listener, and
        // creates a browser history entry.

        // munculin preview
        function muncul() {
            lightbox.classList.remove(`lightbox-hilang`);
            dataSet.innerHTML = metaHtml;
            download.classList.remove(`download-hilang`);

            preview.removeEventListener('load', muncul)


            // Adds a browser history entry to identify
            // that an image preview has been opened.
            //
            // This allows the browser back navigation
            // to close the lightbox.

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
    // The function receives a download URL provided by
    // the backend API and processes the returned file data.

    // download
    async function downloadFile(urlDownload) {

        // ----------------------------------------------------
        // 04.1. DOWNLOAD VALIDATION
        // ----------------------------------------------------
        // Prevents concurrent download operations through
        // the guard variable.
        //
        // Also stops execution when the download URL
        // is missing or contains an undefined value.

        if (guard) return;

        if (!urlDownload || urlDownload === `undefined`) { return; }

        guard = true;


        try {

            // ------------------------------------------------
            // 04.2. DOWNLOAD LOADING STATE
            // ------------------------------------------------
            // Displays the download notification and updates
            // the interface to indicate that a download
            // operation is currently being processed.
            //
            // Hides the download icon, displays the loading
            // indicator, and enables the download defender
            // interaction layer.

            downloadNotif.classList.remove(`lightbox-hilang`);
            iconDownload.style.display = `none`;
            loader.style.display = `block`;
            downloadDefender.style.pointerEvents = `all`;


            // ------------------------------------------------
            // 04.3. DOWNLOAD API REQUEST
            // ------------------------------------------------
            // Sends an asynchronous HTTP request to the
            // backend download endpoint using Fetch API.
            //
            // The backend returns the original image data
            // encoded in Base64 along with its MIME type
            // and original filename.

            const response = await fetch(urlDownload);


            // Checks whether the HTTP response indicates
            // a successful request.
            //
            // Throws an error containing the HTTP status
            // code when the response is unsuccessful.

            if (!response.ok) {
                throw new Error(`${response.status}`);
            }


            // Parses the JSON response containing the
            // Base64-encoded file and its metadata.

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
            // The original filename is assigned to the
            // download attribute before triggering a click.

            const a = document.createElement("a"); // ← ini INVISIBLE, user tidak lihat
            a.href = "data:" + d.mime + ";base64," + d.base64;
            a.download = d.nama;
            a.click();


            // ------------------------------------------------
            // 04.5. DOWNLOAD SUCCESS STATE
            // ------------------------------------------------
            // Updates the download interface after the
            // download operation completes successfully.
            //
            // Hides the loading indicator, displays the
            // success checkmark, disables the download
            // defender interaction layer, resets the guard,
            // and hides the download notification.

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
            // error information returned by the operation.

            system.classList.remove(`lightbox-hilang`);
            mainTextSystem.innerHTML = `Gagal Mengunduh Foto`;
            textSystem1.innerHTML = `Silakan periksa kembali koneksi internet Anda dan muat ulang halaman ini untuk mencoba lagi.`;
            textSystem2.innerHTML = `Eror code: ${error.message}`;


            // Checks the browser's network connectivity.
            //
            // When the browser reports that it is offline,
            // replaces the general download error message
            // with a connection-specific notification.

            // offline check
            if (!navigator.onLine) {
                system.classList.remove(`lightbox-hilang`);
                mainTextSystem.innerHTML = `Koneksi Internet Anda Terputus`;
                textSystem1.innerHTML = `Pastikan WiFi atau data seluler Anda aktif.`;
                textSystem2.innerHTML = `Eror code: Offline`;
            }


            // Resets the download guard and restores
            // the default download interface state.

            guard = false;
            iconDownload.style.display = `block`;
            loader.style.display = `none`;
            checkMark.style.display = `none`;
        }
    }


    // ========================================================
    // 05. SYSTEM RELOAD CONTROL
    // ========================================================
    // Detects clicks on the system notification button
    // and reloads the current page when it is activated.

    if (e.target.matches('#system-button')) {
        location.reload();
    }


    // ========================================================
    // 06. DOWNLOAD BUTTON INTERACTION
    // ========================================================
    // Checks whether the clicked element belongs to
    // the download interface or one of its child elements.
    //
    // Retrieves the stored download URL, initiates the
    // asynchronous download operation, and disables further
    // pointer interactions on the download element.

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
    // Resets the download element, hides the preview
    // interface, and restores the default download controls.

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
        // Restores the default download icon and hides
        // the loading indicator and success checkmark.

        // reset logic icon icon download
        iconDownload.style.display = `block`;
        loader.style.display = `none`;
        checkMark.style.display = `none`;


        // ----------------------------------------------------
        // 07.2. BROWSER HISTORY RESET
        // ----------------------------------------------------
        // Checks whether the current browser history entry
        // represents an opened image preview.
        //
        // If the condition is met, navigates back to
        // the previous history entry.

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
// when users right-click or long-press an image.
//
// The default action is prevented only when the target
// element is an image.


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
// Registers a popstate event listener to detect browser
// history navigation, such as pressing the back button.
//
// Closes the lightbox and restores the default download
// interface when a history navigation event occurs.
//
// The guard condition prevents the handler from continuing
// while a download operation is being processed.


// tutup light box dengan deteksi back navigation
// popState hanya mendeteksi perubahan di history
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
    // Restores the default download icon and hides
    // the loading indicator and success checkmark.

    // reset logic icon icon download
    iconDownload.style.display = `block`;
    loader.style.display = `none`;
    checkMark.style.display = `none`;
})


// ============================================================
// 11. APPLICATION OWNERSHIP INFORMATION
// ============================================================
// Displays application ownership and developer information
// in the browser console.
//
// Uses styled console messages to present the copyright
// notice, Instagram account, and GitHub repository link.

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