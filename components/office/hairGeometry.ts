import * as THREE from "three";

type RibbonSpec = {
  points: [number, number, number][];
  width: number;
  thickness?: number;
  taperStart?: number;
  taperEnd?: number;
  segments?: number;
};

/**
 * Builds a single smooth 3D curved ribbon (lámina) along a Catmull-Rom curve,
 * oriented tangent to the head surface so each strand hugs the skull cleanly.
 */
function appendRibbon(
  positions: number[],
  normals: number[],
  indices: number[],
  spec: RibbonSpec,
) {
  const {
    points,
    width,
    thickness = 0.028,
    taperStart = 0.45,
    taperEnd = 0.25,
    segments = 14,
  } = spec;

  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );
  const headCenter = new THREE.Vector3(0, 0.02, 0);

  // 4-point diamond/beveled cross-section per ring: left, outer-mid, right, inner-mid
  const ringSize = 4;
  const baseVertex = positions.length / 3;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();

    // Outward normal pointing away from head center (projected perpendicular to tangent)
    const radial = p.clone().sub(headCenter);
    if (radial.lengthSq() < 1e-5) radial.set(0, 1, 0);
    const outward = radial
      .sub(tangent.clone().multiplyScalar(radial.dot(tangent)))
      .normalize();
    const side = new THREE.Vector3().crossVectors(tangent, outward).normalize();

    // Smooth width taper at start & tip
    let scale = 1;
    if (t < 0.2) {
      scale = THREE.MathUtils.lerp(taperStart, 1, t / 0.2);
    } else if (t > 0.72) {
      scale = THREE.MathUtils.lerp(1, taperEnd, (t - 0.72) / 0.28);
    }

    const hw = (width * 0.5) * scale;
    const ht = (thickness * 0.5) * Math.max(0.35, scale);

    // 4 vertices forming a sleek beveled ribbon (lámina)
    const vLeft = p.clone().addScaledVector(side, -hw);
    const vOuter = p.clone().addScaledVector(outward, ht);
    const vRight = p.clone().addScaledVector(side, hw);
    const vInner = p.clone().addScaledVector(outward, -ht * 0.6);

    const nLeft = side.clone().negate().addScaledVector(outward, 0.35).normalize();
    const nOuter = outward.clone();
    const nRight = side.clone().addScaledVector(outward, 0.35).normalize();
    const nInner = outward.clone().negate();

    for (const [v, n] of [
      [vLeft, nLeft],
      [vOuter, nOuter],
      [vRight, nRight],
      [vInner, nInner],
    ] as const) {
      positions.push(v.x, v.y, v.z);
      normals.push(n.x, n.y, n.z);
    }
  }

  for (let i = 0; i < segments; i++) {
    const a = baseVertex + i * ringSize;
    const b = baseVertex + (i + 1) * ringSize;
    for (let j = 0; j < ringSize; j++) {
      const jNext = (j + 1) % ringSize;
      indices.push(a + j, b + j, b + jNext);
      indices.push(a + j, b + jNext, a + jNext);
    }
  }
}

function buildRibbons(specs: RibbonSpec[]): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  for (const spec of specs) {
    appendRibbon(positions, normals, indices, spec);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Helper to place a point on the hair shell ellipsoid around the head */
function onShell(
  theta: number,
  phi: number,
  expand = 1,
): [number, number, number] {
  const rx = 0.415 * expand;
  const ry = 0.455 * expand;
  const rz = 0.395 * expand;
  return [
    rx * Math.sin(theta) * Math.sin(phi),
    ry * Math.cos(theta) + 0.02,
    rz * Math.sin(theta) * Math.cos(phi),
  ];
}

function createCurtainRibbons(
  dropY: number,
  flare: number,
  includeBangs: boolean,
): THREE.BufferGeometry {
  const specs: RibbonSpec[] = [];

  // 1. Optional front bangs (láminas curving from crown down to just above eyebrows)
  if (includeBangs) {
    const bangAngles = [-0.58, -0.38, -0.19, 0, 0.19, 0.38, 0.58];
    for (const phi of bangAngles) {
      const isOuter = Math.abs(phi) > 0.48;
      specs.push({
        points: [
          onShell(0.14, phi * 0.55, 1.02),
          onShell(0.55, phi * 0.85, 1.03),
          onShell(0.95, phi, 1.04),
          onShell(isOuter ? 1.38 : 1.24, phi, 1.03),
        ],
        width: isOuter ? 0.115 : 0.105,
        thickness: 0.032,
        taperStart: 0.4,
        taperEnd: isOuter ? 0.3 : 0.72,
        segments: 12,
      });
    }
  }

  // 2. Side & back flowing ribbons hugging the skull tightly with overlapping lush coverage
  const startAngle = includeBangs ? 0.72 : 0.85;
  const count = 20;
  for (let i = 0; i < count; i++) {
    // Distribute phi from +startAngle around the back (PI) to 2*PI - startAngle
    const u = i / (count - 1);
    const phi = startAngle + u * (Math.PI * 2 - startAngle * 2);
    const sinP = Math.sin(phi);
    const cosP = Math.cos(phi);
    const isFrontSide = Math.abs(phi - Math.PI) > 1.85;

    const p0 = onShell(0.12, phi, 1.02);
    const p1 = onShell(0.75, phi, 1.03);
    const p2 = onShell(1.42, phi, 1.04);
    const midY = (p2[1] + dropY) * 0.5;
    const p3: [number, number, number] = [
      sinP * (0.425 + flare * 0.35),
      midY,
      cosP * (0.405 + flare * 0.35),
    ];
    const p4: [number, number, number] = [
      sinP * (0.43 + flare * 0.7),
      isFrontSide ? dropY + 0.04 : dropY,
      cosP * (0.41 + flare * 0.7),
    ];

    specs.push({
      points: [p0, p1, p2, p3, p4],
      width: isFrontSide ? 0.175 : 0.215,
      thickness: 0.036,
      taperStart: 0.45,
      taperEnd: 0.65,
      segments: 16,
    });
  }

  return buildRibbons(specs);
}

const cache = new Map<string, THREE.BufferGeometry>();

export function getRibbonHairGeometry(
  style: "side" | "bob" | "long",
): THREE.BufferGeometry {
  const existing = cache.get(style);
  if (existing) return existing;

  let geo: THREE.BufferGeometry;
  if (style === "side") {
    // Flequillo: curved front bangs + shoulder-length straight lob ribbons
    geo = createCurtainRibbons(-0.42, 0.06, true);
  } else if (style === "bob") {
    // Media melena: open forehead + sleek cheek/chin-length ribbons
    geo = createCurtainRibbons(-0.28, 0.03, false);
  } else {
    // Largo: open forehead + long flowing ribbons past shoulders
    geo = createCurtainRibbons(-0.68, 0.09, false);
  }

  cache.set(style, geo);
  return geo;
}
