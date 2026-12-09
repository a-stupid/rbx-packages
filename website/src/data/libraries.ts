import type { LibraryDoc } from '../types/library';
import { signalLibrary } from './libraries/signal';

/**
 * Central Library Registry
 * เพิ่มไลบรารีใหม่ในอนาคตได้โดยสร้างไฟล์ใน src/data/libraries/<name>.ts
 * แล้วนำมาเพิ่มในอาร์เรย์ LIBRARIES ด้านล่างนี้
 */
export const LIBRARIES: LibraryDoc[] = [signalLibrary];

export function getLibraryById(id: string): LibraryDoc | undefined {
  return LIBRARIES.find((lib) => lib.id === id);
}
