import gta6Cover from "../assets/game-covers/gta6.jpg"
import rdr2Cover from "../assets/game-covers/rdr2.jpg"
import gta5Cover from "../assets/game-covers/gta5.jpg"
import cyberpunkCover from "../assets/game-covers/cyberpunk2077.jpg"
import re2Cover from "../assets/game-covers/re2.jpg"
import sekiroCover from "../assets/game-covers/sekiro.jpg"
import itTakesTwoCover from "../assets/game-covers/ittakestwo.jpg"
import spiderman2Cover from "../assets/game-covers/spiderman2.jpg"
import tlou2Cover from "../assets/game-covers/tlou2.jpg"
import alanWake2Cover from "../assets/game-covers/alanwake2.jpg"

export type BeyondCodeGame = {
  title: string
  cover: string
  learned: string
}

export const BEYOND_CODE_GAMES: BeyondCodeGame[] = [
  { title: "Grand Theft Auto VI", cover: gta6Cover, learned: "Open worlds work best when they reward curiosity. The small details make a place feel alive." },
  { title: "Red Dead Redemption 2", cover: rdr2Cover, learned: "Patience, atmosphere and character can carry a story as much as action can." },
  { title: "Grand Theft Auto V", cover: gta5Cover, learned: "A strong sense of place and clear character contrast can make a huge world easy to remember." },
  { title: "Cyberpunk 2077", cover: cyberpunkCover, learned: "Ambitious systems become meaningful when they serve the people and stories inside them." },
  { title: "Resident Evil 2", cover: re2Cover, learned: "Tension comes from limitation: fewer resources can make every decision matter more." },
  { title: "Sekiro: Shadows Die Twice", cover: sekiroCover, learned: "Progress often comes from changing your approach instead of forcing the same solution." },
  { title: "It Takes Two", cover: itTakesTwoCover, learned: "Good collaboration gives both people a meaningful role and keeps the experience moving." },
  { title: "Marvel's Spider-Man 2", cover: spiderman2Cover, learned: "Movement can be a form of storytelling when the world is designed to invite exploration." },
  { title: "The Last of Us Part II", cover: tlou2Cover, learned: "Stories can be uncomfortable and still be worth hearing when they make you reconsider a perspective." },
  { title: "Alan Wake II", cover: alanWake2Cover, learned: "Style, sound and structure can work together to make a game feel like a place you are dreaming through." },
]

export const BEYOND_CODE_LESSONS: [string, string][] = [
  ["Action & Adventure", "Sekiro taught me that progress is usually pattern recognition in disguise. You keep observing, testing, failing and adjusting until the system finally makes sense."],
  ["Open World", "Red Dead Redemption 2 and Cyberpunk 2077 made me appreciate worlds that reward curiosity. The best details are the ones you discover when nobody is asking you to look."],
  ["Horror & Thriller", "Resident Evil 2 and Alan Wake II taught me to stay calm with incomplete information. Pressure makes prioritisation visible."],
  ["Racing & Sports", "Gran Turismo, F1 and cricket games remind me that mastery is incremental. The small improvement is the real win."],
  ["Co-op & Multiplayer", "It Takes Two made cooperation feel like a design language. A good shared experience gives both people something meaningful to do."],
  ["Indie & Unique", "Hollow Knight showed me that a world does not need to explain itself immediately. Curiosity and persistence can be their own reward."],
]

export const BEYOND_CODE_CATALOG: [string, string][] = [
  ["Action & Adventure", "Marvel’s Spider-Man, Spider-Man: Miles Morales, God of War III Remastered, Bloodborne, Ghost of Yōtei, Uncharted, Ratchet & Clank, Mafia: Definitive Edition."],
  ["Open World", "Red Dead Redemption, Red Dead Redemption 2, Grand Theft Auto V, Grand Theft Auto VI, Cyberpunk 2077, The Last of Us Part II, Where Winds Meet."],
  ["Horror & Thriller", "Resident Evil 2, Silent Hill 2, Alan Wake II, Alan Wake Remastered, The Outlast Trials."],
  ["Fighting", "Mortal Kombat 11, Mortal Kombat 1, Injustice 2."],
  ["Racing & Sports", "Gran Turismo 7, F1 25, F1 24, Assetto Corsa Competizione, MotoGP 25, MotoGP 14, Ride 5, Test Drive Unlimited Solar Crown, Rocket League, EA Sports FC 26, EA Sports FC 25, eFootball, NBA 2K25, Cricket 26, Cricket 24."],
  ["Co-op & Multiplayer", "It Takes Two, A Way Out, Fortnite, Monopoly."],
  ["Indie & Unique", "Hollow Knight: Voidheart Edition."],
]
