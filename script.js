// script.js - Making the UI functionality workable

document.addEventListener('DOMContentLoaded', () => {
    /* --- Tab Switching Logic (Left Sidebar) --- */
    const tabButtons = document.querySelectorAll('.tab-button');
    const panels = document.querySelectorAll('.panel');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove 'active' class from all tab buttons
            tabButtons.forEach(btn => btn.classList.remove('active'));
            // Add 'active' class to the clicked button
            button.classList.add('active');

            // Hide all panels
            panels.forEach(panel => panel.classList.add('hidden'));

            // Show the panel corresponding to the clicked tab
            const targetPanelId = button.dataset.panel + '-panel';
            document.getElementById(targetPanelId).classList.remove('hidden');
        });
    });

    /* --- Canvas Element Selection and Property Panel Update --- */
    const canvas = document.getElementById('book-cover-canvas');
    const canvasElements = document.querySelectorAll('.canvas-element');
    const propertyGroups = document.querySelectorAll('.property-group');
    const noElementSelectedMsg = document.getElementById('no-element-selected');

    let selectedElement = null; // Stores the currently selected canvas element

    // Function to update the property panel based on the selected element
    const updatePropertyPanel = () => {
        // Hide all property groups and show the "no element selected" message by default
        propertyGroups.forEach(group => group.style.display = 'none');
        noElementSelectedMsg.style.display = 'block';

        if (selectedElement) {
            noElementSelectedMsg.style.display = 'none'; // Hide message if element is selected
            document.getElementById('general-properties').style.display = 'block'; // Always show general properties

            const elementType = selectedElement.dataset.type;

            // Show specific property groups based on element type
            if (elementType === 'text') {
                document.getElementById('text-properties').style.display = 'block';
                // Populate text properties
                document.getElementById('font-family').value = selectedElement.style.fontFamily || 'Inter, sans-serif';
                document.getElementById('font-size').value = parseFloat(selectedElement.style.fontSize) || 24;
                document.getElementById('font-color').value = rgbToHex(selectedElement.style.color) || '#000000';
                document.getElementById('line-height').value = parseFloat(selectedElement.style.lineHeight) || 1.2;
                // Update alignment buttons based on current style
                document.querySelectorAll('.align-buttons button').forEach(btn => {
                    btn.classList.remove('active');
                    if (selectedElement.style.textAlign === btn.dataset.align) {
                        btn.classList.add('active');
                    }
                });

            } else if (elementType === 'image') {
                document.getElementById('image-properties').style.display = 'block';
                // Populate image properties
                document.getElementById('image-opacity').value = parseFloat(selectedElement.style.opacity) || 1;

            } else if (elementType === 'shape') {
                document.getElementById('shape-properties').style.display = 'block';
                // Populate shape properties
                document.getElementById('shape-fill-color').value = rgbToHex(selectedElement.style.backgroundColor) || '#ffc107';
                document.getElementById('shape-border-color').value = rgbToHex(selectedElement.style.borderColor) || '#dc3545';
                document.getElementById('shape-border-width').value = parseFloat(selectedElement.style.borderWidth) || 0;
            }

            // Populate general properties (position, size, rotation)
            document.getElementById('element-x').value = parseFloat(selectedElement.style.left) || 0;
            document.getElementById('element-y').value = parseFloat(selectedElement.style.top) || 0;
            document.getElementById('element-width').value = parseFloat(selectedElement.style.width) || 100;
            document.getElementById('element-height').value = parseFloat(selectedElement.style.height) || 100;
            // For rotation, we need to parse the transform property if it exists
            const transformMatch = selectedElement.style.transform.match(/rotate\(([-]?\d*\.?\d+)deg\)/);
            document.getElementById('element-rotation').value = transformMatch ? parseFloat(transformMatch[1]) : 0;

            // Highlight selected layer in layers panel
            document.querySelectorAll('.layer-item').forEach(layer => layer.classList.remove('selected'));
            const layerId = selectedElement.dataset.id ? `layer${selectedElement.dataset.id.replace('el', '')}` : null;
            if (layerId) {
                const correspondingLayer = document.querySelector(`.layer-item[data-layer-id="${layerId}"]`);
                if (correspondingLayer) {
                    correspondingLayer.classList.add('selected');
                }
            }

        }
    };

    // Add click listener to each canvas element for selection
    canvasElements.forEach(element => {
        element.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent canvas click from deselecting
            if (selectedElement) {
                selectedElement.classList.remove('selected');
            }
            selectedElement = element;
            selectedElement.classList.add('selected');
            updatePropertyPanel();
        });
    });

    // Deselect element if canvas background is clicked
    canvas.addEventListener('click', () => {
        if (selectedElement) {
            selectedElement.classList.remove('selected');
            selectedElement = null;
            updatePropertyPanel(); // Clear property panel
        }
    });

    /* --- Property Panel Input Change Listeners --- */
    // General Properties
    document.getElementById('element-x').addEventListener('input', (e) => {
        if (selectedElement) selectedElement.style.left = `${e.target.value}px`;
    });
    document.getElementById('element-y').addEventListener('input', (e) => {
        if (selectedElement) selectedElement.style.top = `${e.target.value}px`;
    });
    document.getElementById('element-width').addEventListener('input', (e) => {
        if (selectedElement) selectedElement.style.width = `${e.target.value}px`;
    });
    document.getElementById('element-height').addEventListener('input', (e) => {
        if (selectedElement) selectedElement.style.height = `${e.target.value}px`;
    });
    document.getElementById('element-rotation').addEventListener('input', (e) => {
        if (selectedElement) selectedElement.style.transform = `rotate(${e.target.value}deg)`;
    });

    // Text Properties
    document.getElementById('font-family').addEventListener('change', (e) => {
        if (selectedElement && selectedElement.dataset.type === 'text') {
            selectedElement.style.fontFamily = e.target.value;
        }
    });
    document.getElementById('font-size').addEventListener('input', (e) => {
        if (selectedElement && selectedElement.dataset.type === 'text') {
            selectedElement.style.fontSize = `${e.target.value}px`;
        }
    });
    document.getElementById('font-color').addEventListener('input', (e) => {
        if (selectedElement && selectedElement.dataset.type === 'text') {
            selectedElement.style.color = e.target.value;
        }
    });
    document.getElementById('line-height').addEventListener('input', (e) => {
        if (selectedElement && selectedElement.dataset.type === 'text') {
            selectedElement.style.lineHeight = e.target.value;
        }
    });
    document.querySelectorAll('.align-buttons button').forEach(button => {
        button.addEventListener('click', (e) => {
            if (selectedElement && selectedElement.dataset.type === 'text') {
                const alignValue = e.target.dataset.align;
                selectedElement.style.textAlign = alignValue;
                // Update active state of alignment buttons
                document.querySelectorAll('.align-buttons button').forEach(btn => btn.classList.remove('active'));
                e.target.classList.add('active');
            }
        });
    });

    // Image Properties
    document.getElementById('image-opacity').addEventListener('input', (e) => {
        if (selectedElement && selectedElement.dataset.type === 'image') {
            selectedElement.style.opacity = e.target.value;
        }
    });

    // Shape Properties
    document.getElementById('shape-fill-color').addEventListener('input', (e) => {
        if (selectedElement && selectedElement.dataset.type === 'shape') {
            selectedElement.style.backgroundColor = e.target.value;
        }
    });
    document.getElementById('shape-border-color').addEventListener('input', (e) => {
        if (selectedElement && selectedElement.dataset.type === 'shape') {
            const borderWidth = document.getElementById('shape-border-width').value;
            selectedElement.style.borderColor = e.target.value;
            // Ensure border is visible if color is set
            if (parseFloat(borderWidth) === 0) {
                selectedElement.style.borderWidth = '2px'; // Default border width if previously 0
                document.getElementById('shape-border-width').value = 2;
            }
        }
    });
    document.getElementById('shape-border-width').addEventListener('input', (e) => {
        if (selectedElement && selectedElement.dataset.type === 'shape') {
            selectedElement.style.borderWidth = `${e.target.value}px`;
            // If border width is greater than 0, ensure a default color is set if none exists
            if (parseFloat(e.target.value) > 0 && !selectedElement.style.borderColor) {
                selectedElement.style.borderColor = document.getElementById('shape-border-color').value || '#000000';
            }
        }
    });


    /* --- Basic Drag and Drop Functionality --- */
    let isDragging = false;
    let currentElement = null;
    let initialX;
    let initialY;
    let xOffset = 0;
    let yOffset = 0;

    canvas.addEventListener('mousedown', dragStart);
    canvas.addEventListener('mouseup', dragEnd);
    canvas.addEventListener('mousemove', drag);

    function dragStart(e) {
        // Only start dragging if a canvas-element is clicked
        if (e.target.classList.contains('canvas-element')) {
            isDragging = true;
            currentElement = e.target;

            // Calculate offset from top-left of element to mouse click
            initialX = e.clientX - currentElement.getBoundingClientRect().left;
            initialY = e.clientY - currentElement.getBoundingClientRect().top;

            // Get current element position relative to canvas
            const elementRect = currentElement.getBoundingClientRect();
            const canvasRect = canvas.getBoundingClientRect();
            xOffset = elementRect.left - canvasRect.left;
            yOffset = elementRect.top - canvasRect.top;

            // Add dragging class for potential styling
            currentElement.classList.add('dragging');

            // Select the element when dragging starts
            if (selectedElement) {
                selectedElement.classList.remove('selected');
            }
            selectedElement = currentElement;
            selectedElement.classList.add('selected');
            updatePropertyPanel();
        }
    }

    function dragEnd() {
        isDragging = false;
        if (currentElement) {
            currentElement.classList.remove('dragging');
            currentElement = null;
        }
    }

    function drag(e) {
        if (!isDragging || !currentElement) return;

        e.preventDefault(); // Prevent default browser drag behavior

        // Get canvas position to calculate relative position
        const canvasRect = canvas.getBoundingClientRect();

        // Calculate new position relative to the canvas
        let newX = e.clientX - canvasRect.left - initialX;
        let newY = e.clientY - canvasRect.top - initialY;

        // Apply new position
        currentElement.style.left = `${newX}px`;
        currentElement.style.top = `${newY}px`;

        // Update property panel if element is still selected
        if (selectedElement === currentElement) {
            document.getElementById('element-x').value = newX.toFixed(0);
            document.getElementById('element-y').value = newY.toFixed(0);
        }
    }


    /* --- Utility Functions --- */
    // Function to convert RGB color to Hex (for property panel display)
    function rgbToHex(rgb) {
        if (!rgb || rgb.startsWith('#')) return rgb; // Already hex or empty

        const parts = rgb.match(/\d+/g);
        if (!parts || parts.length < 3) return '#000000'; // Default black

        const r = parseInt(parts[0]);
        const g = parseInt(parts[1]);
        const b = parseInt(parts[2]);

        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
    }


    // Initialize the property panel state on load
    updatePropertyPanel();
});