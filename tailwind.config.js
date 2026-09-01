export default {content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],
  theme: {
    extend: {
      colors: {
        canvas: '#0A0C0F',
        surface: '#12161B',
        raised: '#181D24',
        line: '#242C36',
        ink: '#E8ECF2',
        muted: '#8A96A6',
        faint: '#5C6875',
        accent: '#FFCB2E',
        up: '#3DDC97',
        down: '#FF6B6B',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      transitionTimingFunction: {
        snap: 'cubic-bezier(0.23, 1, 0.32, 1)',
      },
    },
  },
}
