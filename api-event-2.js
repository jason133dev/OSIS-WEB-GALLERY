/**
 * ============================================================
 * OSIS WEB GALLERY — NSKR EVENT GALLERY
 * ============================================================
 *
 * Platform : JavaScript (ES Modules)
 * API      : Google Apps Script
 * Storage  : IndexedDB
 *
 * Description:
 * This module manages the NSKR event gallery, including
 * image rendering, API communication, cache management,
 * and infinite scrolling functionality.
 *
 * Core Responsibilities:
 * - Retrieve NSKR event images from the backend API.
 * - Render images into a responsive gallery grid.
 * - Display the total number of available photos.
 * - Manage NSKR-specific IndexedDB cache operations.
 * - Validate cached data using a 24-hour expiration period.
 * - Handle API loading states and connection errors.
 * - Implement infinite scrolling using IntersectionObserver.
 * - Dynamically load additional gallery pages.
 *
 * ============================================================
 */


// ============================================================
// 01. API CONFIGURATION
// ============================================================
// Defines the Google Apps Script endpoint used to retrieve
// gallery data from the backend.
//
// The NSKR category parameter is included in API requests
// to retrieve images belonging to the NSKR event collection.

const apiURL = "https://script.google.com/macros/s/AKfycbyANl0BHN6CfUuB_Ztk5hB9iX3mM72WVvcy_4y04g9m6eAVqUm72dRfSu3JN2GhXrmu/exec";


// ============================================================
// 02. DOM ELEMENT AND GLOBAL STATE INITIALIZATION
// ============================================================
// Retrieves the DOM element used to display the total number
// of photos in the NSKR gallery.
//
// Initializes the global variables responsible for pagination,
// loading state management, and cache expiration.
//
// timer24Jam defines the cache lifetime as 24 hours.

// asset
let main2 = document.querySelector(`.main2`);

let halamanSekarang = 1;
let totalHalaman = 1;
let sedangLoad = false;
let timer24Jam = 24 * 60 * 60 * 1000;


// ============================================================
// 03. GALLERY RENDERING SYSTEM
// ============================================================
// Renders the retrieved NSKR image data into the gallery grid.
//
// The function distributes image elements across multiple
// columns according to the current viewport width.
//
// It also removes skeleton loading elements after the
// gallery content has been generated.

function renderKeGrid(data) {
    let skeletons = document.querySelectorAll('.skeleton');

    let column = document.querySelectorAll(`.column`);

    let sortir;
    const dataSementara = [[], [], [], []];


    // --------------------------------------------------------
    // 03.1. IMAGE ELEMENT GENERATION
    // --------------------------------------------------------
    // Iterates through the received image data and generates
    // an HTML element for each gallery item.
    //
    // The first three images receive high fetch priority
    // and eager loading, while the remaining images use
    // low fetch priority and lazy loading.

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


        // ----------------------------------------------------
        // 03.2. RESPONSIVE COLUMN DISTRIBUTION
        // ----------------------------------------------------
        // Distributes generated image elements across the
        // gallery columns based on the viewport width.
        //
        // Mobile layouts use two columns, while larger
        // layouts use four columns.
        //
        // The modulo operator determines the destination
        // column for each image element.

        if (window.innerWidth < 768) {
            sortir = index % 2;
        } else {
            sortir = index % 4;
        }

        dataSementara[sortir].push(htmlMarkup);
    });


    // --------------------------------------------------------
    // 03.3. GALLERY DOM INSERTION
    // --------------------------------------------------------
    // Removes the skeleton elements and inserts the generated
    // image markup into the corresponding gallery columns.

    skeletons.forEach(skel => skel.remove());

    dataSementara.forEach((item, index) => {
        column[index].insertAdjacentHTML('beforeend', item.join(''));
    });
}

// -----------------------------------------------------------------------------------------

// ============================================================
// 04. SYSTEM NOTIFICATION ELEMENTS
// ============================================================
// Retrieves the DOM elements used by the system notification
// interface.
//
// These elements are used to display connection error
// messages when the backend API script fails to load.

let system = document.querySelector(`.system`);
let mainTextSystem = document.querySelector(`#main-text-system`);
let textSystem1 = document.querySelector(`#text-system1`);
let textSystem2 = document.querySelector(`#text-system2`);

// -----------------------------------------------------------------------------------------

