import { openDB } from "idb";

const DB_NAME = "MahasiswaDB";
const STORE_NAME = "mahasiswa";
const DB_VERSION = 1;

export const initDB = async () => {
  return await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    },
  });
};

export const tambahMahasiswaDB = async (data) => {
  const db = await openDB(DB_NAME, DB_VERSION);
  await db.add(STORE_NAME, data);
};

export const ambilSemuaMahasiswaDB = async () => {
  const db = await openDB(DB_NAME, DB_VERSION);
  const allData = await db.getAll(STORE_NAME);
  return allData || [];
};

export const hapusMahasiswaDB = async (id) => {
  const db = await openDB(DB_NAME, DB_VERSION);
  await db.delete(STORE_NAME, id);
};

export const updateMahasiswaDB = async (id, data) => {
  const db = await openDB(DB_NAME, DB_VERSION);
  await db.put(STORE_NAME, data);
};
