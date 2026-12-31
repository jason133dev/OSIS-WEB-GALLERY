/**
 * ============================================================
 * OSIS WEB GALLERY — FRONTEND GALLERY SYSTEM
 * ============================================================
 *
 * Platform : JavaScript (ES Modules)
 * API      : Google Apps Script
 * Storage  : IndexedDB
 *
 * Description:
 * This module manages the main gallery rendering process,
 * API communication, local data caching, and infinite scrolling
 * functionality of the OSIS Web Gallery.
 *
 * Core Responsibilities:
 * - Retrieve gallery data from the backend API.
 * - Render image collections into a responsive grid layout.
 * - Display image metadata and the latest update date.
 * - Manage IndexedDB cache operations.
 * - Validate cache expiration using a 24-hour time limit.
 * - Handle API loading states and connection errors.
 * - Implement infinite scrolling with IntersectionObserver.
 * - Load additional gallery pages dynamically.
 *
 * ============================================================
 */


// ============================================================
// 01. API CONFIGURATION
// ============================================================
// Defines the Google Apps Script endpoint used to retrieve
// gallery data and communicate with the backend API.

const apiURL = "https://script.google.com/macros/s/AKfycbyANl0BHN6CfUuB_Ztk5hB9iX3mM72WVvcy_4y04g9m6eAVqUm72dRfSu3JN2GhXrmu/exec";


// ============================================================
// 02. DOM ELEMENT AND GLOBAL STATE INITIALIZATION
// ============================================================
// Retrieves the DOM element responsible for displaying
// the latest gallery update date.
//
// Initializes the global pagination and loading variables
// used throughout the gallery data retrieval process.
//
// timer24Jam defines the maximum lifetime of cached API data,
// which is set to 24 hours.

let lastUpdate = document.querySelector(`#last-updated`);

let halamanSekarang = 1;
let totalHalaman = 1;
let sedangLoad = false;
let timer24Jam = 24 * 60 * 60 * 1000;


// ============================================================
// 03. GALLERY RENDERING SYSTEM
// ============================================================
// Renders the retrieved image data into the gallery grid.
//
// The function distributes image elements across multiple
// columns based on the current viewport width.
//
// It also manages skeleton removal, image loading priorities,
// and the display of the latest gallery update date.

function renderKeGrid(data) {

    // Removes previously displayed skeleton loading elements
    // once the gallery data is ready to be rendered.

    let skeletons = document.querySelectorAll('.skeleton');

    let column = document.querySelectorAll(`.column`);

    let sortir;

    // Temporary arrays used to organize image elements
    // before inserting them into their respective columns.

    const dataSementara = [[], [], [], []];


    // ========================================================
    // 03.1. IMAGE ELEMENT GENERATION
    // ========================================================
    // Iterates through the received image data and generates
    // an HTML element for each gallery item.
    //
    // The first three images receive high loading priority
    // and eager loading to prioritize their initial display.
    //
    // Remaining images use lazy loading to defer image
    // retrieval until they approach the visible viewport.

    data.forEach((item, index) => {
        const priority = index < 3 ? 'high' : 'low';
        const loading = index < 3 ? 'eager' : 'lazy';

        let htmlMarkup = `
            <div class="koleksi-img">
                <img src="${item.url}" 
                     alt="${item.judul}" 
                     loading="${loading}"
                     decoding="async"
                     fetchpriority="${priority}"
                     data-judul="${item.judul}"
                     data-tanggal="${item.tanggal}" 
                     data-download="${item.url_download}"                      
                     class="klikOn">
                <p>${item.judul} <br>
                    <span class="date">${item.tanggal}</span>
                </p>
            </div>
        `;


        // ====================================================
        // 03.2. RESPONSIVE COLUMN DISTRIBUTION
        // ====================================================
        // Distributes generated image elements across columns.
        //
        // Mobile viewports use two columns, while larger
        // viewports use four columns.
        //
        // The modulo operator determines the destination
        // column based on the current image index.

        if (window.innerWidth < 768) {
            sortir = index % 2;
        } else {
            sortir = index % 4;
        }

        dataSementara[sortir].push(htmlMarkup);
    });


    // ========================================================
    // 03.3. GALLERY DOM INSERTION
    // ========================================================
    // Removes all remaining skeleton elements and inserts
    // the generated image markup into the corresponding
    // gallery columns.

    skeletons.forEach(skel => skel.remove());

    dataSementara.forEach((item, index) => {
        column[index].insertAdjacentHTML('beforeend', item.join(''));
    });


    // ========================================================
    // 03.4. LAST UPDATED DATE FORMATTING
    // ========================================================
    // Retrieves the date associated with the first image
    // in the received data array.
    //
    // This date is used as the gallery's latest update
    // indicator and is converted into DD/MM/YYYY format.

    let tanggalTerakhir = data[0].tanggal;


    // Converts the Indonesian date string into a numerical
    // month representation suitable for the update display.

    let pengubahTanggal = (tanggalTerakhir) => {
        let tanggalPisah = tanggalTerakhir.toLowerCase().split(" ");

        let tanggal = tanggalPisah[0];
        let bulan = tanggalPisah[1];
        let tahun = tanggalPisah[2];


        // Maps Indonesian month names to their numerical values.

        let bulanIndo = {
            januari: "01",
            februari: "02",
            maret: "03",
            april: "04",
            mei: "05",
            juni: "06",
            juli: "07",
            agustus: "08",
            september: "09",
            oktober: "10",
            november: "11",
            desember: "12"
        };

        return `${tanggal}/${bulanIndo[bulan]}/${tahun}`;
    }


    // Adjusts the update information layout according to
    // the viewport width.
    //
    // Mobile devices display the date on a separate line,
    // while larger screens display it inline.

    if (window.innerWidth < 768) {
        lastUpdate.innerHTML = `Last Updated: <br>${pengubahTanggal(tanggalTerakhir)}`;
    } else {
        lastUpdate.innerHTML = `Last Updated: ${pengubahTanggal(tanggalTerakhir)}`;
    }
}


