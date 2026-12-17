/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Minimal stand-in for react-native-reanimated in Jest (it has no native side here).
 * Animations resolve to their final value at once. Tests can switch reduced motion
 * on with `__setReducedMotion(true)` and must switch it off again afterwards.
 */
const React = require('react');
const { View } = require('react-native');

let reducedMotion = false;

const useSharedValue = (initial) => {
  const [, setTick] = React.useState(0);
  const ref = React.useRef(null);
  if (ref.current === null) {
    let current = initial;
    ref.current = {
      get value() {
        return current;
      },
      // Like the real thing, a change repaints the components that read it.
      set value(next) {
        if (next !== current) {
          current = next;
          setTick((tick) => tick + 1);
        }
      },
    };
  }
  return ref.current;
};

const Animated = { View: React.forwardRef((props, ref) => React.createElement(View, { ...props, ref })) };

module.exports = {
  __esModule: true,
  default: Animated,
  ...Animated,
  useSharedValue,
  useAnimatedStyle: (fn) => fn(),
  withTiming: (value) => value,
  useReducedMotion: () => reducedMotion,
  __setReducedMotion: (value) => {
    reducedMotion = value;
  },
};
