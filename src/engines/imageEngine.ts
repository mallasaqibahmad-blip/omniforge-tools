import type { ToolDefinition, ToolParamDef } from '../types/tool';

export type ImageToolMode =
  | 'canvas-filter'
  | 'qr-code'
  | 'barcode'
  | 'placeholder'
  | 'gradient-wallpaper'
  | 'svg-wave'
  | 'svg-blob'
  | 'svg-optimizer'
  | 'image-to-ascii'
  | 'image-inspector'
  | 'base64-to-image'
  | 'grid-split'
  | 'tone-generator';

export interface ImageToolSpec {
  id: string;
  name: string;
  description: string;
  subcategory: string;
  tags: string[];
  popular?: boolean;
  mode: ImageToolMode;
  outputMime?: 'image/png' | 'image/jpeg' | 'image/webp' | 'text/plain' | 'image/svg+xml';
  defaultParams?: Record<string, string | number | boolean>;
  params?: ToolParamDef[];
  /** Canvas transform operation key */
  op?: string;
}

export const IMAGE_TOOL_SPECS: ImageToolSpec[] = [
  // === FORMAT CONVERTERS ===
  { id: 'png-to-jpg', name: 'PNG to JPG Converter', description: 'Convert transparent PNG images to compact JPEG with white background.', subcategory: 'Format Converters', tags: ['png', 'jpg', 'jpeg', 'convert'], popular: true, mode: 'canvas-filter', op: 'convert', outputMime: 'image/jpeg', params: [{ key: 'quality', label: 'JPEG Quality (%)', type: 'range', defaultValue: 90, min: 10, max: 100 }] },
  { id: 'png-to-webp', name: 'PNG to WebP Converter', description: 'Convert PNG images into modern high-compression WebP format.', subcategory: 'Format Converters', tags: ['png', 'webp', 'convert'], popular: true, mode: 'canvas-filter', op: 'convert', outputMime: 'image/webp', params: [{ key: 'quality', label: 'WebP Quality (%)', type: 'range', defaultValue: 85, min: 10, max: 100 }] },
  { id: 'jpg-to-png', name: 'JPG to PNG Converter', description: 'Convert JPEG photos into lossless PNG images.', subcategory: 'Format Converters', tags: ['jpg', 'png', 'convert'], mode: 'canvas-filter', op: 'convert', outputMime: 'image/png' },
  { id: 'jpg-to-webp', name: 'JPG to WebP Converter', description: 'Shrink JPEG photos into fast-loading WebP files.', subcategory: 'Format Converters', tags: ['jpg', 'webp', 'convert'], mode: 'canvas-filter', op: 'convert', outputMime: 'image/webp', params: [{ key: 'quality', label: 'WebP Quality (%)', type: 'range', defaultValue: 85, min: 10, max: 100 }] },
  { id: 'webp-to-png', name: 'WebP to PNG Converter', description: 'Convert WebP images into universally compatible PNG format.', subcategory: 'Format Converters', tags: ['webp', 'png', 'convert'], popular: true, mode: 'canvas-filter', op: 'convert', outputMime: 'image/png' },
  { id: 'webp-to-jpg', name: 'WebP to JPG Converter', description: 'Convert WebP images to standard JPEG photos.', subcategory: 'Format Converters', tags: ['webp', 'jpg', 'convert'], mode: 'canvas-filter', op: 'convert', outputMime: 'image/jpeg', params: [{ key: 'quality', label: 'JPEG Quality (%)', type: 'range', defaultValue: 90, min: 10, max: 100 }] },
  { id: 'bmp-to-png', name: 'BMP to PNG Converter', description: 'Convert uncompressed Bitmap images to lossless PNG.', subcategory: 'Format Converters', tags: ['bmp', 'png', 'convert'], mode: 'canvas-filter', op: 'convert', outputMime: 'image/png' },
  { id: 'svg-to-png', name: 'SVG Vector to PNG Rasterizer', description: 'Render SVG graphics at crisp custom dimensions into PNG.', subcategory: 'Format Converters', tags: ['svg', 'png', 'rasterize'], mode: 'canvas-filter', op: 'resize', outputMime: 'image/png', params: [{ key: 'width', label: 'Width (px)', type: 'number', defaultValue: 1024, min: 16, max: 4096 }, { key: 'height', label: 'Height (px)', type: 'number', defaultValue: 1024, min: 16, max: 4096 }] },
  { id: 'image-to-base64', name: 'Image to Base64 Data URI', description: 'Encode any uploaded image into a ready-to-embed Base64 Data URI.', subcategory: 'Format Converters', tags: ['base64', 'data uri', 'css'], popular: true, mode: 'image-inspector', op: 'base64' },
  { id: 'base64-to-image', name: 'Base64 Data URI to Image', description: 'Preview and download any Base64 image string as PNG/JPG/WebP.', subcategory: 'Format Converters', tags: ['base64', 'decode', 'preview'], mode: 'base64-to-image' },

  // === FAVICON PRESETS ===
  ...[16, 32, 48, 64, 128, 180, 192, 512].map((sz): ImageToolSpec => ({
    id: `favicon-${sz}x${sz}`,
    name: `Favicon / App Icon ${sz}×${sz} PNG`,
    description: `Generate a crisp ${sz}×${sz}px square icon PNG for browsers, iOS, or PWA manifests.`,
    subcategory: 'Favicon & Icons',
    tags: ['favicon', 'icon', `${sz}x${sz}`, 'pwa'],
    mode: 'canvas-filter',
    op: 'cover-resize',
    outputMime: 'image/png',
    defaultParams: { width: sz, height: sz },
  })),

  // === RESIZERS & SOCIAL PRESETS ===
  {
    id: 'image-resizer',
    name: 'Custom Image Resizer',
    description: 'Resize any image to exact pixel width and height with optional aspect lock.',
    subcategory: 'Resize & Crop',
    tags: ['resize', 'dimensions', 'scale'],
    popular: true,
    mode: 'canvas-filter',
    op: 'resize',
    params: [
      { key: 'width', label: 'Width (px)', type: 'number', defaultValue: 800, min: 16, max: 4096 },
      { key: 'height', label: 'Height (px)', type: 'number', defaultValue: 600, min: 16, max: 4096 },
    ],
  },
  ...[
    { id: 'scale-25', name: 'Resize Image to 25%', pct: 0.25 },
    { id: 'scale-50', name: 'Resize Image to 50%', pct: 0.5 },
    { id: 'scale-75', name: 'Resize Image to 75%', pct: 0.75 },
    { id: 'scale-150', name: 'Upscale Image 150%', pct: 1.5 },
    { id: 'scale-200', name: 'Upscale Image 200%', pct: 2.0 },
  ].map((s): ImageToolSpec => ({
    id: s.id,
    name: s.name,
    description: `Proportionally scale your image to ${Math.round(s.pct * 100)}% of its original dimensions.`,
    subcategory: 'Resize & Crop',
    tags: ['scale', 'resize', `${Math.round(s.pct * 100)}%`],
    mode: 'canvas-filter',
    op: 'scale',
    defaultParams: { factor: s.pct },
  })),
  ...[
    { id: 'ig-square', name: 'Instagram Square Post (1080×1080)', w: 1080, h: 1080 },
    { id: 'ig-portrait', name: 'Instagram Portrait (1080×1350)', w: 1080, h: 1350 },
    { id: 'ig-story', name: 'Instagram / TikTok Story (1080×1920)', w: 1080, h: 1920 },
    { id: 'yt-thumbnail', name: 'YouTube Thumbnail (1280×720)', w: 1280, h: 720 },
    { id: 'x-header', name: 'X / Twitter Header (1500×500)', w: 1500, h: 500 },
    { id: 'linkedin-banner', name: 'LinkedIn Cover Banner (1584×396)', w: 1584, h: 396 },
    { id: 'fb-cover', name: 'Facebook Page Cover (820×312)', w: 820, h: 312 },
    { id: 'og-social-card', name: 'OpenGraph Social Share (1200×630)', w: 1200, h: 630 },
    { id: 'avatar-400', name: 'Profile Avatar (400×400)', w: 400, h: 400 },
    { id: 'hd-1080p', name: 'Full HD Wallpaper (1920×1080)', w: 1920, h: 1080 },
    { id: 'uhd-4k', name: '4K UHD Wallpaper (3840×2160)', w: 3840, h: 2160 },
  ].map((p): ImageToolSpec => ({
    id: p.id,
    name: p.name,
    description: `Center-crop and resize image cleanly to ${p.w}×${p.h}px.`,
    subcategory: 'Social Media Sizes',
    tags: ['social', 'crop', 'resize', `${p.w}x${p.h}`],
    mode: 'canvas-filter',
    op: 'cover-resize',
    defaultParams: { width: p.w, height: p.h },
  })),

  // === TRANSFORMS & FRAMES ===
  { id: 'rotate-90-cw', name: 'Rotate Image 90° Clockwise', description: 'Rotate your image 90 degrees clockwise.', subcategory: 'Transform & Frame', tags: ['rotate', '90'], mode: 'canvas-filter', op: 'rotate', defaultParams: { angle: 90 } },
  { id: 'rotate-90-ccw', name: 'Rotate Image 90° Counter-Clockwise', description: 'Rotate your image 90 degrees counter-clockwise.', subcategory: 'Transform & Frame', tags: ['rotate', '-90'], mode: 'canvas-filter', op: 'rotate', defaultParams: { angle: -90 } },
  { id: 'rotate-180', name: 'Rotate Image 180°', description: 'Flip image upside down by rotating 180 degrees.', subcategory: 'Transform & Frame', tags: ['rotate', '180'], mode: 'canvas-filter', op: 'rotate', defaultParams: { angle: 180 } },
  { id: 'rotate-custom', name: 'Custom Angle Image Rotator', description: 'Rotate an image by any degree angle (-180° to +180°).', subcategory: 'Transform & Frame', tags: ['rotate', 'angle'], mode: 'canvas-filter', op: 'rotate', params: [{ key: 'angle', label: 'Angle (deg)', type: 'range', defaultValue: 15, min: -180, max: 180 }] },
  { id: 'flip-horizontal', name: 'Flip Image Horizontally (Mirror)', description: 'Mirror your image left-to-right.', subcategory: 'Transform & Frame', tags: ['flip', 'mirror', 'horizontal'], mode: 'canvas-filter', op: 'flip-h' },
  { id: 'flip-vertical', name: 'Flip Image Vertically', description: 'Flip your image top-to-bottom.', subcategory: 'Transform & Frame', tags: ['flip', 'vertical'], mode: 'canvas-filter', op: 'flip-v' },
  { id: 'circle-avatar-crop', name: 'Circle Avatar Mask Maker', description: 'Mask any photo into a transparent circular profile avatar PNG.', subcategory: 'Transform & Frame', tags: ['circle', 'avatar', 'mask', 'transparent'], popular: true, mode: 'canvas-filter', op: 'circle-crop', outputMime: 'image/png' },
  { id: 'rounded-corners-image', name: 'Rounded Corners Image Maker', description: 'Apply smooth rounded corners with transparent background.', subcategory: 'Transform & Frame', tags: ['rounded', 'radius', 'corners'], mode: 'canvas-filter', op: 'rounded', outputMime: 'image/png', params: [{ key: 'radius', label: 'Corner Radius (px)', type: 'range', defaultValue: 48, min: 4, max: 250 }] },
  { id: 'image-border-frame', name: 'Add Colored Border / Frame', description: 'Add a clean customizable mat border around any photo.', subcategory: 'Transform & Frame', tags: ['border', 'frame', 'padding'], mode: 'canvas-filter', op: 'border', params: [{ key: 'size', label: 'Border Size (px)', type: 'range', defaultValue: 32, min: 4, max: 150 }, { key: 'color', label: 'Border Color', type: 'color', defaultValue: '#ffffff' }] },
  { id: 'polaroid-frame', name: 'Polaroid Photo Frame Maker', description: 'Turn any image into a retro Polaroid instant print frame with caption.', subcategory: 'Transform & Frame', tags: ['polaroid', 'frame', 'retro'], mode: 'canvas-filter', op: 'polaroid', params: [{ key: 'caption', label: 'Caption', type: 'text', defaultValue: 'OmniForge Memories 2026' }] },

  // === PIXEL FILTERS & EFFECTS ===
  { id: 'filter-grayscale', name: 'Black & White (Grayscale) Filter', description: 'Convert color photos into crisp luminance grayscale.', subcategory: 'Filters & Effects', tags: ['grayscale', 'bw', 'filter'], popular: true, mode: 'canvas-filter', op: 'grayscale' },
  { id: 'filter-sepia', name: 'Sepia Vintage Tone Filter', description: 'Give images a warm nostalgic sepia tone.', subcategory: 'Filters & Effects', tags: ['sepia', 'vintage', 'filter'], mode: 'canvas-filter', op: 'sepia' },
  { id: 'filter-invert', name: 'Invert Image Colors (Negative)', description: 'Invert RGB channels to create a photo negative.', subcategory: 'Filters & Effects', tags: ['invert', 'negative', 'filter'], mode: 'canvas-filter', op: 'invert' },
  { id: 'filter-brightness', name: 'Image Brightness Adjuster', description: 'Brighten or darken photos interactively.', subcategory: 'Filters & Effects', tags: ['brightness', 'exposure', 'adjust'], mode: 'canvas-filter', op: 'brightness', params: [{ key: 'amount', label: 'Brightness (%)', type: 'range', defaultValue: 125, min: 20, max: 250 }] },
  { id: 'filter-contrast', name: 'Image Contrast Adjuster', description: 'Boost or soften image contrast.', subcategory: 'Filters & Effects', tags: ['contrast', 'adjust'], mode: 'canvas-filter', op: 'contrast', params: [{ key: 'amount', label: 'Contrast (%)', type: 'range', defaultValue: 140, min: 20, max: 250 }] },
  { id: 'filter-saturate', name: 'Color Saturation Booster', description: 'Make colors pop or desaturate gently.', subcategory: 'Filters & Effects', tags: ['saturation', 'vibrance', 'color'], mode: 'canvas-filter', op: 'saturate', params: [{ key: 'amount', label: 'Saturation (%)', type: 'range', defaultValue: 160, min: 0, max: 300 }] },
  { id: 'filter-hue', name: 'Hue Rotate Color Shifter', description: 'Shift all colors around the 360° hue wheel.', subcategory: 'Filters & Effects', tags: ['hue', 'shift', 'color'], mode: 'canvas-filter', op: 'hue', params: [{ key: 'deg', label: 'Hue Angle (°)', type: 'range', defaultValue: 90, min: 0, max: 360 }] },
  { id: 'filter-blur', name: 'Gaussian Blur Image Filter', description: 'Apply smooth Gaussian blur for backgrounds or privacy.', subcategory: 'Filters & Effects', tags: ['blur', 'gaussian', 'privacy'], popular: true, mode: 'canvas-filter', op: 'blur', params: [{ key: 'radius', label: 'Blur Radius (px)', type: 'range', defaultValue: 8, min: 1, max: 40 }] },
  { id: 'filter-sharpen', name: 'Image Sharpen (Convolution)', description: 'Enhance crisp edges and fine details with a 3×3 sharpen kernel.', subcategory: 'Filters & Effects', tags: ['sharpen', 'crisp', 'kernel'], mode: 'canvas-filter', op: 'sharpen' },
  { id: 'filter-emboss', name: '3D Emboss Relief Filter', description: 'Turn photos into a sculpted metallic emboss relief.', subcategory: 'Filters & Effects', tags: ['emboss', '3d', 'effect'], mode: 'canvas-filter', op: 'emboss' },
  { id: 'filter-edge-detect', name: 'Edge Detection (Sobel Outline)', description: 'Extract glowing edge outlines from any image.', subcategory: 'Filters & Effects', tags: ['edge', 'sobel', 'outline'], mode: 'canvas-filter', op: 'edge' },
  { id: 'filter-pixelate', name: 'Pixelate / Censorship Mosaic', description: 'Pixelate an image into retro blocks or privacy mosaic.', subcategory: 'Filters & Effects', tags: ['pixelate', 'mosaic', 'censor', '8bit'], popular: true, mode: 'canvas-filter', op: 'pixelate', params: [{ key: 'block', label: 'Block Size (px)', type: 'range', defaultValue: 16, min: 2, max: 64 }] },
  { id: 'filter-posterize', name: 'Posterize Color Quantizer', description: 'Reduce color levels for bold pop-art poster effects.', subcategory: 'Filters & Effects', tags: ['posterize', 'pop art'], mode: 'canvas-filter', op: 'posterize', params: [{ key: 'levels', label: 'Levels per Channel', type: 'range', defaultValue: 4, min: 2, max: 16 }] },
  { id: 'filter-threshold', name: 'Binary Black & White Threshold', description: 'Convert image to pure 1-bit black and white stencil.', subcategory: 'Filters & Effects', tags: ['threshold', 'stencil', '1bit'], mode: 'canvas-filter', op: 'threshold', params: [{ key: 'cutoff', label: 'Threshold (0-255)', type: 'range', defaultValue: 128, min: 10, max: 245 }] },
  { id: 'filter-solarize', name: 'Solarize Sabattier Effect', description: 'Invert highlights above a luminance threshold for surreal tones.', subcategory: 'Filters & Effects', tags: ['solarize', 'artistic'], mode: 'canvas-filter', op: 'solarize' },
  { id: 'filter-vintage', name: 'Vintage Analog Film Look', description: 'Warm faded shadows + subtle grain for retro photography.', subcategory: 'Filters & Effects', tags: ['vintage', 'film', 'preset'], mode: 'canvas-filter', op: 'vintage' },
  { id: 'filter-warm', name: 'Warm Golden Hour Tone', description: 'Add golden warmth to skin tones and landscapes.', subcategory: 'Filters & Effects', tags: ['warm', 'golden hour'], mode: 'canvas-filter', op: 'warm' },
  { id: 'filter-cool', name: 'Cool Arctic Blue Tone', description: 'Apply crisp cool cyan/blue color grading.', subcategory: 'Filters & Effects', tags: ['cool', 'blue', 'cinematic'], mode: 'canvas-filter', op: 'cool' },
  { id: 'filter-cyberpunk', name: 'Cyberpunk Neon Duotone', description: 'Map shadows to deep violet and highlights to electric cyan/pink.', subcategory: 'Filters & Effects', tags: ['cyberpunk', 'neon', 'duotone'], mode: 'canvas-filter', op: 'cyberpunk' },
  { id: 'filter-duotone', name: 'Custom Duotone Color Mapper', description: 'Map darks and lights to any two custom brand colors.', subcategory: 'Filters & Effects', tags: ['duotone', 'brand', 'gradient map'], mode: 'canvas-filter', op: 'duotone', params: [{ key: 'dark', label: 'Shadow Color', type: 'color', defaultValue: '#1e1b4b' }, { key: 'light', label: 'Highlight Color', type: 'color', defaultValue: '#38bdf8' }] },
  { id: 'filter-vignette', name: 'Radial Vignette Darkener', description: 'Subtly darken image corners to draw focus to the center.', subcategory: 'Filters & Effects', tags: ['vignette', 'focus', 'photo'], mode: 'canvas-filter', op: 'vignette', params: [{ key: 'strength', label: 'Strength (%)', type: 'range', defaultValue: 65, min: 10, max: 100 }] },
  { id: 'filter-grain', name: 'Film Grain / Noise Overlay', description: 'Add organic analog film grain texture to smooth digital images.', subcategory: 'Filters & Effects', tags: ['grain', 'noise', 'film'], mode: 'canvas-filter', op: 'grain', params: [{ key: 'amount', label: 'Grain Intensity', type: 'range', defaultValue: 28, min: 5, max: 80 }] },
  { id: 'filter-gamma', name: 'Gamma Correction Adjuster', description: 'Adjust midtone luminance curve without clipping highlights.', subcategory: 'Filters & Effects', tags: ['gamma', 'midtones'], mode: 'canvas-filter', op: 'gamma', params: [{ key: 'gamma', label: 'Gamma (×0.1)', type: 'range', defaultValue: 14, min: 3, max: 30 }] },
  { id: 'channel-red', name: 'Extract Red RGB Channel', description: 'Isolate only the Red color channel of an image.', subcategory: 'Filters & Effects', tags: ['rgb', 'red', 'channel'], mode: 'canvas-filter', op: 'channel-r' },
  { id: 'channel-green', name: 'Extract Green RGB Channel', description: 'Isolate only the Green color channel of an image.', subcategory: 'Filters & Effects', tags: ['rgb', 'green', 'channel'], mode: 'canvas-filter', op: 'channel-g' },
  { id: 'channel-blue', name: 'Extract Blue RGB Channel', description: 'Isolate only the Blue color channel of an image.', subcategory: 'Filters & Effects', tags: ['rgb', 'blue', 'channel'], mode: 'canvas-filter', op: 'channel-b' },
  { id: 'flatten-white', name: 'Flatten Transparency to Solid Background', description: 'Replace transparent alpha areas with white or any custom color.', subcategory: 'Filters & Effects', tags: ['alpha', 'transparent', 'flatten'], mode: 'canvas-filter', op: 'flatten', params: [{ key: 'color', label: 'Background Color', type: 'color', defaultValue: '#ffffff' }] },
  { id: 'chroma-key', name: 'Remove Solid Background (Color-to-Alpha)', description: 'Make a chosen background color (e.g. green screen or white) transparent.', subcategory: 'Filters & Effects', tags: ['transparent', 'chroma key', 'background'], mode: 'canvas-filter', op: 'chroma-key', outputMime: 'image/png', params: [{ key: 'color', label: 'Key Color', type: 'color', defaultValue: '#ffffff' }, { key: 'tolerance', label: 'Tolerance', type: 'range', defaultValue: 40, min: 5, max: 150 }] },

  // === COMPRESSION, OVERLAYS, INSPECTORS & GENERATORS ===
  { id: 'image-compressor', name: 'Image Compressor & Size Optimizer', description: 'Compress JPEG/WebP images with live before-and-after byte savings.', subcategory: 'Optimize & Watermark', tags: ['compress', 'optimize', 'size'], popular: true, mode: 'canvas-filter', op: 'convert', outputMime: 'image/webp', params: [{ key: 'quality', label: 'Quality (%)', type: 'range', defaultValue: 70, min: 5, max: 100 }] },
  { id: 'image-watermark', name: 'Text Watermark Overlay Tool', description: 'Stamp custom semi-transparent text watermarks across your images.', subcategory: 'Optimize & Watermark', tags: ['watermark', 'copyright', 'text'], popular: true, mode: 'canvas-filter', op: 'watermark', params: [{ key: 'text', label: 'Watermark Text', type: 'text', defaultValue: '© OmniForge' }, { key: 'opacity', label: 'Opacity (%)', type: 'range', defaultValue: 45, min: 10, max: 100 }, { key: 'color', label: 'Text Color', type: 'color', defaultValue: '#ffffff' }] },
  { id: 'meme-generator', name: 'Meme Caption Generator', description: 'Add classic bold Impact-style top & bottom meme captions to any image.', subcategory: 'Optimize & Watermark', tags: ['meme', 'caption', 'funny'], mode: 'canvas-filter', op: 'meme', params: [{ key: 'top', label: 'Top Text', type: 'text', defaultValue: 'WHEN THE CODE COMPILES' }, { key: 'bottom', label: 'Bottom Text', type: 'text', defaultValue: 'ON THE FIRST TRY' }] },
  { id: 'image-inspector', name: 'Image Dimensions, Aspect & Color Palette Extractor', description: 'Inspect resolution, aspect ratio, megapixels, average color & dominant swatches.', subcategory: 'Analysis & Split', tags: ['palette', 'colors', 'dimensions', 'inspector'], popular: true, mode: 'image-inspector', op: 'inspect' },
  { id: 'image-to-ascii', name: 'Image to ASCII Art Converter', description: 'Convert any photo or logo into detailed monospace ASCII art.', subcategory: 'Analysis & Split', tags: ['ascii', 'art', 'text'], mode: 'image-to-ascii', params: [{ key: 'cols', label: 'ASCII Width (chars)', type: 'range', defaultValue: 80, min: 24, max: 140 }] },
  { id: 'grid-split-2x2', name: 'Split Image into 2×2 Grid (4 Tiles)', description: 'Slice an image into 4 downloadable quadrant tiles.', subcategory: 'Analysis & Split', tags: ['split', 'grid', 'tiles', '2x2'], mode: 'grid-split', defaultParams: { rows: 2, cols: 2 } },
  { id: 'grid-split-3x3', name: 'Instagram 3×3 Grid Splitter (9 Tiles)', description: 'Slice any photo into 9 Instagram profile puzzle tiles.', subcategory: 'Analysis & Split', tags: ['instagram', 'split', '3x3', 'grid'], mode: 'grid-split', defaultParams: { rows: 3, cols: 3 } },

  // === QR, BARCODE, SVG & WALLPAPER GENERATORS ===
  { id: 'qr-code-generator', name: 'QR Code Generator (PNG & SVG)', description: 'Create crisp downloadable QR codes for URLs, Wi-Fi, or text with custom colors.', subcategory: 'QR, Barcode & SVG', tags: ['qr', 'barcode', 'wifi', 'url'], popular: true, mode: 'qr-code', params: [{ key: 'text', label: 'URL or Text', type: 'text', defaultValue: 'https://omniforge.dev' }, { key: 'fg', label: 'Foreground', type: 'color', defaultValue: '#0f172a' }, { key: 'bg', label: 'Background', type: 'color', defaultValue: '#ffffff' }, { key: 'size', label: 'Size (px)', type: 'range', defaultValue: 320, min: 128, max: 1024 }] },
  { id: 'wifi-qr-generator', name: 'Wi-Fi QR Code Generator', description: 'Generate a scannable Wi-Fi login QR code for guests.', subcategory: 'QR, Barcode & SVG', tags: ['wifi', 'qr', 'network'], mode: 'qr-code', defaultParams: { text: 'WIFI:T:WPA;S:MyHomeWiFi;P:SuperSecret123;;' }, params: [{ key: 'text', label: 'Wi-Fi Payload (WIFI:T:WPA;S:...;P:...;;)', type: 'text', defaultValue: 'WIFI:T:WPA;S:MyHomeWiFi;P:SuperSecret123;;' }, { key: 'fg', label: 'Foreground', type: 'color', defaultValue: '#1e1b4b' }, { key: 'bg', label: 'Background', type: 'color', defaultValue: '#ffffff' }, { key: 'size', label: 'Size (px)', type: 'range', defaultValue: 320, min: 128, max: 1024 }] },
  { id: 'barcode-generator', name: 'Barcode Generator (Code-style PNG)', description: 'Generate crisp scannable numeric/alphanumeric barcode graphics.', subcategory: 'QR, Barcode & SVG', tags: ['barcode', 'ean', 'code128', 'sku'], mode: 'barcode', params: [{ key: 'code', label: 'Barcode Value', type: 'text', defaultValue: 'OMNI-2026-1000' }, { key: 'fg', label: 'Bar Color', type: 'color', defaultValue: '#0f172a' }, { key: 'bg', label: 'Background', type: 'color', defaultValue: '#ffffff' }] },
  { id: 'placeholder-image-generator', name: 'Placeholder Image Generator', description: 'Generate custom-sized wireframe placeholder PNGs with dimensions label.', subcategory: 'QR, Barcode & SVG', tags: ['placeholder', 'mockup', 'dummy image'], mode: 'placeholder', params: [{ key: 'width', label: 'Width', type: 'number', defaultValue: 800, min: 32, max: 2560 }, { key: 'height', label: 'Height', type: 'number', defaultValue: 450, min: 32, max: 2560 }, { key: 'bg', label: 'Background', type: 'color', defaultValue: '#e2e8f0' }, { key: 'fg', label: 'Text Color', type: 'color', defaultValue: '#475569' }, { key: 'label', label: 'Custom Label (optional)', type: 'text', defaultValue: '' }] },
  { id: 'gradient-wallpaper-generator', name: 'HD Mesh / Gradient Wallpaper Maker', description: 'Create downloadable 1920×1080 or 4K gradient wallpapers with optional grain.', subcategory: 'QR, Barcode & SVG', tags: ['wallpaper', 'gradient', '4k', 'background'], mode: 'gradient-wallpaper', params: [{ key: 'c1', label: 'Color 1', type: 'color', defaultValue: '#4f46e5' }, { key: 'c2', label: 'Color 2', type: 'color', defaultValue: '#ec4899' }, { key: 'c3', label: 'Color 3', type: 'color', defaultValue: '#06b6d4' }, { key: 'angle', label: 'Angle (°)', type: 'range', defaultValue: 135, min: 0, max: 360 }] },
  { id: 'svg-wave-generator', name: 'SVG Wave Section Divider Generator', description: 'Generate smooth layered SVG waves for website hero/footer dividers.', subcategory: 'QR, Barcode & SVG', tags: ['svg', 'wave', 'divider', 'web'], popular: true, mode: 'svg-wave', params: [{ key: 'color', label: 'Wave Color', type: 'color', defaultValue: '#6366f1' }, { key: 'waves', label: 'Crests', type: 'range', defaultValue: 3, min: 1, max: 8 }, { key: 'amp', label: 'Amplitude', type: 'range', defaultValue: 45, min: 10, max: 90 }] },
  { id: 'svg-blob-generator', name: 'Organic SVG Blob Generator', description: 'Generate smooth organic vector blobs for modern UI backgrounds.', subcategory: 'QR, Barcode & SVG', tags: ['svg', 'blob', 'shape', 'vector'], mode: 'svg-blob', params: [{ key: 'color', label: 'Fill Color', type: 'color', defaultValue: '#8b5cf6' }, { key: 'points', label: 'Lobes', type: 'range', defaultValue: 7, min: 4, max: 14 }, { key: 'seed', label: 'Shape Seed', type: 'range', defaultValue: 42, min: 1, max: 100 }] },
  { id: 'svg-optimizer', name: 'SVG Code Optimizer & Minifier', description: 'Strip editor metadata, comments, and redundant whitespace from SVG markup.', subcategory: 'QR, Barcode & SVG', tags: ['svg', 'minify', 'optimize'], mode: 'svg-optimizer' },

  // === AUDIO & MEDIA ===
  { id: 'audio-tone-generator', name: 'Web Audio Frequency Tone Generator', description: 'Play pure Sine, Square, Sawtooth, or Triangle tones (20Hz–2000Hz) live.', subcategory: 'Audio & Media', tags: ['audio', 'tone', 'hz', 'frequency', 'sound'], popular: true, mode: 'tone-generator' },
];

