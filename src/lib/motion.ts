export interface Motion {
    position: number;
    velocity: number;
}

const INTRO_TIMES = [0, 0.55, 1.15, 1.6, 3.1, 5.7];
const STIFFNESS = 5;

export const LAST_STAGE = INTRO_TIMES.length - 1;
export const INTRO_SECONDS = INTRO_TIMES[LAST_STAGE];

export const rest = (position: number): Motion => ({ position, velocity: 0 });

export function introAt(seconds: number): Motion {
    const next = INTRO_TIMES.findIndex(time => seconds < time);
    if (next < 0) return rest(LAST_STAGE);
    const start = INTRO_TIMES[next - 1];
    const velocity = 1 / (INTRO_TIMES[next] - start);
    return { position: next - 1 + (seconds - start) * velocity, velocity };
}

export function springStep({ position, velocity }: Motion, target: number, seconds: number): Motion {
    const distance = position - target;
    const pull = velocity + STIFFNESS * distance;
    const decay = Math.exp(-STIFFNESS * seconds);
    const nextDistance = (distance + pull * seconds) * decay;
    const nextVelocity = (velocity - STIFFNESS * pull * seconds) * decay;
    const crossed = nextDistance * distance <= 0;
    const settled = Math.abs(nextDistance) < 0.002 && Math.abs(nextVelocity) < 0.01;
    return crossed || settled ? rest(target) : { position: target + nextDistance, velocity: nextVelocity };
}
