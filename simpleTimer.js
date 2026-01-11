// Simple Rubik's Cube Timer - Simplified from ufufr project
// DrawCube class for handling cube visualization
class DrawCube {
    constructor(containerId) {
        this.colorMapping = {
            'd': '#FFFFFF', // White
            'u': '#FFFF00', // Yellow
            'f': '#FF0000', // Red
            'b': '#FFA500', // Orange
            'l': '#0000FF', // Blue
            'r': '#00FF00'  // Green
        };
        
        this.size = 40;
        this.faceSize = 3 * this.size + 10;
        this.svgNS = "http://www.w3.org/2000/svg";
        this.pieces = [];
        
        this.initializeCube(containerId);
        this.setupEventListeners();
    }
    
    initializeCube(containerId) {
        this.svg = document.createElementNS(this.svgNS, "svg");
        this.svg.setAttribute("width", this.faceSize * 4);
        this.svg.setAttribute("height", this.faceSize * 3);
        this.svg.setAttribute("viewBox", `0 0 ${this.faceSize * 4} ${this.faceSize * 3}`);
        
        // Draw all faces
        this.drawFace(1, 0); // Top
        this.drawFace(2, 1); // Right
        this.drawFace(1, 1); // Front
        this.drawFace(1, 2); // Bottom
        this.drawFace(0, 1); // Left
        this.drawFace(3, 1); // Back
        
        document.getElementById(containerId).appendChild(this.svg);
    }
    
    drawFace(xx, yy) {
        const startX = xx * this.faceSize;
        const startY = yy * this.faceSize;
        
        for (let i = 0; i < 9; i++) {
            const x = startX + (i % 3) * this.size;
            const y = startY + Math.floor(i / 3) * this.size;

            const rect = document.createElementNS(this.svgNS, "rect");
            rect.setAttribute("x", x);
            rect.setAttribute("y", y);
            rect.setAttribute("width", this.size);
            rect.setAttribute("height", this.size);
            rect.setAttribute("stroke", "#000000");

            this.pieces.push(rect);
            this.svg.appendChild(rect);
        }
    }
    
    updatePieceColors(str) {
        for (let i = 0; i < str.length; i++) {
            this.pieces[i].setAttribute("fill", this.colorMapping[str[i]]);
        }
    }
    
    resizeCanvas() {
        let s = Math.min(window.innerWidth / 4 - 20, this.faceSize) / this.faceSize;
        this.svg.style.transform = `scale(${s})`;
    }
    
    setupEventListeners() {
        window.addEventListener('resize', () => this.resizeCanvas());
        window.addEventListener('load', () => this.resizeCanvas());
    }
}

// Timer class for handling timing functionality
class Timer {
    constructor(canvasId, timerContainerId, timerDisplayId) {
        this.canvas = document.getElementById(canvasId);
        this.timerContainer = document.getElementById(timerContainerId);
        this.timerDisplay = document.getElementById(timerDisplayId);
        this.timerInterval = null;
        this.startTime = null;
        this.longPressTimer = null;
        this.isTimerRunning = false;
        this.pressStarted = false;
        
        this.setupEventListeners();
    }
    
    formatTime(time) {
        const minutes = Math.floor(time / 60000);
        const seconds = Math.floor((time % 60000) / 1000);
        const milliseconds = Math.floor((time % 1000) / 10);
        return minutes > 0 
            ? `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`
            : `${seconds}.${milliseconds.toString().padStart(2, '0')}`;
    }
    
    startTimer() {
        this.isTimerRunning = true;
        this.startTime = new Date().getTime();
        this.timerInterval = setInterval(() => {
            const currentTime = new Date().getTime() - this.startTime;
            this.timerDisplay.textContent = this.formatTime(currentTime);
        }, 37);
    }
    
    stopTimer() {
        if (this.isTimerRunning) {
            const finalTime = new Date().getTime() - this.startTime;
            if (finalTime < 200) return;
            clearInterval(this.timerInterval);
            this.isTimerRunning = false;
            
            // Display final time at bottom
            const finalTimeStr = this.formatTime(finalTime);
            document.getElementById('final-time').textContent = finalTimeStr;
        }
        this.timerContainer.style.display = 'none';
        
        // Auto-generate new scramble after stopping timer
        setTimeout(() => {
            generateNewScramble();
        }, 500);
    }
    
    prepareTimer() {
        this.timerContainer.style.display = 'flex';
        this.timerDisplay.textContent = '0.00';
    }
    
    startLongPress() {
        this.pressStarted = true;
        this.longPressTimer = setTimeout(() => {
            this.prepareTimer();
        }, 500);
        return true;
    }
    
