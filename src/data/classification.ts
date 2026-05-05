import rawData from './data.json';

export interface ArchiveCode {
  code: string;
  title: string;
  description?: string;
  children?: ArchiveCode[];
}

interface RawEntry {
  Kode: string;
  Nomor: number;
  Uraian: string;
}

const buildTree = (data: RawEntry[]): ArchiveCode[] => {
  const map: Record<string, ArchiveCode> = {};
  const roots: ArchiveCode[] = [];

  // Sort data by code length and then alphabetically to ensure parents exist before children
  // (though our current logic doesn't strictly require it if we use the map correctly)
  const sortedData = [...data].sort((a, b) => a.Kode.localeCompare(b.Kode, undefined, { numeric: true }));

  // 1. Create all nodes
  sortedData.forEach(item => {
    // Strip the code from the start of Uraian to get the title
    // Some entries have "000 UMUM", others might just have "UMUM"
    let title = item.Uraian;
    if (title.startsWith(item.Kode)) {
      title = title.slice(item.Kode.length).trim();
    }
    // Remove leading punctuation common in these datasets
    title = title.replace(/^[\s.\-:]+/, '');

    map[item.Kode] = {
      code: item.Kode,
      title: title || item.Kode,
      children: []
    };
  });

  // 2. Build references
  sortedData.forEach(item => {
    const code = item.Kode;
    const segments = code.split('.');
    
    if (segments.length === 1) {
      roots.push(map[code]);
    } else {
      // Find the direct parent
      const parentCode = segments.slice(0, -1).join('.');
      if (map[parentCode]) {
        map[parentCode].children?.push(map[code]);
      } else {
        // If direct parent missing, try to find the closest ancestor
        let ancestorFound = false;
        for (let i = segments.length - 2; i >= 1; i--) {
          const ancestorCode = segments.slice(0, i).join('.');
          if (map[ancestorCode]) {
            map[ancestorCode].children?.push(map[code]);
            ancestorFound = true;
            break;
          }
        }
        if (!ancestorFound) {
          roots.push(map[code]);
        }
      }
    }
  });

  return roots;
};

export const archiveClassification: ArchiveCode[] = buildTree(rawData as RawEntry[]);

