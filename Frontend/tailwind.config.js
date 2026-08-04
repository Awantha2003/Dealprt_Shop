export default {content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],
  theme: {
    extend: {
      colors: {
        ocean: '#4EA674',
        cyprus: '#023337',
        surf: '#C1E6BA',
        aqua: '#EAF8E7',
        brandPurple: '#6467F2',
        success: '#21C45D',
        pending: '#F0D411',
        danger: '#EF4343',
        muted: '#7C7C7C',
        canvas: '#F7F9FA',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
      },
      spacing: {
        '4.5': '1.125rem',
        '18': '4.5rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(2, 51, 55, 0.04), 0 4px 16px rgba(2, 51, 55, 0.04)',
        pop: '0 8px 30px rgba(2, 51, 55, 0.12)',
      },
    },
  },
}
