import type {
  CharacterDefinition,
  LocationDefinition,
  NPCDefinition,
  DialogueLine,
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
    dialogueId: 'uela-chelo-puchero',
    accentColor: '#f59e0b',
  },
]

export const DIALOGUES: Record<string, DialogueLine[]> = {
  'uela-chelo-puchero': [
    {
      speaker: 'Uela Chelo',
      text: '"No aneu descalços per la cuina per l\'amor de Déu!"',
    },
    {
      speaker: 'Uela Chelo',
      text: 'Este puchero porta un poquet de tot: bonica, garrofó i molta paciència.',
    },
    {
      speaker: 'Uela Chelo',
      text: 'El secreto està en anar a foc lent i donar-li voltes sense pressa.',
    },
    {
      speaker: 'Uela Chelo',
      text: 'Quan bull, ja sabràs que està a casa, fill meu.',
    },
  ],
}
