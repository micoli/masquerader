export const frRealLife = {
  create: 'Partie réelle',
  createNote: 'Dans une vraie maison, avec les planches de QR codes.',
  loading: 'Chargement du mode réel…',
  loadFailed: 'Impossible de charger le mode réel. Vérifiez la connexion, puis réessayez.',
  lobby: 'Partie réelle',
  playerCount: (count: number, max: number) => `${count} joueurs sur ${max}`,
  host: 'hôte',
  away: 'absent',
  remove: 'Retirer',
  confirmRemove: (name: string) => `Retirer ${name} de la partie ?`,
  keepAwake: 'La partie tourne sur ce téléphone : gardez l’écran allumé et cette page ouverte, sinon elle s’arrête pour tout le monde.',
  settings: 'Réglages',
  scatterSeconds: 'Dispersion (s)',
  boilerSeconds: 'Chaudière (s)',
  playing: 'La manche est en cours.',
}

export type RealLifeMessages = typeof frRealLife