// ============================================================
// 04. SYSTEM NOTIFICATION ELEMENTS
// ============================================================
// Retrieves the DOM elements used by the system notification
// interface.
//
// These elements are referenced when displaying connection
// errors during API data retrieval.

let system = document.querySelector(`.system`);
let mainTextSystem = document.querySelector(`#main-text-system`);
let textSystem1 = document.querySelector(`#text-system1`);
let textSystem2 = document.querySelector(`#text-system2`);


// ============================================================
// 05. INDEXEDDB TRANSACTION MANAGEMENT
// ============================================================
// Provides a reusable helper for accessing an IndexedDB
// object store through a specified transaction.
//
// Parameters:
// - db     : The opened IndexedDB database connection.
// - object : The target object store name.
// - mode   : The transaction access mode (readonly/readwrite).
//
// Returns the object store so that database operations
// can be performed by the calling function.
//
// Transaction errors are logged to the console.

const createTransaction = (db, object, mode) => {
    const transaction = db.transaction(object, mode);
    const store = transaction.objectStore(object);

    transaction.onerror = (e) => {
        console.log(e.target.error);
    };

    return store;
};


// ============================================================
// 06. INDEXEDDB CACHE OPERATIONS
// ============================================================
// Imports the database initialization module responsible
// for opening the galleryDB database and its object stores.
//
// The following functions handle writing, retrieving,
// and deleting cached gallery API responses.

import database from './Dependencies/indexedDB.js';


// ============================================================
// 06.1. STORE GALLERY CACHE
// ============================================================
// Saves the received API response into the specified
// IndexedDB object store.
//
// Each cache record is identified by its page number
// through the "page" keyPath.
//
// The complete API response is stored inside dataGabungan.

const putGalleryDB = async (page, responseApi) => {
    try {
        const db = await database.galleryDB();
        const store = createTransaction(db, "dataGalleryCache", "readwrite");

        store.put({
            page: page,
            dataGabungan: responseApi
        });
    } catch (error) {
        throw error;
    }
};


// ============================================================
// 06.2. RETRIEVE GALLERY CACHE
// ============================================================
// Retrieves a cached API response based on its page number.
//
// Opens a readonly transaction and executes the get()
// operation on the specified object store.
//
// Returns a Promise that resolves with the retrieved
// record when the request succeeds, or rejects if the
// database request encounters an error.

const getGalleryDB = async (page) => {
    try {
        const db = await database.galleryDB();
        const store = createTransaction(db, "dataGalleryCache", "readonly");

        return new Promise((resolve, reject) => {
            const req = store.get(page);

            req.onsuccess = (e) => {
                resolve(e.target.result);
            };

            req.onerror = (e) => {
                reject(e.target.error);
            };
        });
    } catch (error) {
        throw error;
    }
};


