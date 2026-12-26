import type {
  CharacterDefinition,
  LocationDefinition,
  NPCDefinition,
} from '../types/world'

export const CHARACTERS: CharacterDefinition[] = [
  {
    id: 'valentina',
    name: 'Valentina',
    description: 'Curiosa y alegre, siempre busca una nueva senda.',
    primaryColor: '#171a20',
    accentColor: '#f4eee3',
    hairColor: '#7c2d12',
    portraitUrl: '/assets/fotovalentina.png',
    detailColor: '#d9d4c9',
    pantsColor: '#ece8df',
    outfitStyle: 'cardigan',
  },
  {
    id: 'barbara',
    name: 'Bárbara',
    description: 'Práctica y risueña, conoce todos los rincones del pueblo.',
    primaryColor: '#202126',
    accentColor: '#743f32',
    hairColor: '#4c1d95',
    portraitUrl: '/assets/fotobarbara.png',
    detailColor: '#3e3a40',
    pantsColor: '#704637',
    outfitStyle: 'plain',
  },
  {
    id: 'joan',
    name: 'Joan',
    description: 'Tranquilo y observador, nunca tiene prisa.',
    primaryColor: '#23283c',
    accentColor: '#55728b',
    hairColor: '#92400e',
    portraitUrl: '/assets/fotojoan.png',
    detailColor: '#55728b',
    pantsColor: '#878783',
    outfitStyle: 'blue-stripes',
  },
  {
    id: 'pepe',
    name: 'Pepe',
    description: 'Entusiasta y sociable, saluda a todo el mundo.',
    primaryColor: '#222638',
    accentColor: '#c8b188',
    hairColor: '#78350f',
    portraitUrl: '/assets/fotopepe.png',
    detailColor: '#c8b188',
    pantsColor: '#8d8982',
    outfitStyle: 'tan-stripes',
  },
]

export const UELA_CHELO_SPRITE = {
  primaryColor: '#705642',
  pantsColor: '#786b5d',
  detailColor: '#d8c6ae',
  hairColor: '#aaa6a0',
  outfitStyle: 'plain',
} satisfies Pick<
  CharacterDefinition,
  'primaryColor' | 'pantsColor' | 'detailColor' | 'hairColor' | 'outfitStyle'
>

export const LOCATIONS: LocationDefinition[] = [
  {
    id: 'grandma-house',
    name: 'Casa de la Uela',
    kind: 'house',
    exterior: {
      id: 'grandma-door',
      x: 133,
      y: 304,
      width: 40,
      height: 46,
      label: 'Entrar',
      locationId: 'grandma-house',
      kind: 'house',
    },
    interior: {
      title: 'Casa de la Uela',
    },
  },
]

export const NPCS: NPCDefinition[] = [
  {
    id: 'uela-chelo',
    name: 'Uela Chelo',
    x: 500,
    y: 382,
    locationId: 'grandma-house',
    phraseSetId: 'uela-chelo-puchero',
    accentColor: '#f59e0b',
  },
]

export const NPC_PHRASES: Record<string, string[]> = {
  'uela-chelo-puchero': [
    'No aneu descalços per la cuina per l\'amor de Déu!',
    'Aii mare mare mare!',
    'Jo se que estem a 22 de Juliol, pero un arroset de puxero sempre fa goig veriitat?',
    'Has vist al mèu novio? Ja saps que no em referisc al Uelo Paco',
  ],
}
