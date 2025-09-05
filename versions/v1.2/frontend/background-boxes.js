/**
 * Background Boxes Animation Component
 * Vanilla JS implementation inspired by Framer Motion effects
 */
class BackgroundBoxes {
    constructor(container) {
        this.container = container;
        this.colors = [
            'rgb(125, 211, 252)', // sky-300
            'rgb(249, 168, 212)', // pink-300  
            'rgb(134, 239, 172)', // green-300
            'rgb(253, 224, 71)',  // yellow-300
            'rgb(252, 165, 165)', // red-300
            'rgb(216, 180, 254)', // purple-300
            'rgb(147, 197, 253)', // blue-300
            'rgb(165, 180, 252)', // indigo-300
            'rgb(196, 181, 253)', // violet-300
        ];
        this.rows = 150;
        this.cols = 100;
        this.init();
    }

    getRandomColor() {
        return this.colors[Math.floor(Math.random() * this.colors.length)];
    }

    createPlusIcon() {
        return `
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m6-6H6" />
            </svg>
        `;
    }

    init() {
        // Clear container
        this.container.innerHTML = '';
        
        // Create main boxes container
        const boxesContainer = document.createElement('div');
        boxesContainer.className = 'background-boxes-container';
        
        // Create grid
        const grid = document.createElement('div');
        grid.className = 'boxes-grid';
        
        // Generate rows and columns
        for (let i = 0; i < this.rows; i++) {
            const row = document.createElement('div');
            row.className = 'box-row';
            
            for (let j = 0; j < this.cols; j++) {
                const cell = document.createElement('div');
                cell.className = 'box-cell';
                
                // Add plus icon to every other cell in a checkerboard pattern
                if (j % 2 === 0 && i % 2 === 0) {
                    cell.innerHTML = this.createPlusIcon();
                }
                
                // Add hover effect
                cell.addEventListener('mouseenter', () => {
                    cell.style.backgroundColor = this.getRandomColor();
                });
                
                cell.addEventListener('mouseleave', () => {
                    setTimeout(() => {
                        cell.style.backgroundColor = 'transparent';
                    }, 300);
                });
                
                row.appendChild(cell);
            }
            
            grid.appendChild(row);
        }
        
        boxesContainer.appendChild(grid);
        this.container.appendChild(boxesContainer);
        
        // Add mask overlay
        const mask = document.createElement('div');
        mask.className = 'boxes-mask';
        this.container.appendChild(mask);
    }
}

/**
 * Create a demo container with background boxes
 * @param {HTMLElement} parentElement - Element to append the demo to
 * @param {Object} options - Configuration options
 */
function createBackgroundBoxesDemo(parentElement, options = {}) {
    const {
        title = "卷烟价格监测系统",
        subtitle = "TobaccoPrice Intelligence",
        className = ""
    } = options;
    
    // Create demo container
    const demoContainer = document.createElement('div');
    demoContainer.className = `background-boxes-demo ${className}`;
    
    // Add content
    const titleElement = document.createElement('h1');
    titleElement.className = 'demo-title';
    titleElement.textContent = title;
    
    const subtitleElement = document.createElement('p');
    subtitleElement.className = 'demo-subtitle';
    subtitleElement.textContent = subtitle;
    
    demoContainer.appendChild(titleElement);
    demoContainer.appendChild(subtitleElement);
    
    // Initialize background boxes
    const boxes = new BackgroundBoxes(demoContainer);
    
    // Append to parent
    parentElement.appendChild(demoContainer);
    
    return {
        container: demoContainer,
        boxes: boxes,
        destroy: () => {
            if (parentElement.contains(demoContainer)) {
                parentElement.removeChild(demoContainer);
            }
        }
    };
}

// Export for use in other files
window.BackgroundBoxes = BackgroundBoxes;
window.createBackgroundBoxesDemo = createBackgroundBoxesDemo;