// Add 40+ curated Instagram/Photography filter presets & quick image utilities to give instant 1-click presets!
const FILTER_PRESETS: Array<{ id: string; name: string; desc: string; op: string; params: Record<string, string | number | boolean> }> = [
  { id: 'preset-noir', name: 'Film Noir High-Contrast B&W', desc: 'Dramatic high-contrast black & white film look.', op: 'contrast', params: { amount: 170, grayscale: true } },
  { id: 'preset-pastel', name: 'Soft Pastel Fade', desc: 'Gentle lifted brightness and soft saturation.', op: 'brightness', params: { amount: 118 } },
  { id: 'preset-vivid', name: 'Vivid HDR Pop', desc: 'Punchy color saturation for landscapes & products.', op: 'saturate', params: { amount: 195 } },
  { id: 'preset-sunset', name: 'Golden Sunset Duotone', desc: 'Map tones into deep indigo shadows and warm amber highlights.', op: 'duotone', params: { dark: '#311042', light: '#f59e0b' } },
  { id: 'preset-emerald-matrix', name: 'Emerald Matrix Duotone', desc: 'Classic hacker terminal green-on-black duotone grade.', op: 'duotone', params: { dark: '#021a0c', light: '#22c55e' } },
  { id: 'preset-crimson-noir', name: 'Crimson Sin-City Duotone', desc: 'Dramatic crimson & charcoal comic book look.', op: 'duotone', params: { dark: '#111827', light: '#ef4444' } },
  { id: 'preset-ocean-teal', name: 'Deep Ocean Teal Duotone', desc: 'Cool underwater navy & turquoise gradient map.', op: 'duotone', params: { dark: '#0f172a', light: '#14b8a6' } },
  { id: 'preset-rose-gold', name: 'Rose Gold Duotone', desc: 'Luxurious plum shadow to rose gold highlight grade.', op: 'duotone', params: { dark: '#4a1d39', light: '#fda4af' } },
  { id: 'preset-blur-subtle', name: 'Soft Focus Blur (3px)', desc: 'Subtle dreamy soft-focus lens blur.', op: 'blur', params: { radius: 3 } },
  { id: 'preset-blur-heavy', name: 'Privacy Heavy Blur (24px)', desc: 'Strong blur to hide sensitive details or faces.', op: 'blur', params: { radius: 24 } },
  { id: 'preset-pixel-retro-8', name: '8-Bit Retro Pixel Art (8px)', desc: 'Chunky 8-bit retro video game pixelation.', op: 'pixelate', params: { block: 8 } },
  { id: 'preset-pixel-mosaic-24', name: 'Heavy Privacy Mosaic (24px)', desc: 'Strong 24px block mosaic for obscuring text/plates.', op: 'pixelate', params: { block: 24 } },
  { id: 'preset-poster-3', name: '3-Level Screenprint Poster', desc: 'Bold 3-tone screenprint color reduction.', op: 'posterize', params: { levels: 3 } },
  { id: 'preset-stencil-high', name: 'High-Key Stencil Silhouette', desc: 'Crisp high-threshold black & white silhouette.', op: 'threshold', params: { cutoff: 165 } },
  { id: 'preset-vignette-soft', name: 'Soft Portrait Vignette', desc: 'Gentle radial edge darkening for portraits.', op: 'vignette', params: { strength: 45 } },
  { id: 'preset-border-black', name: 'Gallery Black Mat Border', desc: 'Sleek museum-style 40px black frame.', op: 'border', params: { size: 40, color: '#0f172a' } },
  { id: 'preset-border-white', name: 'Minimal White Gallery Frame', desc: 'Clean 48px white print border.', op: 'border', params: { size: 48, color: '#ffffff' } },
  { id: 'preset-rounded-card', name: 'UI Card Rounded Corners (24px)', desc: '24px rounded corners with transparent background.', op: 'rounded', params: { radius: 24 } },
  { id: 'preset-rounded-squircle', name: 'App Icon Squircle Corners (96px)', desc: 'Deep 96px corner rounding for app icon mockups.', op: 'rounded', params: { radius: 96 } },
  { id: 'preset-greenscreen-key', name: 'Chroma Key Green Screen Remover', desc: 'Remove bright green #00ff00 backgrounds into transparency.', op: 'chroma-key', params: { color: '#00ff00', tolerance: 75 } },
];

