// SPDX-License-Identifier: Apache-2.0
// Shared by the POD working indicator and the offline assessment.
export function drawParticleRing(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return () => {};
  const size = canvas.width;
  const spread = () => Math.random() + Math.random() + Math.random() - 1.5;
  const dots = Array.from({ length: 4000 }, () => ({
    angle: Math.random() * Math.PI * 2,
    radius: size * .4 + spread() * 30,
    speed: .04 + Math.random() * .14,
    size: 1.2 + Math.random() * 2,
    phase: Math.random() * Math.PI * 2,
  }));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0;
  function draw(time) {
    const t = still ? 0 : time / 1000;
    context.clearRect(0, 0, size, size);
    context.fillStyle = getComputedStyle(canvas).color;
    for (const dot of dots) {
      const angle = dot.angle + t * dot.speed;
      const radius = dot.radius + Math.sin(t * 1.5 + dot.phase) * 4;
      context.fillRect(size / 2 + Math.cos(angle) * radius, size / 2 + Math.sin(angle) * radius, dot.size, dot.size);
    }
    if (!still) frame = requestAnimationFrame(draw);
  }
  draw(performance.now());
  return () => cancelAnimationFrame(frame);
}