// ============================================================
// 06.3. DELETE GALLERY CACHE
// ============================================================
// Deletes a cached gallery record using its page number.
//
// Opens a readwrite transaction to perform the delete()
// operation on the specified object store.
//
// This function is used when a cached record has expired.

const deleteGalleryDB = async (page) => {
    try {
        const db = await database.galleryDB();
        const store = createTransaction(db, "dataGalleryCache", "readwrite");

        store.delete(page);
    } catch (error) {
        throw error;
    }
};


// ============================================================
// 07. GALLERY DATA RETRIEVAL AND CACHE VALIDATION
// ============================================================
// Handles the gallery data retrieval process by checking
// IndexedDB before requesting new data from the backend.
//
// The cache is considered valid when its expiration timestamp
// has not been reached.
//
// If the cache is unavailable or expired, the module loads
// fresh data through a dynamically generated script element.

const muatData = async (page) => {

    // Prevents overlapping data retrieval operations
    // while another gallery request is being processed.

    if (sedangLoad) return;

    sedangLoad = true;

    try {

        // ====================================================
        // 07.1. CACHE RETRIEVAL
        // ====================================================
        // Attempts to retrieve the requested gallery page
        // from the IndexedDB cache.

        const cache = await getGalleryDB(page);


        // ====================================================
        // 07.2. CACHE VALIDATION
        // ====================================================
        // Checks whether a cache record exists and whether
        // its expiration timestamp is still valid.

        if (cache) {
            const data = cache.dataGabungan;

            if (Date.now() < data.timer) {

                // ============================================
                // 07.3. LOAD VALID CACHED DATA
                // ============================================
                // Retrieves pagination information and renders
                // the cached gallery data without requesting
                // a new response from the backend.

                totalHalaman = data.dataApi.totalHalaman;

                renderKeGrid(data.dataApi.data);

                sedangLoad = false;


                // Re-observes the pagination sentinels when
                // additional gallery pages are available.
                // Otherwise, removes their observation.

                if (halamanSekarang < totalHalaman) {
                    sentinels.forEach((item) => {
                        observer.observe(item);
                    });
                } else {
                    sentinels.forEach((item) => {
                        observer.unobserve(item);
                    });
                }

            } else {

                // ============================================
                // 07.4. EXPIRED CACHE HANDLING
                // ============================================
                // Deletes the expired cache record before
                // requesting fresh gallery data from the API.

                await deleteGalleryDB(page);


                // Dynamically creates a script element to load
                // the backend response using the page parameter.

                const script = document.createElement('script');
                script.src = `${apiURL}?page=${page}`;


                // Handles script loading failures by displaying
                // the connection error notification interface.

                script.onerror = () => {
                    system.classList.remove(`lightbox-hilang`);
                    mainTextSystem.innerHTML = `Koneksi Internet Anda Terputus`;
                    textSystem1.innerHTML = `Pastikan WiFi atau data seluler Anda aktif.`;
                    textSystem2.innerHTML = `Eror code: Offline`;

                    sedangLoad = false;
                };

                document.body.appendChild(script);
            }

        } else {

            // =================================================
            // 07.5. CACHE MISS HANDLING
            // =================================================
            // Executed when the requested page does not exist
            // in IndexedDB.
            //
            // Creates a script element to request fresh data
            // directly from the backend API.

            const script = document.createElement('script');
            script.src = `${apiURL}?page=${page}`;


            // Displays the connection error notification
            // if the API script fails to load.

            script.onerror = () => {
                system.classList.remove(`lightbox-hilang`);
                mainTextSystem.innerHTML = `Koneksi Internet Anda Terputus`;
                textSystem1.innerHTML = `Pastikan WiFi atau data seluler Anda aktif.`;
                textSystem2.innerHTML = `Eror code: Offline`;

                sedangLoad = false;
            };

            document.body.appendChild(script);
        }

    } catch (error) {

        // Logs unexpected cache retrieval or database errors
        // and resets the loading state to allow further attempts.

        console.log(error);
        sedangLoad = false;
    }
};


// ============================================================
// 08. BACKEND API RESPONSE CALLBACK
// ============================================================
// Defines the global callback function invoked by the backend
// JSONP-style response.
//
// The callback processes the received API data, updates
// pagination information, renders the gallery, and initiates
// background cache storage.
//
// After processing, the function updates the loading state
// and manages the pagination sentinel observations.

