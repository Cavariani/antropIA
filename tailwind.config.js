/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'panel-dark': '#0b0c10',
        'panel-light': '#1f2833',
        'neon-cyan': '#45f3ff', // O ciano elétrico do Fresh Air
        'neon-green': '#00ff9d', // O verde do God Particle
        'knob-metal': '#2d3436',
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(69, 243, 255, 0.3)',
        'glow-green': '0 0 20px rgba(0, 255, 157, 0.2)',
        'inner-depth': 'inset 0 4px 10px rgba(0,0,0,0.8)',
      },
      fontFamily: {
        'display': ['"SF Mono"', '"Roboto Mono"', 'monospace'], // Para o chat
      }
    },
  },
  plugins: [],
}