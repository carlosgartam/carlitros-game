export type CharacterId = 'valentina' | 'barbara' | 'joan' | 'pepe'

export interface CharacterDefinition {
  id: CharacterId
  name: string
  description: string
  primaryColor: string
  accentColor: string
  hairColor: string
  portraitUrl: string
  detailColor: string
  pantsColor: string
  outfitStyle: 'plain' | 'blue-stripes' | 'tan-stripes' | 'cardigan'
}

export interface WorldPosition {
  x: number
  y: number
  direction: 'up' | 'down' | 'left' | 'right'
}

export interface Portal {
  id: string
  x: number
  y: number
  width: number
  height: number
  label: string
  locationId: string
  kind: 'house' | 'shop' | 'square'
}

export interface LocationDefinition {
  id: string
  name: string
  kind: 'house' | 'shop' | 'square'
  exterior: Portal
  interior: {
    title: string
  }
}

export interface NPCDefinition {
  id: string
  name: string
  x: number
  y: number
  locationId: 'town' | 'grandma-house'
  dialogueId: string
  accentColor: string
}

export interface DialogueLine {
  speaker: string
  text: string
}

export interface WorldSaveData {
  characterId: CharacterId | null
  position: WorldPosition
  lastLocation: 'town' | 'grandma-house'
  conversationFlags: Record<string, boolean>
}
