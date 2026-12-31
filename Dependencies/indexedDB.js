/**
 * ============================================================
 * OSIS WEB GALLERY — INDEXEDDB DATABASE CONFIGURATION
 * ============================================================
 *
 * Storage : IndexedDB
 * Database : galleryDB
 * Version : 2
 *
 * Description:
 * This module manages the IndexedDB database initialization
 * and object store creation for the OSIS Web Gallery.
 *
 * Core Responsibilities:
 * - Initialize the galleryDB database.
 * - Manage database version upgrades.
 * - Create object stores for gallery cache management.
 * - Configure page-based record identification.
 * - Handle database connection success and failure.
 * - Export the database initialization function.
 *
 * ============================================================
 */


// ============================================================
// 01. DATABASE INITIALIZATION
// ============================================================
// Opens the IndexedDB database named "galleryDB".
//
// The database version is set to 2.
// Returns a Promise that resolves with the database connection
// when the opening process succeeds, or rejects if an error
// occurs during initialization.

const galleryDB = () => {
    return new Promise((resolve, reject) => {
        const req = window.indexedDB.open("galleryDB", 2);


        // ====================================================
        // 02. DATABASE UPGRADE HANDLING
        // ====================================================
        // Triggered when the database is created for the first
        // time or when its version number is increased.
        //
        // Checks whether each required object store exists.
        // Missing object stores are created during this stage.
        //
        // The "page" property is configured as the keyPath,
        // allowing each cached record to be identified by
        // its corresponding gallery page number.

        req.onupgradeneeded = (e) => {
            const db = e.target.result;


            // ================================================
            // 03. GENERAL GALLERY CACHE
            // ================================================
            // Stores cached API responses for the general
            // gallery collection.

            if (!db.objectStoreNames.contains("dataGalleryCache")) {
                db.createObjectStore("dataGalleryCache", { keyPath: "page" });
            }


            // ================================================
            // 04. MPLS EVENT CACHE
            // ================================================
            // Stores cached API responses for the MPLS
            // event gallery collection.

            if (!db.objectStoreNames.contains("dataGalleryCacheEvent1")) {
                db.createObjectStore("dataGalleryCacheEvent1", { keyPath: "page" });
            }


            // ================================================
            // 05. NSKR EVENT CACHE
            // ================================================
            // Stores cached API responses for the NSKR
            // event gallery collection.

            if (!db.objectStoreNames.contains("dataGalleryCacheEvent2")) {
                db.createObjectStore("dataGalleryCacheEvent2", { keyPath: "page" });
            }


            // ================================================
            // 06. POR EVENT CACHE
            // ================================================
            // Stores cached API responses for the POR
            // event gallery collection.

            if (!db.objectStoreNames.contains("dataGalleryCacheEvent3")) {
                db.createObjectStore("dataGalleryCacheEvent3", { keyPath: "page" });
            }
        };


        // ====================================================
        // 07. DATABASE CONNECTION SUCCESS
        // ====================================================
        // Triggered when the database connection is
        // successfully established.
        //
        // Resolves the initialization Promise with the
        // opened database connection, allowing other modules
        // to access the database and its object stores.

        req.onsuccess = (e) => {
            resolve(e.target.result);
        };


        // ====================================================
        // 08. DATABASE CONNECTION ERROR
        // ====================================================
        // Triggered when the database opening process fails.
        //
        // Rejects the initialization Promise with the
        // corresponding error for further error handling
        // by the calling module.

        req.onerror = (e) => {
            reject(e.target.error);
        };
    });
};


// ============================================================
// 09. MODULE EXPORT
// ============================================================
// Exports the galleryDB function so it can be imported
// and reused by other JavaScript modules.

export default { galleryDB };