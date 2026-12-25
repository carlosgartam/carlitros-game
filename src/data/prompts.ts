export interface Prompt {
  title: string
  prompt: string
  timeLimitSec: number
}

export const PROMPTS: Prompt[] = [
  {
    title: 'Excusa imposible',
    prompt: 'Escribe la excusa más ridícula para llegar tarde a una cita.',
    timeLimitSec: 60,
  },
  {
    title: 'Invento inútil',
    prompt: 'Inventa un producto completamente inútil que aun asi todos querrían.',
    timeLimitSec: 60,
  },
  {
    title: 'Nuevo superpoder',
    prompt: 'Describe un superpoder absurdo que solo sea útil los lunes.',
    timeLimitSec: 60,
  },
  {
    title: 'Mensaje extraterrestre',
    prompt: 'Escribe el primer mensaje que enviarías a una civilización alienígena.',
    timeLimitSec: 75,
  },
  {
    title: 'Regla nueva',
    prompt: 'Propón una ley nueva que debería existir solo dentro de este juego.',
    timeLimitSec: 60,
  },
  {
    title: 'Título épico',
    prompt: 'Ponle un título épico a un día normal de ir a comprar pan.',
    timeLimitSec: 45,
  },
  {
    title: 'Plan secreto',
    prompt: 'Crea un plan secreto que parezca peligroso pero sea muy aburrido.',
    timeLimitSec: 75,
  },
  {
    title: 'Animal famoso',
    prompt: 'Escribe el apodo más gracioso para un animal famoso.',
    timeLimitSec: 45,
  },
]
