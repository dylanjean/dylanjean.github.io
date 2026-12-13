// ─── 3D world builder: floating islands along a spline path ───
// Each chapter gets an island; camera flies between them as you scroll.

class WorldBuilder {
  constructor(scene) {
    this.scene = scene;
    this.islands = [];
    this.cameraPath = null;
    this._build();
  }

  _build() {
    // Place islands along a gentle S-curve so the flight feels like a journey
    const positions = [
      { x: 0, y: 0, z: 0 },      // intro hub (center)
      { x: -60, y: 8, z: -40 }, // early design
      { x: -30, y: 14, z: -90 }, // leseday analytics
      { x: 30, y: 20, z: -130 }, // comcast1 pipeline
      { x: 70, y: 26, z: -180 }, // comcast2 network
      { x: 40, y: 32, z: -240 }, // comcast3 ai
      { x: -20, y: 24, z: -280 }, // skills
      { x: -60, y: 18, z: -320 }, // education
      { x: 0, y: 12, z: -370 },  // contact
    ];

    CHAPTERS.forEach((ch, i) => {
      const pos = positions[i];
      const island = this._createIsland(ch, pos);
      this.islands.push(island);
    });

    // Build camera path through island centers (Catmull-Rom spline)
    // Offset camera slightly behind and above each island so it's framed nicely
    const pathPoints = positions.map(p => new THREE.Vector3(p.x, p.y + 15, p.z + 25));
    this.cameraPath = new THREE.CatmullRomCurve3(pathPoints, false, "catmullrom", 0.5);

    // Add ambient fog for depth
    this.scene.fog = new THREE.Fog(0x05070d, 80, 400);
  }

  _createIsland(chapter, pos) {
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);

    // Base platform — hexagonal disc
    const baseGeom = new THREE.CylinderGeometry(18, 22, 3, 6);
    const baseMat = new THREE.MeshStandardMaterial({
      color: chapter.island.color,
      roughness: 0.7,
      metalness: 0.3,
      emissive: chapter.island.color,
      emissiveIntensity: 0.15,
    });
    const base = new THREE.Mesh(baseGeom, baseMat);
    base.rotation.y = Math.PI / 6; // align flat side
    group.add(base);

    // Floating rocks orbiting below
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const radius = 28 + Math.random() * 8;
      const rockGeom = new THREE.DodecahedronGeometry(2 + Math.random() * 2, 0);
      const rockMat = new THREE.MeshStandardMaterial({
        color: chapter.island.color,
        roughness: 0.9,
        metalness: 0.1,
      });
      const rock = new THREE.Mesh(rockGeom, rockMat);
      rock.position.set(
        Math.cos(angle) * radius,
        -8 - Math.random() * 6,
        Math.sin(angle) * radius
      );
      rock.rotation.set(Math.random(), Math.random(), Math.random());
      group.add(rock);
    }

    // Chapter-specific structures
    this._addStructures(group, chapter);

    this.scene.add(group);
    return group;
  }

  _addStructures(group, chapter) {
    const type = chapter.island.type;
    const color = chapter.island.color;

    if (type === "hub") {
      // Central monolith with glowing core
      const monolith = new THREE.Mesh(
        new THREE.BoxGeometry(4, 20, 4),
        new THREE.MeshStandardMaterial({
          color: 0x1a1a2e,
          roughness: 0.3,
          metalness: 0.8,
        })
      );
      monolith.position.y = 10;
      group.add(monolith);

      const core = new THREE.Mesh(
        new THREE.SphereGeometry(2, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x4cc9f0 })
      );
      core.position.y = 10;
      group.add(core);
    }

    if (type === "design") {
      // Abstract geometric shapes — wireframe cubes
      for (let i = 0; i < 8; i++) {
        const size = 2 + Math.random() * 3;
        const geom = new THREE.BoxGeometry(size, size, size);
        const edges = new THREE.EdgesGeometry(geom);
        const line = new THREE.LineSegments(
          edges,
          new THREE.LineBasicMaterial({ color })
        );
        line.position.set(
          (Math.random() - 0.5) * 20,
          5 + Math.random() * 10,
          (Math.random() - 0.5) * 20
        );
        line.rotation.set(Math.random(), Math.random(), Math.random());
        group.add(line);
      }
    }

    if (type === "analytics") {
      // Bar chart columns
      for (let i = 0; i < 6; i++) {
        const height = 5 + Math.random() * 15;
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(2, height, 2),
          new THREE.MeshStandardMaterial({ color, roughness: 0.4 })
        );
        bar.position.set((i - 2.5) * 5, height / 2, 0);
        group.add(bar);
      }
    }

    if (type === "pipeline") {
      // Flowing pipes — torus knots
      for (let i = 0; i < 3; i++) {
        const knot = new THREE.Mesh(
          new THREE.TorusKnotGeometry(4, 0.8, 64, 8),
          new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.6 })
        );
        knot.position.set((i - 1) * 12, 8 + i * 2, 0);
        knot.rotation.x = Math.PI / 4;
        group.add(knot);
      }
    }

    if (type === "network") {
      // Neural network nodes — spheres connected by lines
      const nodes = [];
      for (let i = 0; i < 12; i++) {
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(1.5, 12, 12),
          new THREE.MeshStandardMaterial({ color, roughness: 0.3 })
        );
        sphere.position.set(
          (Math.random() - 0.5) * 25,
          5 + Math.random() * 15,
          (Math.random() - 0.5) * 25
        );
        group.add(sphere);
        nodes.push(sphere.position);
      }
      // Connect nearby nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          if (nodes[i].distanceTo(nodes[j]) < 18) {
            const lineGeom = new THREE.BufferGeometry().setFromPoints([nodes[i], nodes[j]]);
            const line = new THREE.Line(
              lineGeom,
              new THREE.LineBasicMaterial({ color, opacity: 0.4, transparent: true })
            );
            group.add(line);
          }
        }
      }
    }

    if (type === "ai") {
      // Rotating rings — atom-like
      for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(8 + i * 2, 0.3, 16, 64),
          new THREE.MeshStandardMaterial({ color, roughness: 0.2, metalness: 0.9 })
        );
        ring.position.y = 10;
        ring.rotation.x = (i / 3) * Math.PI;
        group.add(ring);
      }
    }

    if (type === "skills") {
      // Stacked cubes — skill layers
      for (let i = 0; i < 7; i++) {
        const cube = new THREE.Mesh(
          new THREE.BoxGeometry(6, 2, 6),
          new THREE.MeshStandardMaterial({ color, roughness: 0.6 })
        );
        cube.position.y = i * 3;
        cube.rotation.y = (i / 7) * Math.PI / 4;
        group.add(cube);
      }
    }

    if (type === "education") {
      // Pedestal with floating book
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(3, 4, 6, 8),
        new THREE.MeshStandardMaterial({ color, roughness: 0.5 })
      );
      pedestal.position.y = 3;
      group.add(pedestal);

      const book = new THREE.Mesh(
        new THREE.BoxGeometry(4, 0.5, 3),
        new THREE.MeshStandardMaterial({ color: 0xffd60a, roughness: 0.3 })
      );
      book.position.y = 10;
      book.rotation.z = Math.PI / 12;
      group.add(book);
    }

    if (type === "contact") {
      // Beacon — tall glowing pillar
      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(1, 1.5, 25, 8),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.8,
          roughness: 0.1,
        })
      );
      beacon.position.y = 12.5;
      group.add(beacon);
    }
  }
}