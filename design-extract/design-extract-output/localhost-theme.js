// React Theme — extracted from http://localhost:3100/login
// Compatible with: Chakra UI, Stitches, Vanilla Extract, or any CSS-in-JS

/**
 * TypeScript type definition for this theme:
 *
 * interface Theme {
 *   colors: {
    primary: string;
    background: string;
    foreground: string;
    neutral50: string;
    neutral100: string;
    neutral200: string;
 *   };
 *   fonts: {
    heading: string;
 *   };
 *   fontSizes: {
    '16': string;
    '17': string;
    '28': string;
    '34': string;
    '13.3333': string;
 *   };
 *   space: {
    '4': string;
    '8': string;
    '10': string;
    '12': string;
    '14': string;
    '18': string;
    '20': string;
    '22': string;
    '26': string;
    '28': string;
    '60': string;
    '64': string;
    '90': string;
 *   };
 *   radii: {

 *   };
 *   shadows: {

 *   };
 *   states: {
 *     hover: { opacity: number };
 *     focus: { opacity: number };
 *     active: { opacity: number };
 *     disabled: { opacity: number };
 *   };
 * }
 */

export const theme = {
  "colors": {
    "primary": "#2340e8",
    "background": "#e8ebef",
    "foreground": "#0f1724",
    "neutral50": "#000000",
    "neutral100": "#ffffff",
    "neutral200": "#e8ebef"
  },
  "fonts": {
    "heading": "'Noto Kufi Arabic', sans-serif"
  },
  "fontSizes": {
    "16": "16px",
    "17": "17px",
    "28": "28px",
    "34": "34px",
    "13.3333": "13.3333px"
  },
  "space": {
    "4": "4px",
    "8": "8px",
    "10": "10px",
    "12": "12px",
    "14": "14px",
    "18": "18px",
    "20": "20px",
    "22": "22px",
    "26": "26px",
    "28": "28px",
    "60": "60px",
    "64": "64px",
    "90": "90px"
  },
  "radii": {},
  "shadows": {},
  "states": {
    "hover": {
      "opacity": 0.08
    },
    "focus": {
      "opacity": 0.12
    },
    "active": {
      "opacity": 0.16
    },
    "disabled": {
      "opacity": 0.38
    }
  }
};

// MUI v5 theme
export const muiTheme = {
  "palette": {
    "primary": {
      "main": "#2340e8",
      "light": "hsl(231, 81%, 67%)",
      "dark": "hsl(231, 81%, 37%)"
    },
    "background": {
      "default": "#e8ebef",
      "paper": "#e8ebef"
    },
    "text": {
      "primary": "#0f1724",
      "secondary": "#ffffff"
    }
  },
  "typography": {
    "h1": {
      "fontSize": "34px",
      "fontWeight": "600",
      "lineHeight": "51px",
      "fontFamily": "'Noto Kufi Arabic', sans-serif"
    },
    "h2": {
      "fontSize": "28px",
      "fontWeight": "700",
      "lineHeight": "50.4px",
      "fontFamily": "'Noto Kufi Arabic', sans-serif"
    },
    "body1": {
      "fontSize": "16px",
      "fontWeight": "400",
      "lineHeight": "normal"
    },
    "body2": {
      "fontSize": "13.3333px",
      "fontWeight": "400",
      "lineHeight": "normal"
    }
  },
  "shape": {},
  "shadows": []
};

export default theme;