// ============================================================
// 05. INDEXEDDB TRANSACTION MANAGEMENT
// ============================================================
// Provides a reusable helper for accessing an IndexedDB
// object store through a specified transaction.
//
// Parameters:
// - db     : The opened IndexedDB database connection.
// - object : The target object store name.
// - mode   : The transaction access mode.
//
// Returns the object store for subsequent database operations.
// Transaction errors are logged to the console.

const createTransaction = (db, object, mode) => {
    const transaction = db.transaction(object, mode);
    const store = transaction.objectStore(object);

    transaction.onerror = (e) => {
        console.log(e.target.error);
    };

    return store;
};

// -----------------------------------------------------------------------------------------

// ============================================================
// 06. INDEXEDDB CACHE OPERATIONS
// ============================================================
// Imports the database initialization module responsible
// for opening the galleryDB database and its object stores.
//
// This module uses dataGalleryCacheEvent2 as its dedicated
// object store for NSKR gallery cache records.

import database from './Dependencies/indexedDB.js';


// ------------------------------------------------------------
// 06.1. STORE NSKR GALLERY CACHE
// ------------------------------------------------------------
// Stores the received NSKR API response in IndexedDB.
//
// Each record is identified by its page number through
// the "page" keyPath.
//
// The API response is stored inside the dataGabungan property.

const putGalleryDB = async (page, responseApi) => {
    try {
        const db = await database.galleryDB();
        const store = createTransaction(db, "dataGalleryCacheEvent2", "readwrite");

        store.put({
            page: page,
            dataGabungan: responseApi
        });
    } catch (error) {
        throw error;
    }
};


// ------------------------------------------------------------
// 06.2. RETRIEVE NSKR GALLERY CACHE
// ------------------------------------------------------------
// Retrieves a cached NSKR gallery record using its page number.
//
// Opens a readonly transaction and executes the get()
// operation on the dataGalleryCacheEvent2 object store.
//
// Returns a Promise that resolves with the retrieved record
// when the request succeeds, or rejects if the request fails.

