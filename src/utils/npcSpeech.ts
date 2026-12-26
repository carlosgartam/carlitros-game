export function nextNpcPhrase(
  npcId: string,
  phrases: readonly string[],
  previousPhrases: Map<string, string>,
) {
  if (phrases.length === 0) {
    throw new Error(`NPC "${npcId}" must have at least one phrase.`)
  }

  const previous = previousPhrases.get(npcId)
  const choices = phrases.filter((phrase) => phrase !== previous)
  const availablePhrases = choices.length > 0 ? choices : phrases
  const phrase = availablePhrases[Math.floor(Math.random() * availablePhrases.length)]
  previousPhrases.set(npcId, phrase)
  return phrase
}
