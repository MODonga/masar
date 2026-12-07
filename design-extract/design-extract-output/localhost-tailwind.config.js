// Measured with designlang: https://designlang.app
/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
    colors: {
        primary: {
            '50': 'hsl(231, 81%, 97%)',
            '100': 'hsl(231, 81%, 94%)',
            '200': 'hsl(231, 81%, 86%)',
            '300': 'hsl(231, 81%, 76%)',
            '400': 'hsl(231, 81%, 64%)',
            '500': 'hsl(231, 81%, 50%)',
            '600': 'hsl(231, 81%, 40%)',
            '700': 'hsl(231, 81%, 32%)',
            '800': 'hsl(231, 81%, 24%)',
            '900': 'hsl(231, 81%, 16%)',
            '950': 'hsl(231, 81%, 10%)',
            DEFAULT: '#2340e8'
        },
        'neutral-50': '#000000',
        'neutral-100': '#ffffff',
        'neutral-200': '#e8ebef',
        background: '#e8ebef',
        foreground: '#0f1724'
    },
    fontFamily: {
        heading: [
            'Noto Kufi Arabic',
            'sans-serif'
        ]
    },
    fontSize: {
        '16': [
            '16px',
            {
                lineHeight: 'normal'
            }
        ],
        '17': [
            '17px',
            {
                lineHeight: '30.6px'
            }
        ],
        '28': [
            '28px',
            {
                lineHeight: '50.4px'
            }
        ],
        '34': [
            '34px',
            {
                lineHeight: '51px'
            }
        ],
        '13.3333': [
            '13.3333px',
            {
                lineHeight: 'normal'
            }
        ]
    },
    spacing: {
        '2': '4px',
        '4': '8px',
        '5': '10px',
        '6': '12px',
        '7': '14px',
        '9': '18px',
        '10': '20px',
        '11': '22px',
        '13': '26px',
        '14': '28px',
        '30': '60px',
        '32': '64px',
        '45': '90px'
    },
    container: {
        center: true,
        padding: '64px'
    },
    maxWidth: {
        container: '1100px'
    }
},
  },
};
