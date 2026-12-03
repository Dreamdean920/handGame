import {Gesture} from "./rules.mjs";
  const dist = (p1, p2) => Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
  const isExtended = (l, t, p) => l[t].y < l[p].y;

  export const detectGesture = (results) => {
    if (!results.landmarks || results.landmarks.length === 0) return Gesture.NONE;
    const hands = results.landmarks;
    const numHands = hands.length;

    // Two Hands Logic
    if (numHands === 2) {
      const h1 = hands[0];
      const h2 = hands[1];
      const sizeRef = dist(h1[0], h1[9]);

      // Prayer (Palms Close)
      if (dist(h1[0], h2[0]) < sizeRef * 1.5 && dist(h1[12], h2[12]) < sizeRef * 1.5) {
        return Gesture.HANDS_PRAYER;
      }
      // Triangle (Thumbs & Index touch)
      if (dist(h1[4], h2[4]) < sizeRef * 0.8 && dist(h1[8], h2[8]) < sizeRef * 0.8) {
        return Gesture.TRIANGLE;
      }
      // Fist + Sword
      const isFist = (h) => !isExtended(h, 8, 6) && !isExtended(h, 12, 10);
      const isSword = (h) => isExtended(h, 8, 6) && isExtended(h, 12, 10) && !isExtended(h, 16, 14);
      
      const s1 = isFist(h1) ? 'F' : (isSword(h1) ? 'S' : 'O');
      const s2 = isFist(h2) ? 'F' : (isSword(h2) ? 'S' : 'O');
      
      if ((s1 === 'F' && s2 === 'S') || (s1 === 'S' && s2 === 'F')) return Gesture.FIST_SWORD;
    }

    // Single Hand Logic (or Dominant Hand)
    // We prioritize 2-hand gestures, if none, check hand 0
    const h = hands[0];
    const index = isExtended(h, 8, 6);
    const middle = isExtended(h, 12, 10);
    const ring = isExtended(h, 16, 14);
    const pinky = isExtended(h, 20, 18);
    const extCount = [index, middle, ring, pinky].filter(Boolean).length;

    // Sword Finger
    if (index && middle && !ring && !pinky) return Gesture.SWORD;
    
    // Fist
    if (extCount === 0) return Gesture.FIST;

    // Palm (Open Hand)
    // Simple check: All extended.
    if (extCount === 4) return Gesture.PALM;

    return Gesture.NONE; };
