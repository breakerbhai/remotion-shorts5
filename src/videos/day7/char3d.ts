// True 3D Articulated Character Rig (Char3D) with thick 3D capsule limbs (radius 0.06-0.085),
// shoulder+elbow+wrist & hip+knee+ankle+shoe joints, 3D head+hair/topi, and crisp Canvas2D face overlay.
import * as THREE from "three";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import { Outfit, Expr, Gesture, Prop } from "./toon";

export type CharPose = {
  x: number;
  y: number;
  z: number;
  rotY?: number;
  scale?: number;
  mode?: "stand" | "walk" | "kneel" | "sit";
  phase?: number;
  expr?: Expr;
  gesture?: Gesture;
  gesturePhase?: number;
  prop?: Prop;
  mouthOpen?: number;
  blink?: number;
  sweat?: boolean;
  breath?: number;
  bendFwd?: number;
  pointDir?: -1 | 1;
  wave?: number;
};

const capGeo = (r: number, len: number) => new THREE.CapsuleGeometry(r, len, 5, 10);

export class Char3D {
  group = new THREE.Group();
  private hips = new THREE.Group();
  private torsoGroup = new THREE.Group();
  private headGroup = new THREE.Group();
  private faceMat: THREE.MeshBasicMaterial;
  private faceCv: HTMLCanvasElement;
  private faceTex: THREE.CanvasTexture;
  private lastFaceKey = "";

  // Articulated limb joints
  private shL = new THREE.Group();
  private elbL = new THREE.Group();
  private shR = new THREE.Group();
  private elbR = new THREE.Group();
  private hipL = new THREE.Group();
  private kneeL = new THREE.Group();
  private hipR = new THREE.Group();
  private kneeR = new THREE.Group();

  // Held 3D props
  private propBricks = new THREE.Group();
  private propHammer = new THREE.Group();
  private propGlue = new THREE.Group();
  private propPhone = new THREE.Group();
  private propStapler = new THREE.Group();

  private shirtMat: THREE.MeshLambertMaterial;
  private pantsMat: THREE.MeshLambertMaterial;
  private hairMesh: THREE.Mesh;
  private topiMesh: THREE.Mesh;

  constructor(parent: THREE.Object3D, outfit: Outfit) {
    const stout = outfit.build === "stout";
    const skinCol = outfit.skin ?? "#e3ac82";
    const skinMat = twoTone(new THREE.MeshLambertMaterial({ color: skinCol }));
    this.shirtMat = twoTone(new THREE.MeshLambertMaterial({ color: outfit.jacket }));
    this.pantsMat = twoTone(new THREE.MeshLambertMaterial({ color: outfit.pants }));
    const shoeMat = twoTone(new THREE.MeshLambertMaterial({ color: outfit.boots }));
    const hairMat = twoTone(new THREE.MeshLambertMaterial({ color: outfit.hair ?? "#1e1922" }));
    const topiMat = twoTone(new THREE.MeshLambertMaterial({ color: "#faf8f2" }));

    // Grounded hip height at y = 0.78 (thigh 0.38 + shin 0.36 + shoe 0.04)
    this.hips.position.set(0, 0.78, 0);
    this.group.add(this.hips);

    // Pelvis bridge
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(stout ? 0.21 : 0.17, 12, 10), this.pantsMat);
    pelvis.scale.set(1.15, 0.75, 0.9);
    this.hips.add(pelvis);

