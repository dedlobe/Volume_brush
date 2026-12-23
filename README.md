# Vooolume — Material Volume Painter

Vooolume is a zero-dependency, browser-based volumetric material painter built with HTML5 Canvas, CSS, and vanilla JavaScript. It maintains a real-time heightfield, color buffer, and material buffer to compute surface normals and Blinn-Phong lighting dynamically as you paint or drag the light compass.

## Features

- **8 Built-in Material Brushes:** Plasticine, Molten metal, Carved metal, Recycled plastic, Fused drops, Ribbed metal, Ink, and Negative ink.
- **Volume Modes:** Fuse, Stack, Press, and Cut.
- **Dynamic Relighting:** Interactive light compass dial that updates diffuse, rim, and specular shading across the entire canvas.
- **Per-Brush Tuning:** Base color picker, material-specific parameter sliders, and reset controls.
- **Custom Texture Brush:** Upload or drag-and-drop color and depth/height map images.
- **Symmetry & Guides:** Off, Horizontal, Vertical, and Radial mirroring with configurable slice counts and axis guides.
- **Editing & Export:** Undo/Redo history (`Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`), brush resizing (`[` / `]`), Clear, and PNG export.

## Running Locally or on GitHub Pages

1. Upload `.gitignore`, `README.md`, and `index.html` to the root of your GitHub repository.
2. Open `index.html` directly in a modern browser, or enable **GitHub Pages** in **Settings → Pages** (Branch: `main`, Folder: `/ (root)`).