import { z } from 'zod';
/** Original stylized vector artwork created for LuLu. Not diagnostic botanical plates. */
export const illustrationIds = [
  'fir',
  'spruce',
  'pine',
  'cedar',
  'cypress',
  'arborvitae',
  'juniper',
  'hemlock',
  'deciduous',
  'oak',
  'maple',
  'fern',
  'flower',
  'rose',
  'orchid',
  'lily',
  'herb',
  'succulent',
  'cactus',
  'vegetable',
  'fruit',
  'grass',
  'vine',
  'leaf',
] as const;
export type IllustrationId = (typeof illustrationIds)[number];
export type Illustration = {
  id: IllustrationId;
  label: string;
  category: string;
  paths: string[];
};
const conifer = (spread: number, layers = 6): string[] => {
  const p = ['M50 90V12'];
  for (let i = 0; i < layers; i++) {
    const y = 22 + i * 10;
    const w = (spread * (i + 2)) / 8;
    p.push(`M50 ${y + 12}L${50 - w} ${y - 3}M50 ${y + 12}L${50 + w} ${y - 3}`);
  }
  return p;
};
const leaf = 'M50 82C17 74 12 28 68 15C88 47 78 76 50 82ZM50 82L66 25M56 65L35 47M61 45L73 35';
const flower = [
  'M50 91V48M50 75C32 76 24 66 20 57C37 53 48 62 50 75M50 63C68 64 76 54 80 45C63 41 52 50 50 63',
  'M50 43C28 60 17 39 33 29C18 13 40 1 50 20C60 1 82 13 67 29C83 39 72 60 50 43Z',
  'M50 26A8 8 0 1 0 50 42A8 8 0 1 0 50 26',
];
export const illustrations: Illustration[] = [
  { id: 'fir', label: 'Fir', category: 'Conifer', paths: conifer(35) },
  {
    id: 'spruce',
    label: 'Spruce',
    category: 'Conifer',
    paths: ['M50 91V12M50 12L27 40H37L19 62H32L12 83H88L68 62H81L63 40H73Z'],
  },
  {
    id: 'pine',
    label: 'Pine',
    category: 'Conifer',
    paths: [
      'M50 91L48 39M49 65L25 39M49 65L75 34M48 43L30 17M48 43L59 12M25 39L14 13M25 39L31 10M25 39L10 26M75 34L67 10M75 34L90 14M75 34L91 32M48 43L48 13',
    ],
  },
  {
    id: 'cedar',
    label: 'Cedar',
    category: 'Conifer',
    paths: [
      'M49 91L51 12',
      ...conifer(29, 5).slice(1),
      'M21 72L18 59M79 72L82 59M33 43L32 30M66 43L68 30',
    ],
  },
  {
    id: 'cypress',
    label: 'Cypress',
    category: 'Conifer',
    paths: [
      'M50 92V19M50 12C45 28 22 48 28 70C33 87 67 87 72 70C78 48 55 28 50 12ZM50 71L34 58M50 59L65 44M50 45L42 34',
    ],
  },
  {
    id: 'arborvitae',
    label: 'Arborvitae',
    category: 'Conifer',
    paths: [
      'M50 91V12',
      ...conifer(26, 5).slice(1),
      'M50 34L41 17M50 34L59 17M30 52L27 33M70 52L73 33M24 65L18 46M76 65L82 46',
    ],
  },
  {
    id: 'juniper',
    label: 'Juniper',
    category: 'Conifer',
    paths: [
      'M47 91L54 15M49 68L24 43M50 54L76 28M52 36L35 17M24 43L16 26M24 43L30 25M76 28L84 14M76 28L64 16',
      'M34 61a5 5 0 1 0 10 0a5 5 0 1 0-10 0M60 50a5 5 0 1 0 10 0a5 5 0 1 0-10 0',
    ],
  },
  {
    id: 'hemlock',
    label: 'Hemlock',
    category: 'Conifer',
    paths: [
      'M45 91L55 16',
      ...Array.from(
        { length: 6 },
        (_, i) =>
          `M${46 + i} ${76 - i * 9}L${22 + i * 3} ${61 - i * 8}M${46 + i} ${76 - i * 9}L${78 - i * 3} ${66 - i * 8}`,
      ),
    ],
  },
  {
    id: 'deciduous',
    label: 'Deciduous tree',
    category: 'Tree',
    paths: [
      'M50 92V46M50 70L34 54M50 61L68 44M34 71C10 71 8 45 25 40C15 21 39 9 50 22C65 4 87 23 77 39C98 49 84 75 66 69Z',
    ],
  },
  {
    id: 'oak',
    label: 'Oak',
    category: 'Tree',
    paths: [
      'M46 91L55 22M49 80C28 83 20 69 31 61C12 57 20 41 32 43C19 29 34 18 43 28C40 7 58 8 60 22C75 12 85 28 71 39C92 38 91 56 74 58C90 70 71 84 60 75L49 80Z',
    ],
  },
  {
    id: 'maple',
    label: 'Maple',
    category: 'Tree',
    paths: [
      'M50 93V29M50 80L19 67L29 58L11 36L33 41L35 20L45 30L50 9L58 30L67 20L68 41L90 36L72 58L82 67Z',
    ],
  },
  {
    id: 'fern',
    label: 'Fern',
    category: 'Foliage',
    paths: [
      'M41 93Q57 53 59 12',
      ...Array.from({ length: 7 }, (_, i) => {
        const y = 24 + i * 9,
          x = 59 - i * 2,
          w = 6 + i * 2;
        return `M${x} ${y + 6}Q${x - w - 5} ${y + 5} ${x - w} ${y - 5}Q${x - 1} ${y - 3} ${x} ${y + 6}Q${x + w + 8} ${y + 2} ${x + w + 5} ${y - 8}Q${x + 3} ${y - 5} ${x} ${y + 6}`;
      }),
    ],
  },
  { id: 'flower', label: 'Flower', category: 'Flower', paths: flower },
  {
    id: 'rose',
    label: 'Rose',
    category: 'Flower',
    paths: [
      flower[0],
      'M50 50C27 51 20 31 29 19C35 9 48 13 50 19C54 9 71 11 76 24C83 44 66 52 50 50ZM50 19C35 21 34 36 50 40C69 39 65 20 50 19ZM50 27C42 27 42 35 51 35',
    ],
  },
  {
    id: 'orchid',
    label: 'Orchid',
    category: 'Flower',
    paths: [
      'M50 91Q60 67 50 50M50 50C24 52 11 39 19 28C30 14 45 30 50 39C43 18 45 9 53 10C64 10 68 28 56 38C76 16 93 26 85 42C78 51 65 52 58 48C73 69 58 78 51 61C41 81 22 68 43 50Z',
    ],
  },
  {
    id: 'lily',
    label: 'Lily',
    category: 'Flower',
    paths: [
      'M50 92V53M50 74Q30 73 19 54Q42 57 50 74M50 56C28 47 24 30 17 19C33 20 42 32 47 44C42 24 48 13 52 9C64 25 61 36 55 45C68 26 78 22 86 23C78 44 68 58 50 56ZM50 53V32',
    ],
  },
  {
    id: 'herb',
    label: 'Herb',
    category: 'Herb',
    paths: [
      'M50 92V14',
      'M50 75C27 78 19 66 20 55C38 53 47 60 50 75ZM50 57C67 59 80 48 79 36C62 35 53 43 50 57ZM50 39C34 42 25 31 27 22C43 21 48 27 50 39ZM50 22C50 9 60 8 64 10C65 18 60 25 50 28',
    ],
  },
  {
    id: 'succulent',
    label: 'Succulent',
    category: 'Succulent',
    paths: [
      'M50 82C23 82 13 58 14 37C33 39 44 56 50 72C44 45 42 25 50 12C62 28 62 51 54 72C66 47 76 39 88 37C88 60 74 83 50 82ZM51 82C27 93 14 75 12 65M51 82C71 93 87 80 91 65',
    ],
  },
  {
    id: 'cactus',
    label: 'Cactus',
    category: 'Succulent',
    paths: [
      'M40 91V28C40 12 60 12 60 28V91M40 63H26C18 63 14 58 14 49V37C14 27 26 27 26 37V48H40M60 53H73V29C73 19 85 19 85 29V51C85 61 78 66 60 66M50 26V83',
    ],
  },
  {
    id: 'vegetable',
    label: 'Vegetable',
    category: 'Edible garden',
    paths: [
      'M45 35C22 34 23 53 31 65L50 91L69 65C80 47 72 34 55 35ZM50 37L38 12M50 37V10M50 37L65 14M34 49L46 52M56 62L66 59M43 70L51 72',
    ],
  },
  {
    id: 'fruit',
    label: 'Fruit',
    category: 'Edible garden',
    paths: [
      'M51 34C33 18 15 37 20 60C24 79 37 92 50 82C65 92 80 72 82 54C84 35 67 23 51 34ZM51 34Q49 18 58 11M55 22C62 8 78 10 83 14C78 25 65 30 55 22',
    ],
  },
  {
    id: 'grass',
    label: 'Grass',
    category: 'Grass',
    paths: [
      'M50 91Q53 49 42 12M50 91Q36 51 14 34M50 91Q65 51 84 24M50 91Q26 67 13 64M50 91Q66 66 89 53M50 91Q67 31 61 13',
    ],
  },
  {
    id: 'vine',
    label: 'Vine',
    category: 'Climber',
    paths: [
      'M39 93C29 70 72 56 54 35C40 17 54 8 64 15',
      'M46 75C25 79 17 68 19 57C35 52 43 62 46 75ZM58 51C72 55 86 44 81 30C66 26 57 36 58 51ZM51 32C30 37 24 25 28 14C41 10 50 19 51 32',
    ],
  },
  {
    id: 'leaf',
    label: 'Botanical leaf',
    category: 'General botanical',
    paths: [leaf],
  },
];
export const getIllustration = (id: string) =>
  illustrations.find((item) => item.id === id) ?? illustrations[23];
