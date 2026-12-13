import type { AppDefinition } from './types';

export const clockApp: AppDefinition = {
  id: 'clock',
  title: 'Clock',
  icon: '🕒',
  width: 280,
  height: 320,
  mount(container) {
    container.classList.add('nos-app', 'nos-clock-app');
    const canvas = document.createElement('canvas');
    canvas.width = 220;
    canvas.height = 220;
    const digital = document.createElement('div');
    digital.className = 'nos-clock-digital';
    const date = document.createElement('div');
    date.className = 'nos-clock-date';
    container.append(canvas, digital, date);
    const ctx = canvas.getContext('2d')!;

    const hand = (angle: number, length: number, width: number, color: string) => {
      ctx.save();
      ctx.rotate(angle);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, length * 0.15);
      ctx.lineTo(0, -length);
      ctx.stroke();
      ctx.restore();
    };

    const draw = () => {
      const now = new Date();
      const r = canvas.width / 2;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.translate(r, r);
      ctx.beginPath();
      ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
      for (let i = 0; i < 60; i++) {
        ctx.save();
        ctx.rotate((i / 60) * Math.PI * 2);
        ctx.fillStyle = i % 5 === 0 ? '#fff' : 'rgba(255,255,255,0.35)';
        ctx.fillRect(-1, -r + 10, 2, i % 5 === 0 ? 12 : 5);
        ctx.restore();
      }
      const s = now.getSeconds() + now.getMilliseconds() / 1000;
      const m = now.getMinutes() + s / 60;
      const h = (now.getHours() % 12) + m / 60;
      hand((h / 12) * Math.PI * 2, r * 0.5, 6, '#fff');
      hand((m / 60) * Math.PI * 2, r * 0.75, 4, '#cfd8ff');
      hand((s / 60) * Math.PI * 2, r * 0.85, 1.5, '#ff7a59');
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ff7a59';
      ctx.fill();
      digital.textContent = now.toLocaleTimeString();
      date.textContent = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    };

    let raf = 0;
    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  },
};
