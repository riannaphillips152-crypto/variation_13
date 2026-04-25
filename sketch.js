let mic;
let fft;
let isStarted = false;
let time = 0;

// THE PALETTE: Base colors and their "Loud" counterparts
const COLORS = {
  greenBase: '#00FF9F',   // Mint Green
  greenLoud: '#FFF200',   // Electric Yellow
  purpleBase: '#7B00FF',  // Royal Purple
  purpleLoud: '#FF8C00'   // Vibrant Orange
};

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.id('chromaWeave-canvas');
  
  colorMode(HSB, 360, 100, 100, 1);
  rectMode(CENTER); 
  noFill(); 
  
  mic = new p5.AudioIn();
  fft = new p5.FFT(0.8, 64); 
  fft.setInput(mic);
}

function draw() {
  background(0); 

  drawNavigation();

  if (!isStarted) {
    drawSyncPrompt(); 
    return;
  }

  fft.analyze();
  let vol = mic.getLevel();
  let bass = fft.getEnergy("bass");
  let treble = fft.getEnergy("treble"); 

  // FULL WINDOW CALCULATIONS
  // Radius is set to the distance from center to the furthest corner
  let maxRadius = dist(0, 0, width/2, height/2);
  
  // Dynamic rings: creates more rings on larger screens to maintain density
  let rings = floor(maxRadius / 35); 
  let segments = 28; // Increased segments for a fuller look
  
  let shiftAmt = map(vol, 0, 0.35, 0, 1, true);

  push();
  translate(width / 2, height / 2); 

  for (let r = 1; r <= rings; r++) {
    let radius = (r / rings) * maxRadius;
    
    // Add a slight stagger to every other ring for a more "woven" look
    let ringOffset = (r % 2 === 0) ? (TWO_PI / segments / 2) : 0;

    for (let s = 0; s < segments; s++) {
      let angle = map(s, 0, segments, 0, TWO_PI) + ringOffset;
      
      let x = radius * cos(angle);
      let y = radius * sin(angle);
      
      push();
      translate(x, y);
      
      let noiseVal = noise(r * 0.2, s * 0.1, time);
      
      // Face the center + audio/noise rotation
      let rotationBase = angle + map(noiseVal, 0, 1, -PI, PI);
      rotate(rotationBase + (vol * 6.0));

      let isWarp = (r + s) % 2 === 0;

      // FILL DYNAMICS
      // Cell sizing based on the current ring's radius to keep scale uniform
      let w = (maxRadius / rings) * 1.8;
      let targetW = map(bass, 0, 255, w * 0.8, w * 3.5);
      let targetH = map(treble, 0, 255, w * 0.3, w * 2.0);
      
      let strokeCol;
      if (isWarp) {
        strokeCol = lerpColor(color(COLORS.purpleBase), color(COLORS.purpleLoud), shiftAmt);
      } else {
        strokeCol = lerpColor(color(COLORS.greenBase), color(COLORS.greenLoud), shiftAmt);
      }

      strokeCol.setAlpha(0.65); 
      stroke(strokeCol);
      strokeWeight(max(1.2, vol * 22));

      rect(0, 0, targetW, targetH, 3);
      
      pop();
    }
  }
  pop();
  
  time += 0.007; 
}

// --- MASTER SYNC PROMPT ---
function drawSyncPrompt() {
  push();
  stroke(255, 0.6); 
  strokeWeight(1);
  noFill();
  translate(width/2, height/2);
  circle(0, 0, 80 + sin(frameCount * 0.1) * 15);
  
  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(11);
  textStyle(BOLD);
  textFont('Inter');
  text("TOUCH TO START WEAVE", 0, 0);
  pop();
}

// --- MASTER NAVIGATION ---
function drawNavigation() {
  push();
  textFont('Inter');
  noStroke();
  textAlign(RIGHT, TOP);

  let isOverHome = (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55);
  
  textSize(14);
  textStyle(BOLD);
  fill(255, isOverHome ? 255 : 180); 
  text("HOME", width - 40, 40);

  textSize(11);
  textStyle(NORMAL);
  fill(255, 100); 
  text("VARIATION 13", width - 40, 62);
  
  if (isOverHome) cursor(HAND); 
  pop();
}

function mousePressed() {
  if (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55) {
    window.location.href = 'https://riannaphillips152-crypto.github.io/CHROMAWEAVE/';
    return;
  }
  if (!isStarted) initAudio();
}

function touchStarted() {
  if (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55) {
    window.location.href = 'https://riannaphillips152-crypto.github.io/CHROMAWEAVE/';
    return false;
  }
  if (!isStarted) initAudio();
  return false; 
}

function initAudio() {
  userStartAudio().then(() => {
    mic.start(); 
    isStarted = true;
  });
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}