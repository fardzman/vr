const video = document.getElementById('hero-video');

// Animation variables
let targetTime = 0;
let currentTime = 0;
const DURATION = 8; // Max video duration in seconds (based on requirements)
let isMobile = false;

// Linear interpolation function for smooth scrubbing
const lerp = (start, end, amt) => {
  return (1 - amt) * start + amt * end;
};

const checkDevice = () => {
  // Check if device supports hover/has fine pointer (mouse)
  isMobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 768;
};

const init = () => {
  checkDevice();
  
  if (isMobile) {
    // On mobile, just play the video normally
    video.play().catch(e => console.log("Autoplay prevented:", e));
    return;
  }

  // Desktop: bind mouse movement
  window.addEventListener('mousemove', (e) => {
    // Calculate normalized X position (0.0 to 1.0)
    // inverted based on requirements? 
    // "Mouse on the far right = video jumps to 0:00 (head turned right)"
    // "Mouse on the far left = video jumps to 0:06 (head turned left)"
    // So if x = 0 (left), time = 6. If x = width (right), time = 0.
    const xNormalized = e.clientX / window.innerWidth;
    const invertedX = 1 - xNormalized; 
    
    // Map to video duration (using 6 seconds as requested, or video.duration if available)
    const vidDuration = video.duration && !isNaN(video.duration) ? video.duration : DURATION;
    targetTime = invertedX * vidDuration;
  });

  // Pause the video because we are manually controlling the timeline
  video.pause();

  // Start the render loop
  requestAnimationFrame(updateVideo);
};

const updateVideo = () => {
  if (isMobile) return;

  // Lerp towards target time for butter-smooth effect
  currentTime = lerp(currentTime, targetTime, 0.08); // 0.08 is the smoothing factor

  // Ensure it's within bounds
  const vidDuration = video.duration && !isNaN(video.duration) ? video.duration : DURATION;
  currentTime = Math.max(0, Math.min(currentTime, vidDuration));

  // Only update if there is a noticeable difference (performance optimization)
  if (Math.abs(video.currentTime - currentTime) > 0.001) {
    video.currentTime = currentTime;
  }

  requestAnimationFrame(updateVideo);
};

// Wait for video metadata to be loaded so we know duration and can seek
video.addEventListener('loadedmetadata', () => {
  // Video is ready, we can reveal it
  video.style.opacity = '1';
  init();
});

// Fallback in case metadata is already loaded or fails
if (video.readyState >= 1) {
  video.style.opacity = '1';
  init();
}

// Handle resize
window.addEventListener('resize', () => {
  const wasMobile = isMobile;
  checkDevice();
  if (isMobile && !wasMobile) {
    video.play();
  } else if (!isMobile && wasMobile) {
    video.pause();
    requestAnimationFrame(updateVideo);
  }
});
