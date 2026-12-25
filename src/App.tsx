import { useCallback, useEffect, useState } from 'react'
import { CHARACTERS } from './data/locations'
import { CharacterSelectScreen } from './components/CharacterSelectScreen'
import { TownWorldScreen } from './components/TownWorldScreen'
import { GrandmaHouseScreen } from './components/GrandmaHouseScreen'
import type {
  CharacterId,
  WorldPosition,
  WorldSaveData,
} from './types/world'

const WORLD_SAVE_KEY = 'carlitros-world-save'

const DEFAULT_SAVE: WorldSaveData = {
  characterId: null,
  position: { x: 470, y: 430, direction: 'down' },
  lastLocation: 'town',
  conversationFlags: {},
}

type Scene = 'character-select' | 'town' | 'grandma-house'

function loadWorldSave(): WorldSaveData {
  try {
    const saved = window.localStorage.getItem(WORLD_SAVE_KEY)
    if (!saved) return DEFAULT_SAVE

    const parsed = JSON.parse(saved) as Partial<WorldSaveData>
    const validCharacter = CHARACTERS.some(
      (character) => character.id === parsed.characterId,
    )
    const position = parsed.position
    if (
      !validCharacter ||
      !position ||
      typeof position.x !== 'number' ||
      typeof position.y !== 'number'
    ) {
      return DEFAULT_SAVE
    }

    return {
      characterId: parsed.characterId as CharacterId,
      position: {
        x: position.x,
        y: position.y,
        direction: position.direction ?? 'down',
      },
      lastLocation:
        parsed.lastLocation === 'grandma-house' ? 'grandma-house' : 'town',
      conversationFlags:
        parsed.conversationFlags && typeof parsed.conversationFlags === 'object'
          ? parsed.conversationFlags
          : {},
    }
  } catch {
    return DEFAULT_SAVE
  }
}

function App() {
  const [initialSave] = useState(loadWorldSave)
  const [save, setSave] = useState<WorldSaveData>(initialSave)
  const [scene, setScene] = useState<Scene>(
    initialSave.characterId ? 'town' : 'character-select',
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(WORLD_SAVE_KEY, JSON.stringify(save))
    } catch {
      // The game remains playable if storage is unavailable.
    }
  }, [save])

  const updatePosition = useCallback((position: WorldPosition) => {
    setSave((current) =>
      current.position.x === position.x &&
      current.position.y === position.y &&
      current.position.direction === position.direction
        ? current
        : { ...current, position },
    )
  }, [])

  const enterLocation = useCallback((locationId: string) => {
    if (locationId === 'grandma-house') {
      setSave((current) => ({ ...current, lastLocation: 'grandma-house' }))
      setScene('grandma-house')
    }
  }, [])

  const selectedCharacter = CHARACTERS.find(
    (character) => character.id === save.characterId,
  )

  if (scene === 'character-select') {
    return (
      <CharacterSelectScreen
        selectedId={save.characterId}
        canChange={Boolean(save.characterId)}
        onSelect={(characterId) =>
          setSave((current) => ({ ...current, characterId }))
        }
        onContinue={() => {
          if (save.characterId) setScene('town')
        }}
      />
    )
  }

  if (!selectedCharacter) {
    return (
      <CharacterSelectScreen
        selectedId={null}
        canChange={false}
        onSelect={(characterId) =>
          setSave((current) => ({ ...current, characterId }))
        }
        onContinue={() => {
          if (save.characterId) setScene('town')
        }}
      />
    )
  }

  if (scene === 'grandma-house') {
    return (
      <GrandmaHouseScreen
        character={selectedCharacter}
        onGreet={() =>
          setSave((current) => ({
            ...current,
            conversationFlags: {
              ...current.conversationFlags,
              greetedUelaChelo: true,
            },
          }))
        }
        onExit={() => {
          setSave((current) => ({
            ...current,
            lastLocation: 'town',
            position: { x: 470, y: 430, direction: 'down' },
          }))
          setScene('town')
        }}
      />
    )
  }

  return (
    <TownWorldScreen
      character={selectedCharacter}
      initialPosition={save.position}
      onPositionChange={updatePosition}
      onEnterLocation={enterLocation}
      onChangeCharacter={() => setScene('character-select')}
    />
  )
}

export default App