export type MatchLevel = 'species' | 'genus' | 'family' | 'category' | 'fallback';
export const libraryEntrySchema = z.object({
  id: z.string().min(1).max(80),
  label: z.string().min(1).max(80),
  category: z.string().max(80),
  species: z.array(z.string().max(160)).max(100),
  genera: z.array(z.string().max(80)).max(100),
  families: z.array(z.string().max(80)).max(100),
  svg_path: z
    .string()
    .min(1)
    .max(20000)
    .regex(/^[MmLlHhVvCcSsQqTtAaZz0-9eE+.,\s-]+$/),
});
export type LibraryEntry = z.infer<typeof libraryEntrySchema>;
export const artworkSnapshotSchema = z.object({
  id: z.string().min(1).max(80),
  label: z.string().max(80),
  category: z.string().max(80),
  paths: z
    .array(
      z
        .string()
        .min(1)
        .max(20000)
        .regex(/^[MmLlHhVvCcSsQqTtAaZz0-9eE+.,\s-]+$/),
    )
    .min(1)
    .max(30),
});
export function recommendIllustration(
  taxon?: { scientificName?: string; genus?: string; family?: string },
  category?: string,
  library: LibraryEntry[] = [],
): { id: string; level: MatchLevel; description: string } {
  const genera: Record<string, IllustrationId> = {
    abies: 'fir',
    picea: 'spruce',
    pinus: 'pine',
    cedrus: 'cedar',
    cupressus: 'cypress',
    thuja: 'arborvitae',
    juniperus: 'juniper',
    tsuga: 'hemlock',
    quercus: 'oak',
    acer: 'maple',
    rosa: 'rose',
    lilium: 'lily',
    salvia: 'herb',
    mentha: 'herb',
    opuntia: 'cactus',
    vitis: 'vine',
  };
  const families: Record<string, IllustrationId> = {
    pinaceae: 'pine',
    cupressaceae: 'cypress',
    orchidaceae: 'orchid',
    poaceae: 'grass',
    cactaceae: 'cactus',
    polypodiaceae: 'fern',
    rosaceae: 'flower',
    lamiaceae: 'herb',
    crassulaceae: 'succulent',
  };
  const normalize = (value?: string) => value?.trim().toLowerCase();
  const species = normalize(taxon?.scientificName),
    genus = normalize(taxon?.genus) || normalize(taxon?.scientificName?.split(' ')[0]),
    family = normalize(taxon?.family);
  const match = (field: 'species' | 'genera' | 'families', value?: string) =>
    value
      ? library.find((item) => item[field].some((entry) => normalize(entry) === value))
      : undefined;
  const speciesMatch = match('species', species);
  if (speciesMatch)
    return {
      id: speciesMatch.id,
      level: 'species',
      description: 'Species library match · stylized illustration',
    };
  const genusMatch = match('genera', genus);
  if (genusMatch)
    return {
      id: genusMatch.id,
      level: 'genus',
      description: 'Genus match · stylized illustration',
    };
  if (genus && genera[genus])
    return {
      id: genera[genus],
      level: 'genus',
      description: 'Genus match · stylized illustration',
    };
  const familyMatch = match('families', family);
  if (familyMatch)
    return {
      id: familyMatch.id,
      level: 'family',
      description: 'Family match · stylized illustration',
    };
  if (family && families[family])
    return {
      id: families[family],
      level: 'family',
      description: 'Family match · stylized illustration',
    };
  const general = [...library, ...illustrations].find(
    (item) => normalize(item.category) === normalize(category),
  );
  if (general)
    return {
      id: general.id,
      level: 'category',
      description: 'General botanical category',
    };
  return {
    id: 'leaf',
    level: 'fallback',
    description: 'General botanical illustration',
  };
}
