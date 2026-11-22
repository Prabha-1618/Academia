/**
 * ==============================================================================
 * ACADEMIA — Notes Attachments IndexedDB Layer
 * "Your Student Life, Organized."
 * Stores binary file/image data for note attachments.
 * Key design: metadata lives in localStorage (with notesList),
 *             actual binary data lives in IndexedDB.
 * ==============================================================================
 */

const NotesAttachmentsDB = (() => {
  const DB_NAME    = "skillsprint_attachments_v1";
  const STORE_NAME = "attachments";
  const DB_VERSION = 1;

  let _db = null;

  /* ── Open (or create) the IndexedDB database ─────────────────────────── */
  function openDB() {
    return new Promise((resolve, reject) => {
      if (_db) { resolve(_db); return; }

      const req = indexedDB.open(DB_NAME, DB_VERSION);

      req.onupgradeneeded = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          // Each record: { id, noteId, name, type, size, data (ArrayBuffer), createdAt }
          const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
          store.createIndex("noteId", "noteId", { unique: false });
        }
      };

      req.onsuccess = e => { _db = e.target.result; resolve(_db); };
      req.onerror   = e => reject(e.target.error);
    });
  }

  /* ── Save a single attachment record ─────────────────────────────────── */
  async function saveAttachment(record) {
    // record = { id, noteId, name, type, size, data (ArrayBuffer | Blob), createdAt }
    const db = await openDB();
    return new Promise((resolve, reject) => {
      // Convert Blob to ArrayBuffer if needed
      const persist = async () => {
        let data = record.data;
        if (data instanceof Blob) {
          data = await data.arrayBuffer();
        }
        const tx    = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        store.put({ ...record, data });
        tx.oncomplete = () => resolve(record.id);
        tx.onerror    = e => reject(e.target.error);
      };
      persist();
    });
  }

  /* ── Load all attachments for a given noteId ─────────────────────────── */
  async function getAttachmentsByNoteId(noteId) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx    = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const idx   = store.index("noteId");
      const req   = idx.getAll(noteId);
      req.onsuccess = e => resolve(e.target.result || []);
      req.onerror   = e => reject(e.target.error);
    });
  }

  /* ── Load one attachment by its ID ───────────────────────────────────── */
  async function getAttachment(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx    = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req   = store.get(id);
      req.onsuccess = e => resolve(e.target.result || null);
      req.onerror   = e => reject(e.target.error);
    });
  }

  /* ── Delete one attachment by ID ─────────────────────────────────────── */
  async function deleteAttachment(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx    = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror    = e => reject(e.target.error);
    });
  }

  /* ── Delete ALL attachments for a noteId (called when note is deleted) ─ */
  async function deleteAttachmentsByNoteId(noteId) {
    const records = await getAttachmentsByNoteId(noteId);
    await Promise.all(records.map(r => deleteAttachment(r.id)));
  }

  /* ── Convert stored ArrayBuffer → Object URL for display ─────────────── */
  function arrayBufferToObjectURL(buffer, mimeType) {
    const blob = new Blob([buffer], { type: mimeType });
    return URL.createObjectURL(blob);
  }

  /* ── Public API ───────────────────────────────────────────────────────── */
  return {
    saveAttachment,
    getAttachmentsByNoteId,
    getAttachment,
    deleteAttachment,
    deleteAttachmentsByNoteId,
    arrayBufferToObjectURL
  };
})();
