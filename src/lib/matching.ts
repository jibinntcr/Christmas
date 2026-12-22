import crypto from 'node:crypto';

export interface MatchableParticipant {
  id: string;
  city: string;
  state: string;
}

export function cryptoShuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildOptimalCrossCityCycle<T extends MatchableParticipant>(
  users: readonly T[]
): Array<{ giverId: string; receiverId: string }> {
  if (users.length < 2) {
    throw new Error('At least 2 eligible participants are required for matching.');
  }

  let bestOrder = cryptoShuffle(users);
  let bestScore = -1;
  const attempts = Math.min(24, Math.max(6, users.length * 2));

  for (let attempt = 0; attempt < attempts; attempt++) {
    const candidate = attempt === 0 ? bestOrder : cryptoShuffle(users);
    let score = 0;
    for (let i = 0; i < candidate.length; i++) {
      const giver = candidate[i];
      const receiver = candidate[(i + 1) % candidate.length];
      const gCity = giver.city.trim().toLowerCase();
      const rCity = receiver.city.trim().toLowerCase();
      const gState = giver.state.trim().toLowerCase();
      const rState = receiver.state.trim().toLowerCase();

      if (gCity && rCity && gCity !== rCity) score += 2;
      if (gState && rState && gState !== rState) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestOrder = candidate;
    }
  }

  return bestOrder.map((u, idx) => ({
    giverId: u.id,
    receiverId: bestOrder[(idx + 1) % bestOrder.length].id
  }));
}
