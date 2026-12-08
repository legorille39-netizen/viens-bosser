import { openDB } from 'idb'

const DB_NAME = 'viens-bosser-db'
const DB_VERSION = 1

let dbPromise = null

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings')
        }
        if (!db.objectStoreNames.contains('subjects')) {
          db.createObjectStore('subjects', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('chapters')) {
          const store = db.createObjectStore('chapters', { keyPath: 'id' })
          store.createIndex('subjectId', 'subjectId')
        }
        if (!db.objectStoreNames.contains('cards')) {
          const store = db.createObjectStore('cards', { keyPath: 'id' })
          store.createIndex('chapterId', 'chapterId')
          store.createIndex('subjectId', 'subjectId')
        }
        if (!db.objectStoreNames.contains('activities')) {
          const store = db.createObjectStore('activities', { keyPath: 'id' })
          store.createIndex('dateKey', 'dateKey')
        }
      },
    })
  }
  return dbPromise
}

export async function loadAllData() {
  const db = await getDB()
  const tx = db.transaction(['settings', 'subjects', 'chapters', 'cards', 'activities'], 'readonly')
  const [settings, subjects, chapters, cards, activities] = await Promise.all([
    tx.objectStore('settings').get('app'),
    tx.objectStore('subjects').getAll(),
    tx.objectStore('chapters').getAll(),
    tx.objectStore('cards').getAll(),
    tx.objectStore('activities').getAll(),
  ])
  await tx.done
  return {
    settings: settings || null,
    subjects: subjects || [],
    chapters: chapters || [],
    cards: cards || [],
    activities: activities || [],
  }
}

export async function saveSettingsRecord(settings) {
  const db = await getDB()
  await db.put('settings', settings, 'app')
}

export async function putRecord(store, record) {
  const db = await getDB()
  await db.put(store, record)
}

export async function putRecords(store, records) {
  if (!records || records.length === 0) return
  const db = await getDB()
  const tx = db.transaction(store, 'readwrite')
  await Promise.all(records.map((record) => tx.store.put(record)))
  await tx.done
}

export async function deleteRecord(store, id) {
  const db = await getDB()
  await db.delete(store, id)
}

export async function deleteRecordsByIndex(store, indexName, value) {
  const db = await getDB()
  const tx = db.transaction(store, 'readwrite')
  const index = tx.store.index(indexName)
  let cursor = await index.openCursor(value)
  while (cursor) {
    await cursor.delete()
    cursor = await cursor.continue()
  }
  await tx.done
}

export async function replaceAllData(data) {
  const db = await getDB()
  const tx = db.transaction(['settings', 'subjects', 'chapters', 'cards', 'activities'], 'readwrite')
  await Promise.all([
    tx.objectStore('settings').clear(),
    tx.objectStore('subjects').clear(),
    tx.objectStore('chapters').clear(),
    tx.objectStore('cards').clear(),
    tx.objectStore('activities').clear(),
  ])
  await tx.objectStore('settings').put(data.settings, 'app')
  await Promise.all((data.subjects || []).map((item) => tx.objectStore('subjects').put(item)))
  await Promise.all((data.chapters || []).map((item) => tx.objectStore('chapters').put(item)))
  await Promise.all((data.cards || []).map((item) => tx.objectStore('cards').put(item)))
  await Promise.all((data.activities || []).map((item) => tx.objectStore('activities').put(item)))
  await tx.done
}

export async function clearAllData() {
  const db = await getDB()
  const tx = db.transaction(['settings', 'subjects', 'chapters', 'cards', 'activities'], 'readwrite')
  await Promise.all([
    tx.objectStore('settings').clear(),
    tx.objectStore('subjects').clear(),
    tx.objectStore('chapters').clear(),
    tx.objectStore('cards').clear(),
    tx.objectStore('activities').clear(),
  ])
  await tx.done
}

export async function getApproximateStorage() {
  if (!navigator.storage || !navigator.storage.estimate) return null
  try {
    const { usage = 0, quota = 0 } = await navigator.storage.estimate()
    return { usage, quota }
  } catch {
    return null
  }
}
