import chroma from 'chroma-js';

// Types
export interface ColorStop {
  stop: number; // 50, 100, 200, ..., 950
  hex: string;
  lightness: number;
  contrastWhite: number;
  contrastBlack: number;
  isAccessibleOnWhite: boolean;
  isAccessibleOnBlack: boolean;
  name?: string;
}

export interface Palette {
  id: string;
  name: string;
  baseColor: string;
  generationMode: 'normal' | 'accessible' | 'vibrant';
  stops: ColorStop[];
  createdAt: number;
}

// 1. Color Format Detection
export function detectColorFormat(input: string): 'hex' | 'rgb' | 'hsl' | 'invalid' {
  const clean = input.trim().toLowerCase();
  
  // Hex
  if (/^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(clean)) {
    return 'hex';
  }
  
  // RGB
  if (/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0|1|0\.\d+)\s*)?\)$/.test(clean)) {
    return 'rgb';
  }
  
  // HSL
  if (/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*(0|1|0\.\d+)\s*)?\)$/.test(clean)) {
    return 'hsl';
  }
  
  return 'invalid';
}

// Ensure hex format starts with #
export function normalizeToHex(input: string): string {
  const clean = input.trim();
  const format = detectColorFormat(clean);
  
  if (format === 'invalid') {
    return '#3b82f6'; // Fallback default
  }
  
  try {
    return chroma(clean).hex();
  } catch {
    return '#3b82f6';
  }
}

// Calculate WCAG 2.1 relative contrast ratio
export function getContrastRatio(color1: string, color2: string): number {
  try {
    return chroma.contrast(color1, color2);
  } catch {
    return 1;
  }
}

// Generate human-friendly name based on color hue
export function getColorName(hex: string): string {
  try {
    const c = chroma(hex);
    const hsl = c.hsl();
    const h = hsl[0] || 0;
    const s = hsl[1];
    const l = hsl[2];
    
    if (s < 0.1) {
      if (l > 0.9) return 'Snow';
      if (l < 0.1) return 'Ink';
      return 'Slate';
    }
    
    if (h >= 345 || h < 15) return 'Crimson';
    if (h >= 15 && h < 45) return 'Amber';
    if (h >= 45 && h < 75) return 'Sand';
    if (h >= 75 && h < 165) return 'Emerald';
    if (h >= 165 && h < 260) return 'Royal';
    if (h >= 260 && h < 300) return 'Violet';
    return 'Orchid';
  } catch {
    return 'Custom Color';
  }
}

// Standard stops mapped to target lightness percentages
export const TARGET_LIGHTNESSES: { stop: number; lightness: number }[] = [
  { stop: 50, lightness: 0.95 },
  { stop: 100, lightness: 0.90 },
  { stop: 200, lightness: 0.80 },
  { stop: 300, lightness: 0.70 },
  { stop: 400, lightness: 0.60 },
  { stop: 500, lightness: 0.50 },
  { stop: 600, lightness: 0.40 },
  { stop: 700, lightness: 0.30 },
  { stop: 800, lightness: 0.20 },
  { stop: 900, lightness: 0.10 },
  { stop: 950, lightness: 0.05 }
];