window.panggilData = (responseApi) => {
    try {

        // ====================================================
        // 08.1. RESPONSE PROCESSING
        // ====================================================
        // Updates the total available page count and creates
        // a cache object containing the API response and
        // its 24-hour expiration timestamp.

        totalHalaman = responseApi.totalHalaman;

        let dataGabungan = {
            timer: Date.now() + timer24Jam,
            dataApi: responseApi
        };


        // ====================================================
        // 08.2. GALLERY RENDERING
        // ====================================================
        // Passes the received image data to the rendering
        // function to update the gallery interface.

        renderKeGrid(responseApi.data);


        // ====================================================
        // 08.3. BACKGROUND CACHE STORAGE
        // ====================================================
        // Initiates the IndexedDB write operation for the
        // currently requested gallery page.
        //
        // The Promise is not awaited, allowing the remaining
        // callback operations to continue without waiting
        // for the cache storage process to finish.

        putGalleryDB(halamanSekarang, dataGabungan);


        // ====================================================
        // 08.4. LOADING STATE RESET
        // ====================================================
        // Marks the current gallery data retrieval process
        // as complete, allowing the next page to be loaded.

        sedangLoad = false;


        // ====================================================
        // 08.5. PAGINATION OBSERVER MANAGEMENT
        // ====================================================
        // Observes the pagination sentinels when additional
        // pages are available.
        //
        // Stops observing the sentinels when the final page
        // has been reached.

        if (halamanSekarang < totalHalaman) {
            sentinels.forEach((item) => {
                observer.observe(item);
            });
        } else {
            sentinels.forEach((item) => {
                observer.unobserve(item);
            });
        }

    } catch (error) {

        // Logs errors encountered during API response
        // processing and resets the loading state.

        console.error("Gagal memproses data:", error);
        sedangLoad = false;
    }
};


// ============================================================
// 09. INFINITE SCROLL SENTINEL CONFIGURATION
// ============================================================
// Retrieves the sentinel elements used to detect when
// the user approaches the end of the current gallery content.
//
// These elements act as observation targets for the
// IntersectionObserver pagination mechanism.

const sentinels = document.querySelectorAll('.sentinels');


// ============================================================
// 10. SKELETON LOADING GENERATION
// ============================================================
// Generates skeleton loading elements while additional
// gallery data is being retrieved.
//
// The skeleton elements are distributed across the gallery
// columns using the same responsive column arrangement
// applied by the gallery rendering function.

function createSkeleton(n) {
    let column = document.querySelectorAll(`.column`);

    for (let i = 0; i < n; i++) {
        let sortir;


        // Determines the skeleton destination column
        // based on the current viewport width.

        if (window.innerWidth < 768) {
            sortir = i % 2;
        } else {
            sortir = i % 4;
        }


        // Creates and appends a skeleton loading element
        // to the selected gallery column.

        let createSkeleton = document.createElement(`div`);
        createSkeleton.className = `skeleton loading-asset`;

        column[sortir].appendChild(createSkeleton);
    }
}


// ============================================================
// 11. INFINITE SCROLL OBSERVER
// ============================================================
// Initializes an IntersectionObserver to monitor the
// gallery pagination sentinel elements.
//
// When a sentinel enters the observation area and no
// request is currently running, the observer initiates
// the loading of the next gallery page.
//
// A rootMargin of 500px allows the next page to begin
// loading before the user reaches the actual sentinel.

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {

        // Checks whether the sentinel is visible within
        // the observation area and the gallery is not busy.

        if (entry.isIntersecting && !sedangLoad) {

            // Advances the current page number.

            halamanSekarang++;


            // Temporarily stops observing all sentinels
            // to prevent repeated pagination triggers
            // during the ongoing data retrieval process.

            sentinels.forEach((item) => {
                observer.unobserve(item);
            });


            // Generates 18 skeleton elements to indicate
            // that the next gallery page is being loaded.

            // generate skeleton
            createSkeleton(18);


            // Initiates the retrieval of the next gallery page.

            // load halaman selanjutnya
            muatData(halamanSekarang);
        }
    });
}, {
    rootMargin: '0px 0px 500px 0px'
});


// ============================================================
// 12. INITIAL GALLERY DATA LOADING
// ============================================================
// Registers an event listener that waits for the HTML
// document to finish loading.
//
// After a one-second delay, the first gallery page is
// requested through the cache validation and data retrieval
// process.


// pemicu awal load
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        muatData(1);
    }, 1000);
});