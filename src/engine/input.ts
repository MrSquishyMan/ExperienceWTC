// Keyboard, mouse (pointer lock) and touch (left: move stick, right: look; buttons for use / god / up / down).
export class Input {
  readonly keys = new Set<string>();
  readonly pressed = new Set<string>();     // went down this frame
  lookDX = 0; lookDY = 0;
  moveX = 0; moveY = 0;                      // touch stick, -1..1
  locked = false;
  enabled = true;                            // false while a menu is up: clicks do not take the pointer
  touch = false;
  private stickId: number | null = null; private lookId: number | null = null; private lx = 0; private ly = 0; private sx = 0; private sy = 0;

  constructor(private el: HTMLElement) {
    addEventListener('keydown', e => {
      if (e.repeat) return;
      if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) e.preventDefault();
      this.keys.add(e.code); this.pressed.add(e.code);
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    el.addEventListener('click', () => { if (this.enabled && !this.touch && document.pointerLockElement !== el) this.lock(); });
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === el; });
    addEventListener('mousemove', e => { if (this.locked) { this.lookDX += e.movementX; this.lookDY += e.movementY; } });
    el.addEventListener('mousedown', e => { if (this.locked && e.button === 0) { this.pressed.add('Use'); this.keys.add('Mouse'); } });
    addEventListener('mouseup', e => { if (e.button === 0) this.keys.delete('Mouse'); });
    // touch
    const joy = document.getElementById('joy')!, knob = joy.firstElementChild as HTMLElement;
    el.addEventListener('touchstart', e => {
      if (!this.touch) { this.touch = true; joy.style.display = 'block'; (document.getElementById('tbtn') as HTMLElement).style.display = 'flex'; }
      for (const t of Array.from(e.changedTouches)) {
        if (t.clientX < innerWidth * 0.4 && this.stickId === null) { this.stickId = t.identifier; this.sx = t.clientX; this.sy = t.clientY; }
        else if (this.lookId === null) { this.lookId = t.identifier; this.lx = t.clientX; this.ly = t.clientY; }
      }
      e.preventDefault();
    }, { passive: false });
    el.addEventListener('touchmove', e => {
      for (const t of Array.from(e.changedTouches)) {
        if (t.identifier === this.stickId) {
          const dx = (t.clientX - this.sx) / 50, dy = (t.clientY - this.sy) / 50, l = Math.hypot(dx, dy), k = l > 1 ? 1 / l : 1;
          this.moveX = dx * k; this.moveY = dy * k; knob.style.transform = `translate(${this.moveX * 40}px,${this.moveY * 40}px)`;
        } else if (t.identifier === this.lookId) { this.lookDX += (t.clientX - this.lx) * 1.6; this.lookDY += (t.clientY - this.ly) * 1.6; this.lx = t.clientX; this.ly = t.clientY; }
      }
      e.preventDefault();
    }, { passive: false });
    const end = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) {
        if (t.identifier === this.stickId) { this.stickId = null; this.moveX = this.moveY = 0; knob.style.transform = ''; }
        if (t.identifier === this.lookId) this.lookId = null;
      }
    };
    el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
    for (const b of Array.from(document.querySelectorAll<HTMLElement>('#tbtn b'))) {
      const k = b.dataset.k!;
      b.addEventListener('touchstart', e => { this.keys.add(k); this.pressed.add(k); if (k === 'KeyE') this.pressed.add('Use'); e.preventDefault(); e.stopPropagation(); }, { passive: false });
      b.addEventListener('touchend', e => { this.keys.delete(k); e.preventDefault(); e.stopPropagation(); }, { passive: false });
    }
  }
  lock() { const r = (this.el as HTMLElement & { requestPointerLock(o?: unknown): Promise<void> | void }).requestPointerLock?.(); if (r instanceof Promise) r.catch(() => undefined); }
  endFrame() { this.pressed.clear(); this.lookDX = this.lookDY = 0; }
}
