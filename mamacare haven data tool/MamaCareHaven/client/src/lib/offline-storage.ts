import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface MamaCareDB extends DBSchema {
  photos: {
    key: string;
    value: {
      id: string;
      blob: Blob;
      name: string;
      type: string;
      submissionId?: string;
      timestamp: number;
    };
  };
  submissions: {
    key: string;
    value: {
      id: string;
      data: any;
      timestamp: number;
      synced: boolean;
    };
  };
  queue: {
    key: string;
    value: {
      id: string;
      type: 'submission' | 'photo';
      data: any;
      timestamp: number;
    };
  };
}

class OfflineStorage {
  private db: IDBPDatabase<MamaCareDB> | null = null;

  async init() {
    if (!this.db) {
      this.db = await openDB<MamaCareDB>('mamacare-offline', 1, {
        upgrade(db) {
          db.createObjectStore('photos', { keyPath: 'id' });
          db.createObjectStore('submissions', { keyPath: 'id' });
          db.createObjectStore('queue', { keyPath: 'id' });
        },
      });
    }
    return this.db;
  }

  async storePhoto(file: File, submissionId?: string): Promise<string> {
    const db = await this.init();
    const id = `photo_${Date.now()}_${Math.random()}`;
    
    await db.add('photos', {
      id,
      blob: file,
      name: file.name,
      type: file.type,
      submissionId,
      timestamp: Date.now(),
    });

    return id;
  }

  async getPhoto(id: string): Promise<Blob | null> {
    const db = await this.init();
    const photo = await db.get('photos', id);
    return photo ? photo.blob : null;
  }

  async getPhotosBySubmission(submissionId: string): Promise<Array<{id: string, blob: Blob, name: string}>> {
    const db = await this.init();
    const tx = db.transaction('photos', 'readonly');
    const photos = await tx.store.getAll();
    
    return photos
      .filter(photo => photo.submissionId === submissionId)
      .map(photo => ({
        id: photo.id,
        blob: photo.blob,
        name: photo.name,
      }));
  }

  async storeSubmission(data: any): Promise<string> {
    const db = await this.init();
    const id = `submission_${Date.now()}_${Math.random()}`;
    
    await db.add('submissions', {
      id,
      data,
      timestamp: Date.now(),
      synced: false,
    });

    return id;
  }

  async getUnsynced(): Promise<Array<{id: string, data: any}>> {
    const db = await this.init();
    const tx = db.transaction('submissions', 'readonly');
    const submissions = await tx.store.getAll();
    
    return submissions
      .filter(s => !s.synced)
      .map(s => ({ id: s.id, data: s.data }));
  }

  async markAsSynced(id: string) {
    const db = await this.init();
    const submission = await db.get('submissions', id);
    if (submission) {
      submission.synced = true;
      await db.put('submissions', submission);
    }
  }

  async clearSynced() {
    const db = await this.init();
    const tx = db.transaction('submissions', 'readwrite');
    const submissions = await tx.store.getAll();
    
    for (const submission of submissions) {
      if (submission.synced) {
        await tx.store.delete(submission.id);
      }
    }
  }

  async getQueueCount(): Promise<number> {
    const db = await this.init();
    const unsynced = await this.getUnsynced();
    return unsynced.length;
  }
}

export const offlineStorage = new OfflineStorage();
