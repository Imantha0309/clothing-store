export type WindState = {
  direction: number; // radians, 0 = to the right
  strength: number; // 0..2
  gust: number; // transient extra push
  baseStrength: number;
  baseDirection: number;
};

type Listener = () => void;

const state: WindState = {
  direction: -0.52,
  strength: 0.32,
  gust: 0,
  baseStrength: 0.32,
  baseDirection: -0.52,
};

const listeners = new Set<Listener>();

export const windStore = {
  getState(): WindState {
    return state;
  },
  set(partial: Partial<WindState>) {
    Object.assign(state, partial);
    listeners.forEach((l) => l());
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  nudge(directionDelta: number, strengthDelta: number) {
    state.direction = state.baseDirection + directionDelta;
    state.strength = Math.max(0, Math.min(2, state.baseStrength + strengthDelta));
  },
  triggerGust(amount: number) {
    state.gust = Math.max(state.gust, amount);
  },
  step(dt: number) {
    // decay gust smoothly
    state.gust *= Math.exp(-dt * 1.8);
    if (state.gust < 0.001) state.gust = 0;
    // ease wind back toward base
    state.direction += (state.baseDirection - state.direction) * Math.min(1, dt * 0.8);
    state.strength += (state.baseStrength - state.strength) * Math.min(1, dt * 0.8);
  },
};
