/**
 * ============================================================
 * OSIS WEB GALLERY — INTERACTION AND INTERFACE SYSTEM
 * ============================================================
 *
 * Platform : JavaScript (DOM API)
 * Features : Drag Scrolling, Lightbox, File Download, Sidebar
 *
 * Description:
 * This module manages the main user interaction system
 * of the OSIS Web Gallery, including gallery navigation,
 * image previews, file downloads, sidebar controls,
 * and responsive interface behavior.
 *
 * Core Responsibilities:
 * - Initialize gallery and interface DOM elements.
 * - Implement pointer-based horizontal gallery scrolling.
 * - Display selected images through the lightbox interface.
 * - Retrieve and process original image download data.
 * - Manage download loading, success, and error states.
 * - Control sidebar visibility and navigation interactions.
 * - Handle system notifications and page reload actions.
 * - Manage browser history and lightbox dismissal.
 * - Disable the default context menu on image elements.
 * - Handle device orientation changes.
 * - Hide the hero video on mobile viewports.
 * - Display application ownership information in the console.
 *
 * ============================================================
 */


// ============================================================
// 01. DOM ELEMENT INITIALIZATION
// ============================================================
// Retrieves the DOM elements required by the gallery,
// lightbox, sidebar, download interface, system notifications,
// and hero video.
//
// These references are used throughout the module to manage
// interface updates and respond to user interactions.

// asset
let group = document.querySelector('.group');
let koleksi = document.querySelector(`.koleksi`);
let sideBarBox = document.querySelector(`.sidebarbox`);
let lightbox = document.querySelector(`.lightbox`);
let preview = lightbox.querySelector(`img`);
let download = document.querySelector(`.download`);
let iconDownload = document.querySelector(`#icon-download`);
let loader = document.querySelector(`.loader`);
let checkMark = document.querySelector(`.check-mark`);
let dataSet = document.querySelector(`#dataset`);
let downloadDefender = document.querySelector(`.download-defender`);
let sideBar = document.querySelector(`.sidebar`);
let dropDownList = document.querySelectorAll(`.dropdown-list`);
let system = document.querySelector(`.system`);
let mainTextSystem = document.querySelector(`#main-text-system`);
let textSystem1 = document.querySelector(`#text-system1`);
let textSystem2 = document.querySelector(`#text-system2`);
let systemBtn = document.querySelector(`#system-button`);
let downloadNotif = document.querySelector(`.download-notif`);
let heroVideo = document.querySelector(`#hero-video`);


// ============================================================
// 02. HORIZONTAL GALLERY SCROLLING CONFIGURATION
// ============================================================
// Initializes the state variables used to manage
// pointer-based horizontal scrolling.
//
// isDown indicates whether a pointer interaction is active.
// startX stores the initial horizontal pointer position.
// scrollLeft stores the gallery's initial scroll position.

// slide logic
let isDown = false;
let startX;
let scrollLeft;


// ============================================================
// 03. DOWNLOAD REQUEST GUARD
// ============================================================
// Initializes a boolean flag used to prevent multiple
// download operations from running simultaneously.
//
// The flag is updated during the download lifecycle.

// guard
let guard = false;


// ============================================================
// 04. POINTER-BASED GALLERY DRAG SCROLLING
// ============================================================
// Implements horizontal gallery scrolling through pointer
// events, allowing users to drag the gallery container.
//
// The interaction supports pointer-based input and updates
// the horizontal scroll position according to pointer movement.


// ------------------------------------------------------------
// 04.1. POINTER DOWN
// ------------------------------------------------------------
// Activates the dragging state and records the initial
// pointer position and gallery scroll position.
//
// Changes the cursor to indicate an active dragging action.

group.addEventListener('pointerdown', (e) => {
    isDown = true;
    group.style.cursor = 'grabbing';
    startX = e.pageX - group.offsetLeft;
    scrollLeft = group.scrollLeft;
});


// ------------------------------------------------------------
// 04.2. POINTER UP
// ------------------------------------------------------------
// Ends the dragging interaction when the pointer is released.
// Restores the default grab cursor.

group.addEventListener('pointerup', () => {
    isDown = false;
    group.style.cursor = 'grab';
});


