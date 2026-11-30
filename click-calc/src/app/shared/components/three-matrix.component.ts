import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import type * as THREE from 'three';

/**
 * ThreeMatrixComponent — lazy-loaded Three.js 3D linear transformation visualizer.
 * Transforms a unit cube by the user's 2x2 or 3x3 result matrix so users see
 * how linear algebra warps 3D space.
 */
@Component({
  selector: 'app-three-matrix',
  standalone: false,
  template: `
    <div class="relative flex flex-col items-center">
      <div #host class="h-60 w-full rounded-xl bg-slate-950/90"></div>
      <span class="mt-2 text-xs text-slate-500">3D Linear Transformation Space (Lazy Three.js)</span>
    </div>
  `,
})
export class ThreeMatrixComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() matrix: number[][] = [
    [1, 0],
    [0, 1],
  ];
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLDivElement>;

  private threeLib?: typeof import('three');
  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private mesh?: THREE.Mesh;
  private edges?: THREE.LineSegments;
  private rafId: number | null = null;
  private viewReady = false;
  private destroyed = false;

  ngAfterViewInit(): void {
    this.viewReady = true;
    void this.initScene();
  }

  ngOnChanges(_changes: SimpleChanges): void {
    if (this.viewReady && this.threeLib) {
      this.applyMatrixTransform();
    }
  }

  private async initScene(): Promise<void> {
    const THREE = await import('three');
    if (this.destroyed) return;
    this.threeLib = THREE;

    const el = this.host.nativeElement;
    const width = el.clientWidth || 400;
    const height = el.clientHeight || 240;

    try {
      this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    el.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(2.8, 2.2, 3.6);
    this.camera.lookAt(0, 0, 0);

    const axes = new THREE.AxesHelper(2.2);
    this.scene.add(axes);

    const geo = new THREE.BoxGeometry(1.2, 1.2, 1.2);
    const mat = new THREE.MeshNormalMaterial({ transparent: true, opacity: 0.45 });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.matrixAutoUpdate = false;

    const edgeGeo = new THREE.EdgesGeometry(geo);
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });
    this.edges = new THREE.LineSegments(edgeGeo, edgeMat);
    this.edges.matrixAutoUpdate = false;

    this.scene.add(this.mesh, this.edges);
    this.applyMatrixTransform();
    this.animate();
  }

  private applyMatrixTransform(): void {
    const THREE = this.threeLib;
    if (!THREE || !this.mesh || !this.edges) return;

    const m = this.matrix;
    const clamp = (v: number) => (Number.isFinite(v) ? Math.max(-2.5, Math.min(2.5, v)) : 0);
    const a11 = clamp(m?.[0]?.[0] ?? 1);
    const a12 = clamp(m?.[0]?.[1] ?? 0);
    const a13 = clamp(m?.[0]?.[2] ?? 0);
    const a21 = clamp(m?.[1]?.[0] ?? 0);
    const a22 = clamp(m?.[1]?.[1] ?? 1);
    const a23 = clamp(m?.[1]?.[2] ?? 0);
    const a31 = clamp(m?.[2]?.[0] ?? 0);
    const a32 = clamp(m?.[2]?.[1] ?? 0);
    const a33 = clamp(m?.[2]?.[2] ?? 1);

    const mat4 = new THREE.Matrix4().set(
      a11 || 0.2,
      a12,
      a13,
      0,
      a21,
      a22 || 0.2,
      a23,
      0,
      a31,
      a32,
      a33 || 1,
      0,
      0,
      0,
      0,
      1
    );
    this.mesh.matrix.copy(mat4);
    this.edges.matrix.copy(mat4);
  }

  private animate = (): void => {
    if (!this.renderer || !this.scene || !this.camera) return;
    this.scene.rotation.y += 0.005;
    this.renderer.render(this.scene, this.camera);
    this.rafId = requestAnimationFrame(this.animate);
  };

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.mesh?.geometry.dispose();
    (this.mesh?.material as THREE.Material | undefined)?.dispose();
    this.edges?.geometry.dispose();
    (this.edges?.material as THREE.Material | undefined)?.dispose();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}