const getGalleryDB = async (page) => {
    try {
        const db = await database.galleryDB();
        const store = createTransaction(db, "dataGalleryCacheEvent2", "readonly");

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


// ------------------------------------------------------------
// 06.3. DELETE NSKR GALLERY CACHE
// ------------------------------------------------------------
// Deletes a cached NSKR gallery record using its page number.
//
// Uses a readwrite transaction to execute the delete()
// operation on the dataGalleryCacheEvent2 object store.
//
// This function is called when a cached record has expired.

const deleteGalleryDB = async (page) => {
    try {
        const db = await database.galleryDB();
        const store = createTransaction(db, "dataGalleryCacheEvent2", "readwrite");

        store.delete(page);
    } catch (error) {
        throw error;
    }
};

// -----------------------------------------------------------------------------------------

// ============================================================
// 07. GALLERY DATA RETRIEVAL AND CACHE VALIDATION
// ============================================================
// Handles the NSKR gallery data retrieval process.
//
// Before requesting new data, the function checks whether
// a cached record exists in IndexedDB.
//
// If the cache is valid, its data is rendered directly.
// If the cache is expired or unavailable, fresh data is
// requested from the backend API.

const muatData = async (page) => {
    if (sedangLoad) return;
    sedangLoad = true;

    try {

        // ----------------------------------------------------
        // 07.1. CACHE RETRIEVAL
        // ----------------------------------------------------
        // Attempts to retrieve the requested page from
        // the NSKR IndexedDB object store.

        const cache = await getGalleryDB(page);


        // ----------------------------------------------------
        // 07.2. CACHE VALIDATION
        // ----------------------------------------------------
        // Checks whether a cache record exists and compares
        // its expiration timestamp against the current time.

        if (cache) {
            const data = cache.dataGabungan;
            if (Date.now() < data.timer) {

                // --------------------------------------------
                // 07.3. LOAD VALID CACHED DATA
                // --------------------------------------------
                // Updates the total page count and renders
                // the retrieved cached gallery data.
                //
                // Also updates the displayed photo count
                // using the cached API response.

                totalHalaman = data.dataApi.totalHalaman;

                renderKeGrid(data.dataApi.data);
                sedangLoad = false;

                main2.innerHTML = `${data.dataApi.jumlahPhoto} Photo`;


                // Observes the pagination sentinels when
                // additional pages are available.
                //
                // Stops observing them when the final page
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
            } else {

                // --------------------------------------------
                // 07.4. EXPIRED CACHE HANDLING
                // --------------------------------------------
                // Deletes the expired cache record before
                // requesting fresh NSKR gallery data.

                await deleteGalleryDB(page);


                // Creates a script element to retrieve the
                // requested page from the backend API.
                //
                // The kategori parameter restricts the
                // returned images to the NSKR collection.

                const script = document.createElement('script');
                script.src = `${apiURL}?page=${page}&kategori=nskr`;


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

            // ------------------------------------------------
            // 07.5. CACHE MISS HANDLING
            // ------------------------------------------------
            // Executed when the requested page does not exist
            // in the NSKR IndexedDB object store.
            //
            // Requests fresh gallery data from the backend API
            // using the requested page and NSKR category.

            const script = document.createElement('script');
            script.src = `${apiURL}?page=${page}&kategori=nskr`;


            // Displays the connection error notification
            // when the backend API script fails to load.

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
        console.log(error);
        sedangLoad = false;
    }
};

// -----------------------------------------------------------------------------------------

// ============================================================
// 08. BACKEND API RESPONSE CALLBACK
// ============================================================
// Defines the global callback function invoked by the
// backend's JSONP-style response.
//
// Processes the received NSKR gallery data, renders images,
// updates the photo count, and initiates IndexedDB caching.
//
// It also manages the loading state and pagination observers
// after the response has been processed.

window.panggilData = (responseApi) => {
    try {

        // ----------------------------------------------------
        // 08.1. RESPONSE PROCESSING
        // ----------------------------------------------------
        // Updates the total number of available pages and
        // creates a cache object containing the API response
        // and its expiration timestamp.

        totalHalaman = responseApi.totalHalaman;

        let dataGabungan = {
            timer: Date.now() + timer24Jam,
            dataApi: responseApi
        };


        // ----------------------------------------------------
        // 08.2. GALLERY RENDERING AND PHOTO COUNT
        // ----------------------------------------------------
        // Renders the image data received from the backend
        // and updates the total NSKR photo count.

        renderKeGrid(responseApi.data);
        main2.innerHTML = `${responseApi.jumlahPhoto} Photo`;


        // ----------------------------------------------------
        // 08.3. CACHE STORAGE
        // ----------------------------------------------------
        // Initiates the storage of the current page's API
        // response in the NSKR IndexedDB object store.

        putGalleryDB(halamanSekarang, dataGabungan);


        // ----------------------------------------------------
        // 08.4. LOADING STATE RESET
        // ----------------------------------------------------
        // Marks the current data retrieval process as complete.

        sedangLoad = false;


        // ----------------------------------------------------
        // 08.5. PAGINATION OBSERVER MANAGEMENT
        // ----------------------------------------------------
        // Observes the sentinels when additional gallery pages
        // are available and stops observing them when the
        // final page has been reached.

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
        console.error("Gagal memproses data:", error);
        sedangLoad = false;
    }
};

// sentinel

// ============================================================
// 09. INFINITE SCROLL SENTINEL CONFIGURATION
// ============================================================
// Retrieves the sentinel elements used to detect when
// the user approaches the end of the current gallery content.
//
// These elements serve as observation targets for the
// IntersectionObserver pagination mechanism.

const sentinels = document.querySelectorAll('.sentinels');


// ============================================================
// 10. SKELETON LOADING GENERATION
// ============================================================
// Generates skeleton loading elements while the next
// NSKR gallery page is being retrieved.
//
// The skeleton elements are distributed across the gallery
// columns according to the current viewport width.

function createSkeleton(n) {
    let column = document.querySelectorAll(`.column`);

    for (let i = 0; i < n; i++) {
        let sortir;

        // Determines the destination column based on
        // the current viewport width.

        if (window.innerWidth < 768) {
            sortir = i % 2;
        } else {
            sortir = i % 4;
        }


        // Creates a skeleton element and appends it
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
// loading process is active, the observer triggers
// the retrieval of the next gallery page.
//
// The rootMargin setting allows the next page to start
// loading before the user reaches the sentinel.

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !sedangLoad) {
            halamanSekarang++;

            // Temporarily stops observing the sentinels
            // to prevent repeated pagination triggers
            // during the next page loading process.

            sentinels.forEach((item) => {
                observer.unobserve(item);
            });

            // generate skeleton

            // Creates 18 skeleton elements to indicate
            // that additional gallery content is loading.

            createSkeleton(18);

            // load halaman selanjutnya

            // Requests the next gallery page.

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
// After a one-second delay, the first NSKR gallery page
// is requested through the cache validation and retrieval
// process.

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        muatData(1);
    }, 1000);
});