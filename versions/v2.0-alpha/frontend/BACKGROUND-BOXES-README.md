# Background Boxes Animation Component

A vanilla JavaScript implementation of animated background grid boxes, inspired by modern UI libraries like Framer Motion.

## Files Structure

```
frontend/
├── background-boxes.css          # Core styles for the animation
├── background-boxes.js           # JavaScript component logic  
├── background-boxes-demo.html    # Interactive demo page
└── [existing pages with integration]
```

## Features

- **Interactive Grid Animation**: Hover effects with random color changes
- **Responsive Design**: Adapts to different screen sizes
- **Customizable**: Easy to modify colors, grid size, and effects
- **Vanilla JavaScript**: No external dependencies except for styling
- **Performance Optimized**: Efficient DOM manipulation and CSS transitions

## Basic Usage

### 1. Include Required Files

Add to your HTML head:
```html
<link rel="stylesheet" href="background-boxes.css">
<script src="background-boxes.js"></script>
```

### 2. Create a Demo Container

```javascript
// Simple usage
const demo = createBackgroundBoxesDemo(
    document.getElementById('container'),
    {
        title: "Your Title",
        subtitle: "Your Subtitle"
    }
);
```

### 3. Advanced Usage - Custom Container

```javascript
// Create your own container
const container = document.getElementById('my-container');
const boxes = new BackgroundBoxes(container);
```

## API Reference

### `BackgroundBoxes` Class

Constructor that creates the animated grid:

```javascript
const boxes = new BackgroundBoxes(containerElement);
```

**Parameters:**
- `containerElement`: HTML element to contain the animation

**Methods:**
- `init()`: Initialize/reinitialize the grid
- `getRandomColor()`: Returns a random color from the palette

### `createBackgroundBoxesDemo()` Function

Creates a pre-styled demo container:

```javascript
const demo = createBackgroundBoxesDemo(parentElement, options);
```

**Parameters:**
- `parentElement`: HTML element to append the demo to
- `options`: Configuration object

**Options Object:**
```javascript
{
    title: "Main Title",           // string
    subtitle: "Subtitle text",     // string  
    className: "custom-class"      // string
}
```

**Returns:**
```javascript
{
    container: HTMLElement,        // The demo container
    boxes: BackgroundBoxes,        // The boxes instance
    destroy: Function             // Cleanup function
}
```

## Customization

### Colors

Modify the color palette in `background-boxes.js`:

```javascript
this.colors = [
    'rgb(125, 211, 252)', // sky-300
    'rgb(249, 168, 212)', // pink-300
    'rgb(134, 239, 172)', // green-300
    // Add your custom colors here
];
```

### Grid Size

Adjust grid dimensions:

```javascript
this.rows = 150;  // Number of rows
this.cols = 100;  // Number of columns
```

### Animation Speed

Modify CSS transition timing in `background-boxes.css`:

```css
.box-cell {
    transition: background-color 0.3s ease;  /* Hover speed */
}

.box-cell:hover {
    transition: background-color 0s;  /* Instant on hover */
}
```

## Integration Examples

### 1. Header Background

```javascript
// Add to page header
const header = document.querySelector('header');
header.style.position = 'relative';
header.style.overflow = 'hidden';

const headerDemo = createBackgroundBoxesDemo(header, {
    title: "卷烟价格监测系统",
    subtitle: "TobaccoPrice Intelligence"
});
```

### 2. Loading Screen

```javascript
// Create loading overlay
const loadingDemo = createBackgroundBoxesDemo(document.body, {
    title: "加载中...",
    subtitle: "正在获取数据"
});

// Remove when loaded
setTimeout(() => {
    loadingDemo.destroy();
}, 3000);
```

### 3. Section Background

```javascript
// Add to specific sections
const section = document.querySelector('.pricing-section');
const boxes = new BackgroundBoxes(section);
```

## Browser Support

- **Modern Browsers**: Chrome 60+, Firefox 55+, Safari 12+, Edge 79+
- **Features Used**: CSS Grid, Flexbox, ES6 Classes, Arrow Functions
- **Fallback**: Graceful degradation - shows static grid if animations fail

## Performance Notes

- **Grid Size**: Default 150x100 creates 15,000 DOM elements
- **Memory Usage**: ~5-10MB additional memory usage
- **CPU Impact**: Minimal during idle, moderate during hover interactions
- **Mobile**: Automatically reduces grid density on smaller screens

## Troubleshooting

### Animation Not Working
1. Check console for JavaScript errors
2. Ensure CSS file is loaded properly
3. Verify container has proper dimensions

### Performance Issues
1. Reduce grid size (`this.rows` and `this.cols`)
2. Increase transition duration for smoother animations
3. Consider using `will-change: transform` on `.box-cell`

### Styling Conflicts
1. Check CSS specificity issues
2. Ensure `background-boxes.css` is loaded after other styles
3. Use browser developer tools to inspect computed styles

## Demo Page

Visit `background-boxes-demo.html` for:
- Interactive examples
- Live customization controls
- Performance testing
- Integration previews

## Integration in TPI System

The component has been integrated into:
- ✅ Main dashboard (`index.html`)
- ✅ Price index page (`price-index.html`) 
- ✅ Product edit page (`edit.html`)
- ✅ Standalone demo page (`background-boxes-demo.html`)

Navigation links added to all pages for easy access to the demo.