// ------------------------------------------------------------
// 04.3. POINTER LEAVE
// ------------------------------------------------------------
// Ends the dragging interaction when the pointer leaves
// the gallery container.
//
// Prevents the gallery from remaining in an active dragging
// state after the pointer exits the element.

group.addEventListener('pointerleave', () => {
    isDown = false;
    group.style.cursor = 'grab';
});


// ------------------------------------------------------------
// 04.4. POINTER MOVEMENT
// ------------------------------------------------------------
// Updates the gallery's horizontal scroll position
// while a pointer dragging interaction is active.
//
// The sensitive variable controls the scrolling multiplier,
// while walk represents the calculated horizontal movement.

group.addEventListener('pointermove', (e) => {
    if (!isDown) return;
    let x = e.pageX - group.offsetLeft;

    let sensitive = 2;

    let walk = (x - startX) * sensitive;
    group.scrollLeft = scrollLeft - walk;
});


// ============================================================
// 05. GLOBAL CLICK EVENT AND INTERFACE INTERACTIONS
// ============================================================
// Registers a document-level click event listener to manage
// gallery image interactions, download actions, lightbox
// controls, and sidebar navigation.
//
// Event delegation allows the module to handle interactions
// through a shared document-level event listener.


// lightbox logic
document.addEventListener(`click`, (e) => {
    download.style.display = `flex`;


    // --------------------------------------------------------
    // 05.1. IMAGE METADATA RETRIEVAL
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
    // 05.2. IMAGE PREVIEW ACTIVATION
    // --------------------------------------------------------
    // Checks whether the clicked element contains the
    // "klikOn" class to identify a gallery image.
//
// When matched, prepares the selected image and its metadata
// for display inside the lightbox.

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
        // 05.3. LIGHTBOX DISPLAY AFTER IMAGE LOAD
        // ----------------------------------------------------
        // Defines a function that displays the lightbox
        // after the preview image has successfully loaded.
//
// Updates the image metadata, reveals the download control,
// removes the load event listener, and creates a browser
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
    // 06. IMAGE DOWNLOAD SYSTEM
    // ========================================================
    // Defines an asynchronous function responsible for
    // retrieving and downloading the original image file.
//
// The download URL is obtained from the selected gallery
// image and used to communicate with the backend download API.

    // download
    async function downloadFile(urlDownload) {

        // ----------------------------------------------------
        // 06.1. DOWNLOAD REQUEST VALIDATION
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
            // 06.2. DOWNLOAD LOADING STATE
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
            // 06.3. BACKEND DOWNLOAD REQUEST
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
            // 06.4. FILE DOWNLOAD GENERATION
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
            // 06.5. DOWNLOAD SUCCESS STATE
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
            // 06.6. DOWNLOAD ERROR HANDLING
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
    // 07. DOWNLOAD BUTTON INTERACTION
    // ========================================================
    // Uses closest() to locate the nearest ancestor matching
    // the download class, including clicks on child elements.
//
// Retrieves the stored download URL, initiates the download
// operation, and disables pointer interaction on the
// download element.

    // pakadi closest karena bisa return dataset, kalau contains hanya bernilai bolean
    let btnDownload = e.target.closest(`.download`);
    if (btnDownload) {
        let urlToDownload = download.dataset.download;
        downloadFile(urlToDownload);
        download.style.pointerEvents = `none`;
    }


    // ========================================================
    // 08. LIGHTBOX DISMISSAL
    // ========================================================
    // Detects clicks directly on the lightbox background
    // and closes the image preview interface.
//
// Also moves the sidebar outside the visible area and
// restores the default download interface state.

    // tutup lightbox
    if (e.target.classList.contains(`lightbox`)) {
        download.style.pointerEvents = `all`;
        lightbox.classList.add(`lightbox-hilang`);
        sideBar.style.translate = `1000px`;

        download.href = `#`;
        download.setAttribute(`download`, `#`);
        download.style.display = `none`;
        download.classList.add(`download-hilang`);


        // ----------------------------------------------------
        // 08.1. DOWNLOAD INTERFACE RESET
        // ----------------------------------------------------
        // Restores the download icon and hides the loading
        // indicator and success checkmark.

        // reset logic icon icon download
        iconDownload.style.display = `block`;
        loader.style.display = `none`;
        checkMark.style.display = `none`;


        // ----------------------------------------------------
        // 08.2. BROWSER HISTORY RESET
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


    // ========================================================
    // 09. SIDEBAR NAVIGATION CONTROLS
    // ========================================================
    // Handles sidebar visibility through delegated click events.
//
// The hamburger control opens the sidebar, while the close
// control and dropdown list items hide it.

// hamburger
    if (e.target.classList.contains(`hbr`)) {
        sideBar.style.translate = `0px`;
        sideBarBox.classList.remove(`lightbox-hilang`);
    }


    // --------------------------------------------------------
    // 09.1. SIDEBAR CLOSING
    // --------------------------------------------------------
    // Moves the sidebar outside the visible area and hides
    // its surrounding sidebar container when the close
    // control is clicked.

// close sidebar
    if (e.target.classList.contains(`cls`)) {
        sideBar.style.translate = `1000px`;
        sideBarBox.classList.add(`lightbox-hilang`);
    }


    // --------------------------------------------------------
    // 09.2. DROPDOWN NAVIGATION
    // --------------------------------------------------------
    // Closes the sidebar when a dropdown list element
    // is clicked.

    if (e.target.classList.contains(`dropdown-list`)) {
        sideBar.style.translate = `1000px`;
        sideBarBox.classList.add(`lightbox-hilang`);
    }


    // ========================================================
    // 10. LOGO INTERACTION AND LOCAL STORAGE RESET
    // ========================================================
    // Detects clicks on the OSIS logo element.
//
// Clears all localStorage entries and displays the Google
// Drive folder link used for photo uploads in the console.

// upload dan reset local storage
    if (e.target.classList.contains(`logo-osis`)) {
        localStorage.clear();
        console.log(`Link uplaod foto: https://drive.google.com/drive/folders/1FF5dbdUdc3c4Qk_EhERYrekGRMyXpTh3?usp=sharing`);
    }
});


// ============================================================
// 11. SYSTEM RELOAD CONTROL
// ============================================================
// Defines a reusable function that reloads the current page.
//
// Registers the function as a click event listener
// on the system notification button.

// systemBtn
const reload = () => {
    location.reload();
};
systemBtn.addEventListener(`click`, reload);


// ============================================================
// 12. CONTEXT MENU RESTRICTION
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
// 13. DEVICE ORIENTATION CHANGE HANDLING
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
// 14. BROWSER BACK NAVIGATION HANDLING
// ============================================================
// Registers a popstate event listener to detect changes
// in the browser's session history.
//
// Closes the lightbox and moves the sidebar outside
// the visible area when a history navigation event occurs.
//
// The guard condition prevents the handler from continuing
// while a download operation is being processed.


// tutup light box dengan deteksi back navigation
// popState hanya mendeteksi perubahan di history
// sistem ini dibuat seolah olah user sudah membuka halaman baru, jadi ketika pakai
// back navigator, ya dia bakalan keluar halaman kayak biasanya, tapi bedanya ini kita buat
// halaman transparant dengan `history.pushState({ previewMuncul: true }, ``)`
window.addEventListener(`popstate`, () => {
    if (guard) return;

    guard = false;
    lightbox.classList.add(`lightbox-hilang`);
    sideBar.style.translate = `1000px`;

    download.href = `#`;
    download.setAttribute(`download`, `#`);
    download.style.display = `none`;
    download.classList.add(`download-hilang`);


    // --------------------------------------------------------
    // 14.1. DOWNLOAD INTERFACE RESET
    // --------------------------------------------------------
    // Restores the download icon and hides the loading
    // indicator and success checkmark.

    // reset logic icon icon download
    iconDownload.style.display = `block`;
    loader.style.display = `none`;
    checkMark.style.display = `none`;
})


// ============================================================
// 15. RESPONSIVE HERO VIDEO CONTROL
// ============================================================
// Adjusts the hero video visibility according to the viewport
// width.
//
// Hides the video on screens narrower than 768 pixels
// and displays it on larger viewports.

// hilangkan video di mobile
window.innerWidth < 768 ? heroVideo.style.display = `none` : heroVideo.style.display = `block`;


// ============================================================
// 16. APPLICATION OWNERSHIP INFORMATION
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
    `%c Github: https://github.com/jason133dev/OSIS-WEB-GALLERY`,
    'color: #edefef; font-weight: bold; font-size: 30px; padding: 0 25%; text-align: center;'
);