export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // new palette
        ink: '#0B3B46', gold: '#D9822B', 'on-gold': '#062A33', sage: '#EBF2F0', forest: '#2E5A44',
        terracotta: '#C84B31', paper: '#FAF8F5',
        // older class names now point at the new palette so every page follows it
        plum: '#0B3B46', rose: '#D9822B', teal: '#2E5A44', alert: '#C84B31',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
}