// Core Tonal Ramp Generation
export function generateTonalRamp(
  baseColor: string,
  mode: 'normal' | 'accessible' | 'vibrant'
): ColorStop[] {
  const hex = normalizeToHex(baseColor);
  const color = chroma(hex);
  const hsl = color.hsl();
  const hue = hsl[0] || 0;
  const saturation = hsl[1];
  
  return TARGET_LIGHTNESSES.map(({ stop, lightness }) => {
    let targetHex = '';
    
    if (mode === 'normal') {
      targetHex = chroma.hsl(hue, saturation, lightness).hex();
    } 
    else if (mode === 'vibrant') {
      // Vibrant mode: desaturate and lighten high shades, increase saturation and darken less aggressively for low shades
      let adjustedSat = saturation;
      if (lightness > 0.5) {
        // Lighter shades: Desaturate slightly, boost lightness a bit
        adjustedSat = Math.max(0.1, saturation * (1 - (lightness - 0.5) * 0.4));
      } else {
        // Darker shades: Increase saturation, don't go too black
        adjustedSat = Math.min(1.0, saturation * (1 + (0.5 - lightness) * 0.5));
      }
      targetHex = chroma.hsl(hue, adjustedSat, lightness).hex();
    } 
    else if (mode === 'accessible') {
      // Accessible mode adjustment
      // Start with standard lightness
      let currentLightness = lightness;
      let tempColor = chroma.hsl(hue, saturation, currentLightness);
      
      const maxIterations = 20;
      let iteration = 0;
      
      // Determine what background this stop should be readable against
      // 50-400: Black text needs to be readable (4.5:1 against BLACK)
      // 600-950: White text needs to be readable (4.5:1 against WHITE)
      // 500: Try to make it pass at least one, prefer black if it is on lighter side
      
      if (stop <= 400) {
        // Needs 4.5:1 against BLACK. If contrast too low, lighten it.
        while (chroma.contrast(tempColor.hex(), '#000000') < 4.5 && iteration < maxIterations) {
          currentLightness = Math.min(0.99, currentLightness + 0.02);
          tempColor = chroma.hsl(hue, saturation, currentLightness);
          iteration++;
        }
      } else if (stop >= 600) {
        // Needs 4.5:1 against WHITE. If contrast too low, darken it.
        while (chroma.contrast(tempColor.hex(), '#ffffff') < 4.5 && iteration < maxIterations) {
          currentLightness = Math.max(0.01, currentLightness - 0.02);
          tempColor = chroma.hsl(hue, saturation, currentLightness);
          iteration++;
        }
      } else {
        // 500 stop: Ensure it passes at least 4.5 against White or 4.5 against Black
        let contrastW = chroma.contrast(tempColor.hex(), '#ffffff');
        let contrastB = chroma.contrast(tempColor.hex(), '#000000');
        
        if (contrastW < 4.5 && contrastB < 4.5) {
          // If in the middle but fails both, adjust depending on original lightness bias
          if (lightness >= 0.5) {
            // Lighten to pass black
            while (chroma.contrast(tempColor.hex(), '#000000') < 4.5 && iteration < maxIterations) {
              currentLightness = Math.min(0.99, currentLightness + 0.02);
              tempColor = chroma.hsl(hue, saturation, currentLightness);
              iteration++;
            }
          } else {
            // Darken to pass white
            while (chroma.contrast(tempColor.hex(), '#ffffff') < 4.5 && iteration < maxIterations) {
              currentLightness = Math.max(0.01, currentLightness - 0.02);
              tempColor = chroma.hsl(hue, saturation, currentLightness);
              iteration++;
            }
          }
        }
      }
      targetHex = tempColor.hex();
    }
    
    const contrastWhite = chroma.contrast(targetHex, '#ffffff');
    const contrastBlack = chroma.contrast(targetHex, '#000000');
    
    return {
      stop,
      hex: targetHex,
      lightness: chroma(targetHex).hsl()[2],
      contrastWhite,
      contrastBlack,
      isAccessibleOnWhite: contrastWhite >= 4.5,
      isAccessibleOnBlack: contrastBlack >= 4.5,
      name: getColorName(targetHex)
    };
  });
}

// ----------------------------------------------------
// EXPORT FORMAT GENERATORS
// ----------------------------------------------------

// CSS Variables Export
export function exportToCSS(paletteName: string, stops: ColorStop[]): string {
  const kebab = paletteName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  let output = `:root {\n`;
  stops.forEach(s => {
    output += `  --color-${kebab}-${s.stop}: ${s.hex};\n`;
  });
  output += `}\n`;
  return output;
}

// Tailwind Config Export (Tailwind v3 theme structure)
export function exportToTailwind(paletteName: string, stops: ColorStop[]): string {
  const kebab = paletteName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  let output = `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n        '${kebab}': {\n`;
  stops.forEach(s => {
    output += `          ${s.stop}: '${s.hex}',\n`;
  });
  output += `        },\n      },\n    },\n  },\n};\n`;
  return output;
}

// Tailwind v4 Theme Export (native CSS variable syntax)
export function exportToTailwindV4(paletteName: string, stops: ColorStop[]): string {
  const kebab = paletteName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  let output = `/* Tailwind CSS v4 Theme Config */\n@theme {\n`;
  stops.forEach(s => {
    output += `  --color-${kebab}-${s.stop}: ${s.hex};\n`;
  });
  output += `}\n`;
  return output;
}

// Figma Design Tokens Export (JSON)
export function exportToFigmaTokens(paletteName: string, stops: ColorStop[]): string {
  const kebab = paletteName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const tokens: Record<string, any> = {};
  
  stops.forEach(s => {
    tokens[s.stop] = {
      value: s.hex,
      type: 'color',
      description: `Contrast: White ${s.contrastWhite.toFixed(1)}:1, Black ${s.contrastBlack.toFixed(1)}:1`
    };
  });
  
  return JSON.stringify({ [kebab]: tokens }, null, 2);
}