    endPress() {
        if (this.pressStarted) {
            clearTimeout(this.longPressTimer);
            if (this.timerContainer.style.display === 'flex' && !this.isTimerRunning) {
                this.startTimer();
            }
            this.pressStarted = false;
        }
    }
    
    handleBlur() {
        if (this.pressStarted) {
            clearTimeout(this.longPressTimer);
            this.pressStarted = false;
            this.stopTimer();
        }
    }
    
    setupEventListeners() {
        // Mouse events for desktop
        this.canvas.addEventListener('mousedown', () => this.startLongPress());
        document.addEventListener('mouseup', () => this.endPress());
        
        // Touch events for mobile
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.startLongPress();
        });
        document.addEventListener('touchend', (e) => {
            if (this.pressStarted || this.isTimerRunning) {
                e.preventDefault();
                this.endPress();
            }
        });
        document.addEventListener('touchcancel', () => this.handleBlur());
        
        // Click on timer to stop
        this.timerContainer.addEventListener('mousedown', () => this.stopTimer());
        this.timerContainer.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.stopTimer();
        });
        
        // Handle window blur
        window.addEventListener('blur', () => this.handleBlur());
        
        // Space bar to start/stop timer
        document.addEventListener('keydown', (e) => {
            if (e.key === ' ') {
                e.preventDefault();
                if (this.isTimerRunning) {
                    this.stopTimer();
                } else {
                    this.startLongPress();
                }
            }
        });
        
        document.addEventListener('keyup', (e) => {
            if (e.key === ' ' && !this.isTimerRunning) {
                e.preventDefault();
                this.endPress();
            }
        });
    }
}

// Scramble history
let currentScramble = { cube: '', scr: '' };
let previousScramble = { cube: '', scr: '' };

// Initialize
const drawCube = new DrawCube('rubiksCubeContainer');
const timer = new Timer('canvas', 'timer-container', 'timer-display');

function generateNewScramble() {
    if (timer.isTimerRunning) return;
    
    // Save current as previous
    if (currentScramble.scr) {
        previousScramble = { ...currentScramble };
    }
    
    // Generate new scramble
    const cube = min2phase.randomCube().toLowerCase();
    const scr = min2phase.scramble(cube);
    
    currentScramble = { cube, scr };
    displayScramble(scr, cube);
}

function restorePreviousScramble() {
    if (timer.isTimerRunning || !previousScramble.scr) return;
    
    // Swap current and previous
    const temp = currentScramble;
    currentScramble = previousScramble;
    previousScramble = temp;
    
    displayScramble(currentScramble.scr, currentScramble.cube);
}

function displayScramble(scr, cube) {
    document.querySelector('.title').textContent = scr;
    drawCube.updatePieceColors(cube);
}

// Swipe gesture support
let touchStartX = 0;
let touchStartY = 0;
let mouseStartX = 0;
let mouseDown = false;

const minSwipeDistance = 80;

document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
});

document.addEventListener('touchend', (e) => {
    if (timer.isTimerRunning) return;
    
    const touchEndX = e.changedTouches[0].screenX;
    const touchEndY = e.changedTouches[0].screenY;
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    // Check if horizontal swipe is dominant
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
        if (deltaX > 0) {
            // Swipe right - new scramble
            generateNewScramble();
        } else {
            // Swipe left - previous scramble
            restorePreviousScramble();
        }
    }
});

// Mouse swipe support for desktop
document.addEventListener('mousedown', (e) => {
    mouseDown = true;
    mouseStartX = e.screenX;
});

document.addEventListener('mouseup', (e) => {
    if (mouseDown && !timer.isTimerRunning) {
        const deltaX = e.screenX - mouseStartX;
        if (Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX > 0) {
                // Swipe right - new scramble
                generateNewScramble();
            } else {
                // Swipe left - previous scramble
                restorePreviousScramble();
            }
        }
    }
    mouseDown = false;
});

// Arrow key support
document.addEventListener('keydown', (e) => {
    if (timer.isTimerRunning) return;
    
    if (e.key === 'ArrowRight') {
        e.preventDefault();
        generateNewScramble();
    } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        restorePreviousScramble();
    }
});

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    generateNewScramble();
    
    // Show tutorial on first visit only
    if (!localStorage.getItem('seenTutorial')) {
        document.getElementById('tutorial-modal').style.display = 'block';
        localStorage.setItem('seenTutorial', 'true');
    }
    
    // Register service worker (not on localhost)
    if ('serviceWorker' in navigator && !location.hostname.match(/localhost|127\.0\.0\.1/)) {
        navigator.serviceWorker.register('sw.js');
    }
});

// Close tutorial modal
function toggleTutorial() {
    document.getElementById('tutorial-modal').style.display = 'none';
}