    // Legs: thick 3D capsule thigh (r=0.08) + knee + shin (r=0.07) + 3D shoe
    const makeLeg = (hipGrp: THREE.Group, kneeGrp: THREE.Group, side: number) => {
      hipGrp.position.set(side * 0.11, -0.02, 0);
      const thigh = new THREE.Mesh(capGeo(0.08, 0.24), this.pantsMat);
      thigh.position.y = -0.19;
      hipGrp.add(thigh);

      kneeGrp.position.set(0, -0.38, 0);
      const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.078, 8, 8), this.pantsMat);
      const shin = new THREE.Mesh(capGeo(0.07, 0.23), this.pantsMat);
      shin.position.y = -0.18;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.24), shoeMat);
      shoe.position.set(0, -0.355, 0.045);
      kneeGrp.add(kneeCap, shin, shoe);
      hipGrp.add(kneeGrp);
      this.hips.add(hipGrp);
    };
    makeLeg(this.hipL, this.kneeL, -1);
    makeLeg(this.hipR, this.kneeR, 1);

    // Torso
    this.torsoGroup.position.set(0, 0.04, 0);
    const torso = new THREE.Mesh(capGeo(stout ? 0.25 : 0.21, 0.32), this.shirtMat);
    torso.scale.set(1.08, 1.0, 0.85);
    torso.position.y = 0.28;
    this.torsoGroup.add(torso);
    this.hips.add(this.torsoGroup);

    // Arms: thick 3D capsule upper-arm (r=0.068) + elbow + forearm (r=0.062) + hand sphere
    const makeArm = (shGrp: THREE.Group, elbGrp: THREE.Group, side: number) => {
      shGrp.position.set(side * (stout ? 0.28 : 0.24), 0.48, 0);
      const shCap = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 8), this.shirtMat);
      const upper = new THREE.Mesh(capGeo(0.068, 0.20), this.shirtMat);
      upper.position.y = -0.16;
      shGrp.add(shCap, upper);

      elbGrp.position.set(0, -0.31, 0);
      const elbCap = new THREE.Mesh(new THREE.SphereGeometry(0.064, 8, 8), skinMat);
      const fore = new THREE.Mesh(capGeo(0.062, 0.19), skinMat);
      fore.position.y = -0.15;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), skinMat);
      hand.position.y = -0.30;
      elbGrp.add(elbCap, fore, hand);
      shGrp.add(elbGrp);
      this.torsoGroup.add(shGrp);
    };
    makeArm(this.shL, this.elbL, -1);
    makeArm(this.shR, this.elbR, 1);

    // 3D Head + Hair + Topi + Crisp Face Decal (NOINK)
    this.headGroup.position.set(0, 0.62, 0);
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 16), skinMat);
    headMesh.scale.set(1.02, 0.96, 0.88);
    headMesh.position.y = 0.25;
    this.headGroup.add(headMesh);

    this.hairMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.29, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat,
    );
    this.hairMesh.scale.set(1.03, 0.94, 0.90);
    this.hairMesh.position.set(0, 0.27, -0.02);
    this.hairMesh.rotation.x = -0.18;
    this.headGroup.add(this.hairMesh);

    this.topiMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.14, 16), topiMat);
    this.topiMesh.position.set(0, 0.50, -0.01);
    this.topiMesh.visible = !!outfit.topi;
    this.headGroup.add(this.topiMesh);

    this.faceCv = document.createElement("canvas");
    this.faceCv.width = 256; this.faceCv.height = 256;
    this.faceTex = new THREE.CanvasTexture(this.faceCv);
    this.faceTex.colorSpace = THREE.SRGBColorSpace;
    this.faceMat = new THREE.MeshBasicMaterial({ map: this.faceTex, transparent: true, alphaTest: 0.1 });
    const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), this.faceMat);
    facePlane.position.set(0, 0.24, 0.252);
    facePlane.layers.set(NOINK);
    this.headGroup.add(facePlane);
    this.torsoGroup.add(this.headGroup);

    // 3D Held Props attached to right hand / chest
    const brickMat = twoTone(new THREE.MeshLambertMaterial({ color: "#b84e38" }));
    for (let i = 0; i < 2; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.14), brickMat);
      b.position.set(-0.22, -0.32 + i * 0.12, 0.10);
      this.propBricks.add(b);
    }
    this.elbR.add(this.propBricks);

    const hHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.34, 8), twoTone(new THREE.MeshLambertMaterial({ color: "#8a522b" })));
    hHandle.rotation.x = Math.PI / 2; hHandle.position.set(0, -0.30, 0.14);
    const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.20), twoTone(new THREE.MeshLambertMaterial({ color: "#555e6b" })));
    hHead.rotation.y = Math.PI / 2; hHead.position.set(0, -0.30, 0.29);
    this.propHammer.add(hHandle, hHead);
    this.elbR.add(this.propHammer);

    const gBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.18, 10), twoTone(new THREE.MeshLambertMaterial({ color: "#f5b82e" })));
    gBody.position.set(0, -0.26, 0.08);
    const gTip = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 8), twoTone(new THREE.MeshLambertMaterial({ color: "#d93d32" })));
    gTip.position.set(0, -0.14, 0.08);
    this.propGlue.add(gBody, gTip);
    this.elbR.add(this.propGlue);

    const ph = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.15, 0.08), twoTone(new THREE.MeshLambertMaterial({ color: "#222632" })));
    ph.position.set(-0.04, -0.30, 0.04);
    this.propPhone.add(ph);
    this.elbR.add(this.propPhone);

    const stp = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.18), twoTone(new THREE.MeshLambertMaterial({ color: "#d95038" })));
    stp.position.set(0, -0.30, 0.10);
    this.propStapler.add(stp);
    this.elbR.add(this.propStapler);

    this.group.traverse((c) => {
      if ((c as THREE.Mesh).isMesh && c !== facePlane) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    parent.add(this.group);
  }

  setOutfit(o: Outfit) {
    this.shirtMat.color.set(o.jacket);
    this.pantsMat.color.set(o.pants);
    this.topiMesh.visible = !!o.topi;
  }

  private drawFace(o: Outfit, expr: Expr, mouthOpen: number, blink: number, sweat: boolean) {
    const qm = Math.round(mouthOpen * 12) / 12;
    const qb = Math.round(blink * 4) / 4;
    const key = `${expr}|${qm}|${qb}|${sweat ? 1 : 0}|${o.glasses ? 1 : 0}|${o.moustache ?? ""}`;
    if (key === this.lastFaceKey) return;
    this.lastFaceKey = key;

    const g = this.faceCv.getContext("2d")!;
    g.clearRect(0, 0, 256, 256);
    const ink = "#201524";

    // Eyes
    const drawEye = (ex: number, ey: number, side: number) => {
      g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 7; g.lineCap = "round";
      if (qb >= 0.75) {
        g.beginPath(); g.moveTo(ex - 16, ey); g.lineTo(ex + 16, ey); g.stroke();
      } else if (expr === "shock") {
        g.fillStyle = "#ffffff";
        g.beginPath(); g.arc(ex, ey, 22, 0, Math.PI * 2); g.fill();
        g.lineWidth = 6; g.stroke();
        g.fillStyle = ink;
        g.beginPath(); g.arc(ex, ey + 2, 7, 0, Math.PI * 2); g.fill();
      } else if (expr === "grin" || expr === "relief" || expr === "eat") {
        g.beginPath(); g.arc(ex, ey + 6, 16, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      } else if (expr === "pained" && side < 0) {
        g.beginPath(); g.moveTo(ex - 12, ey - 8); g.lineTo(ex + 12, ey); g.lineTo(ex - 12, ey + 8); g.stroke();
      } else {
        g.beginPath(); g.ellipse(ex, ey, 9, 13, 0, 0, Math.PI * 2); g.fill();
      }
      // Eyebrow
      const by = ey - 32;
      g.lineWidth = 8;
      const tilt = expr === "angry" ? side * 8 : expr === "nervous" || expr === "tired" ? -side * 7 : expr === "shock" ? -10 : 0;
      g.beginPath(); g.moveTo(ex - 18, by - tilt); g.lineTo(ex + 18, by + tilt); g.stroke();
    };
    drawEye(88, 114, -1);
    drawEye(168, 114, 1);

    // Glasses (Seth)
    if (o.glasses) {
      g.strokeStyle = "#22242c"; g.lineWidth = 5;
      g.beginPath(); g.arc(88, 114, 26, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(168, 114, 26, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(114, 114); g.lineTo(142, 114); g.stroke();
    }

    // Moustache (Seth / Partner)
    if (o.moustache) {
      g.fillStyle = o.moustache;
      g.beginPath(); g.ellipse(106, 152, 22, 8, -0.15, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(150, 152, 22, 8, 0.15, 0, Math.PI * 2); g.fill();
    }

    // Mouth (shock keeps 'O', speaking animates RMS mouthOpen)
    const my = 172;
    g.strokeStyle = ink; g.lineWidth = 6;
    if (expr === "shock") {
      g.fillStyle = "#5a1e28";
      g.beginPath(); g.ellipse(128, my + 4, 18 + mouthOpen * 8, 22 + mouthOpen * 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (mouthOpen > 0.14) {
      if (expr === "nervous" || expr === "pained" || expr === "tired") {
        g.fillStyle = "#5a1e28";
        g.beginPath(); g.ellipse(128, my + 3, 12 + mouthOpen * 8, 10 + mouthOpen * 12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      } else {
        g.fillStyle = "#5a1e28";
        g.beginPath(); g.arc(128, my - 2, 14 + mouthOpen * 12, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = "#ffffff"; g.fillRect(114, my - 2, 28, 5);
      }
    } else if (expr === "angry" || expr === "tired") {
      g.beginPath(); g.arc(128, my + 12, 16, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
    } else if (expr === "smile" || expr === "grin" || expr === "relief" || expr === "openPalm") {
      g.beginPath(); g.arc(128, my - 4, 18, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    } else {
      g.beginPath(); g.moveTo(114, my); g.lineTo(142, my); g.stroke();
    }

    if (sweat || expr === "nervous" || expr === "pained") {
      g.fillStyle = "#8ad4ff"; g.strokeStyle = ink; g.lineWidth = 4;
      g.beginPath(); g.ellipse(205, 76, 8, 13, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    this.faceTex.needsUpdate = true;
  }

  update(o: Outfit, p: CharPose) {
    this.group.visible = true;
    const sc = p.scale ?? 1;
    this.group.position.set(p.x, p.y, p.z);
    this.group.rotation.set(0, p.rotY ?? 0, 0);
    this.group.scale.setScalar(sc);

    const mode = p.mode ?? "stand";
    const ph = (p.phase ?? 0) * Math.PI * 2;
    const gp = (p.gesturePhase ?? 0) * Math.PI * 2;
    const breath = p.breath ?? 0;

    // Reset rotations
    this.hips.position.y = 0.78 + breath * 0.012;
    this.hips.rotation.set(0, 0, 0);
    this.torsoGroup.rotation.set(p.bendFwd ?? 0, 0, 0);
    this.headGroup.rotation.set(-0.5 * (p.bendFwd ?? 0), 0, 0);
    this.hipL.rotation.set(0, 0, 0); this.kneeL.rotation.set(0, 0, 0);
    this.hipR.rotation.set(0, 0, 0); this.kneeR.rotation.set(0, 0, 0);
    this.shL.rotation.set(0, 0, -0.10); this.elbL.rotation.set(-0.15, 0, 0);
    this.shR.rotation.set(0, 0, 0.10); this.elbR.rotation.set(-0.15, 0, 0);

    // Legs animation
    if (mode === "walk") {
      const swing = Math.sin(ph) * 0.55;
      this.hipL.rotation.x = swing;
      this.hipR.rotation.x = -swing;
      this.kneeL.rotation.x = Math.max(0, -swing * 0.75);
      this.kneeR.rotation.x = Math.max(0, swing * 0.75);
      this.hips.position.y = 0.78 + Math.abs(Math.cos(ph)) * 0.035;
    } else if (mode === "kneel") {
      // Kneel/crouch beside flipped sofa on floor (y >= 0!)
      this.hips.position.y = 0.44;
      this.hipL.rotation.x = -1.15; this.kneeL.rotation.x = 1.75;
      this.hipR.rotation.x = -1.05; this.kneeR.rotation.x = 1.65;
      this.torsoGroup.rotation.x = 0.35;
    } else if (mode === "sit") {
      this.hips.position.y = 0.52;
      this.hipL.rotation.x = -1.35; this.kneeL.rotation.x = 1.35;
      this.hipR.rotation.x = -1.35; this.kneeR.rotation.x = 1.35;
    }

    // Arms & Gestures
    const g = p.gesture;
    if (g === "carryBricks") {
      this.shL.rotation.set(-0.85, 0, 0.30); this.elbL.rotation.set(-0.75, 0, 0);
      this.shR.rotation.set(-0.85, 0, -0.30); this.elbR.rotation.set(-0.75, 0, 0);
    } else if (g === "work") {
      const k = Math.sin(gp) * 0.45;
      this.shL.rotation.set(-0.75, 0, 0.15); this.elbL.rotation.set(-0.6, 0, 0);
      this.shR.rotation.set(-1.15 + k, 0, -0.12); this.elbR.rotation.set(-0.85 - k * 0.5, 0, 0);
    } else if (g === "phoneEar") {
      this.shR.rotation.set(-1.45, 0, -0.20); this.elbR.rotation.set(-1.45, 0, 0);
    } else if (g === "openPalm" || g === "shrug") {
      const k = Math.sin(gp) * 0.12;
      this.shL.rotation.set(-0.55, 0, -0.58 - k); this.elbL.rotation.set(-0.65, 0, 0);
      this.shR.rotation.set(-0.55, 0, 0.58 + k); this.elbR.rotation.set(-0.65, 0, 0);
    } else if (g === "heartHand") {
      this.shR.rotation.set(-0.95, 0, -0.45); this.elbR.rotation.set(-1.25, 0, 0.35);
    } else if (g === "tired") {
      this.shR.rotation.set(-1.35, 0, -0.15); this.elbR.rotation.set(-1.3, 0, 0);
      this.headGroup.rotation.x = 0.18;
    } else if (g === "talk") {
      const s1 = Math.sin(gp) * 0.25, s2 = Math.cos(gp) * 0.25;
      this.shL.rotation.set(-0.6 + s1, 0, -0.28); this.elbL.rotation.set(-0.7, 0, 0);
      this.shR.rotation.set(-0.65 + s2, 0, 0.28); this.elbR.rotation.set(-0.75, 0, 0);
    } else if (mode === "walk") {
      const swing = Math.sin(ph) * 0.45;
      this.shL.rotation.x = -swing;
      this.shR.rotation.x = swing;
    }

    if (p.pointDir) {
      this.shR.rotation.set(-1.35, 0, p.pointDir * -0.35);
      this.elbR.rotation.set(-0.15, 0, 0);
    }
    if (p.wave !== undefined) {
      this.shR.rotation.set(-2.25, 0, 0.55 + p.wave * 0.35);
      this.elbR.rotation.set(-0.35, 0, 0);
    }

    // Props visibility
    this.propBricks.visible = p.prop === "bricks";
    this.propHammer.visible = Array.isArray(p.prop) && p.prop[0] === "hammer";
    this.propStapler.visible = Array.isArray(p.prop) && p.prop[0] === "stapler";
    this.propGlue.visible = p.prop === "glue";
    this.propPhone.visible = p.prop === "phone";

    this.drawFace(o, p.expr ?? "neutral", p.mouthOpen ?? 0, p.blink ?? 0, !!p.sweat);
  }
}