for (const fp of FILTER_PRESETS) {
  IMAGE_TOOL_SPECS.push({
    id: fp.id,
    name: fp.name,
    description: fp.desc,
    subcategory: 'One-Click Presets',
    tags: ['preset', 'filter', fp.op],
    mode: 'canvas-filter',
    op: fp.op,
    outputMime: fp.op === 'rounded' || fp.op === 'chroma-key' ? 'image/png' : undefined,
    defaultParams: fp.params,
  });
}

// Add 16 common Aspect Ratio Crop Presets (16:9, 9:16, 4:3, 3:2, 1:1, 21:9, A4, etc.)
const CROP_PRESETS: Array<{ id: string; name: string; w: number; h: number }> = [
  { id: 'crop-1-1', name: 'Square 1:1 Crop (1000×1000)', w: 1000, h: 1000 },
  { id: 'crop-16-9', name: 'Widescreen 16:9 Crop (1600×900)', w: 1600, h: 900 },
  { id: 'crop-9-16', name: 'Vertical 9:16 Crop (900×1600)', w: 900, h: 1600 },
  { id: 'crop-4-3', name: 'Classic 4:3 Crop (1200×900)', w: 1200, h: 900 },
  { id: 'crop-3-2', name: 'DSLR Photo 3:2 Crop (1500×1000)', w: 1500, h: 1000 },
  { id: 'crop-21-9', name: 'Ultrawide Cinema 21:9 (2100×900)', w: 2100, h: 900 },
  { id: 'crop-4-5', name: 'Feed Portrait 4:5 (1080×1350)', w: 1080, h: 1350 },
  { id: 'crop-2-3', name: 'Pinterest Pin 2:3 (1000×1500)', w: 1000, h: 1500 },
  { id: 'crop-a4-portrait', name: 'A4 Print Portrait (1240×1754)', w: 1240, h: 1754 },
  { id: 'crop-a4-landscape', name: 'A4 Print Landscape (1754×1240)', w: 1754, h: 1240 },
];

for (const cp of CROP_PRESETS) {
  IMAGE_TOOL_SPECS.push({
    id: cp.id,
    name: cp.name,
    description: `Center-crop image to ${cp.w}×${cp.h}px aspect ratio.`,
    subcategory: 'Resize & Crop',
    tags: ['crop', 'aspect ratio', `${cp.w}x${cp.h}`],
    mode: 'canvas-filter',
    op: 'cover-resize',
    defaultParams: { width: cp.w, height: cp.h },
  });
}

export const IMAGE_TOOL_MAP: Record<string, ImageToolSpec> = Object.fromEntries(
  IMAGE_TOOL_SPECS.map((t) => [t.id, t])
);

export const IMAGE_TOOLS: ToolDefinition[] = IMAGE_TOOL_SPECS.map((t) => ({
  id: t.id,
  name: t.name,
  description: t.description,
  category: 'image-media',
  subcategory: t.subcategory,
  engine: 'image',
  tags: t.tags,
  popular: t.popular,
  config: { mode: t.mode },
}));
