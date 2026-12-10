// v2.0.26: cascaded sun shadows that are redrawn only when they need to be.
// three's CSMShadowNode refits every cascade to the view and redraws every shadow map every frame. The steel and the sun are still,
// so a cascade's map stays right until the view has moved or turned enough to need a new fit: cascade i is redrawn when the camera
// has moved more than MOVE * 3^i ft or turned more than TURN degrees since its last fit (near cascades often, far ones seldom). A
// cascade that is not due keeps its old placement as well as its old map, so the two always agree.
import * as THREE from 'three/webgpu';
import { CSMShadowNode } from 'three/examples/jsm/csm/CSMShadowNode.js';

const MOVE = 0.75, TURN = 2.5;

type LwLight = THREE.Object3D & { target: THREE.Object3D; shadow: THREE.LightShadow };
export class CachedCSMShadowNode extends CSMShadowNode {
  private fitPos: (THREE.Vector3 | null)[] = [];
  private fitDir: THREE.Vector3[] = [];
  /** cascades redrawn since the last call (for the info overlay) */
  redrawn = 0;
  /** force every cascade to refit and redraw (a setting changed) */
  invalidate() { this.fitPos = []; }

  override updateBefore(frame: THREE.NodeFrame): boolean | undefined {
    const lights = (this as unknown as { lights: LwLight[] }).lights, cam = (this as unknown as { camera: THREE.Camera }).camera;
    if (!cam) return super.updateBefore(frame);
    const pos = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld);
    const dir = new THREE.Vector3(0, 0, -1).transformDirection(cam.matrixWorld);
    const keep = lights.map(l => ({ p: l.position.clone(), t: l.target.position.clone() }));
    const r = super.updateBefore(frame);
    const cosT = Math.cos((TURN * Math.PI) / 180);
    lights.forEach((l, i) => {
      l.shadow.autoUpdate = false;
      const fp = this.fitPos[i];
      const due = !fp || fp.distanceTo(pos) > MOVE * 3 ** i || this.fitDir[i].dot(dir) < cosT;
      if (due) { this.fitPos[i] = pos.clone(); this.fitDir[i] = dir.clone(); l.shadow.needsUpdate = true; this.redrawn++; }
      else { l.position.copy(keep[i].p); l.target.position.copy(keep[i].t); l.updateMatrixWorld(); l.target.updateMatrixWorld(); }
    });
    return r;
  }
}