// Generate Adobe Swatch Exchange (ASE) file bytes
export function exportToASE(paletteName: string, stops: ColorStop[]): Uint8Array {
  // Simple helper to convert string to UTF-16 BE bytes for ASE blocks
  const encodeUTF16BE = (str: string): Uint8Array => {
    const buf = new Uint8Array(str.length * 2);
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      buf[i * 2] = (code >> 8) & 0xff;
      buf[i * 2 + 1] = code & 0xff;
    }
    return buf;
  };

  const nameBytes = encodeUTF16BE(paletteName);
  
  // ASE Format specifications:
  // Signature (4 bytes): 'ASEF'
  // Version (4 bytes): [0x00, 0x01, 0x00, 0x00]
  // Number of blocks (4 bytes): stops.length + 1 (1 for group start)
  const header = new Uint8Array([
    0x41, 0x53, 0x45, 0x46, // ASEF
    0x00, 0x01, 0x00, 0x00, // v1.0
    0x00, 0x00, 0x00, 0x0c  // 12 blocks (1 group + 11 colors)
  ]);

  const blocks: Uint8Array[] = [];

  // Group block (Start of Swatch Group)
  // Block Type (2 bytes): 0xC001
  // Block Length (4 bytes): length of group name bytes + 2 (for name length short)
  const groupHeader = new Uint8Array([0xc0, 0x01]);
  const groupNameLen = new Uint8Array([0x00, (paletteName.length + 1) & 0xff]); // name + null terminator
  const groupPayload = new Uint8Array(groupNameLen.length + nameBytes.length + 2);
  groupPayload.set(groupNameLen, 0);
  groupPayload.set(nameBytes, groupNameLen.length);
  // payload length
  const groupLen = new Uint8Array([0x00, 0x00, 0x00, groupPayload.length & 0xff]);
  
  blocks.push(groupHeader, groupLen, groupPayload);

  // Color blocks
  // Block Type (2 bytes): 0x0001
  stops.forEach(s => {
    const colorLabel = `${paletteName} ${s.stop}`;
    const labelBytes = encodeUTF16BE(colorLabel);
    const labelLenShort = new Uint8Array([0x00, (colorLabel.length + 1) & 0xff]);
    
    // RGB Float representations
    const rgb = chroma(s.hex).rgb();
    const rFloat = rgb[0] / 255;
    const gFloat = rgb[1] / 255;
    const bFloat = rgb[2] / 255;

    const floatToBytes = (num: number): Uint8Array => {
      const view = new DataView(new ArrayBuffer(4));
      view.setFloat32(0, num, false); // big endian
      return new Uint8Array(view.buffer);
    };

    const rBytes = floatToBytes(rFloat);
    const gBytes = floatToBytes(gFloat);
    const bBytes = floatToBytes(bFloat);

    // Payload: Name Length (2) + UTF16 Name + Color Model 'RGB ' (4) + 3 Floats (12) + Color Type (2) (0 = global)
    const colorPayload = new Uint8Array(2 + labelBytes.length + 2 + 4 + 12 + 2);
    colorPayload.set(labelLenShort, 0);
    colorPayload.set(labelBytes, 2);
    
    let offset = 2 + labelBytes.length + 2; // +2 for null terminator bytes
    colorPayload.set([0x52, 0x47, 0x42, 0x20], offset); // 'RGB '
    offset += 4;
    colorPayload.set(rBytes, offset);
    offset += 4;
    colorPayload.set(gBytes, offset);
    offset += 4;
    colorPayload.set(bBytes, offset);
    offset += 4;
    colorPayload.set([0x00, 0x00], offset); // Global type

    const colorHeader = new Uint8Array([0x00, 0x01]);
    const colorLen = new Uint8Array([0x00, 0x00, 0x00, colorPayload.length & 0xff]);

    blocks.push(colorHeader, colorLen, colorPayload);
  });

  // Calculate total size and stitch all buffers
  const totalSize = header.length + blocks.reduce((acc, curr) => acc + curr.length, 0);
  const result = new Uint8Array(totalSize);
  
  result.set(header, 0);
  let currentOffset = header.length;
  blocks.forEach(b => {
    result.set(b, currentOffset);
    currentOffset += b.length;
  });

  return result;
}
