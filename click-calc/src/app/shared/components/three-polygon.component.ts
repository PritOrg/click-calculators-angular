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
 * ThreePolygonComponent — interactive 3D Three.js prism visualization
 * for regular polygons, rotating smoothly with wireframe edge highlights.
 */
@Component({
  selector: 'app-three-polygon',
  standalone: false,
  template: `
    <div class="relative flex flex-col items-center">
      <div #host class="h-64 w-full rounded-xl bg-slate-950/90"></div>
      <span class="mt-2 text-xs text-slate-500">Interactive 3D Regular {{ sides }}-gon Prism</span>
    </div>
  `,
})
export class ThreePolygonComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() sides = 6;
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLDivElement>;

  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private mesh?: THREE.Mesh;
  private edges?: THREE.LineSegments;
  private rafId: number | null = null;
  private viewReady = false;

  private threeLib?: typeof import('three');
  private destroyed = false;

  ngAfterViewInit(): void {
    this.viewReady = true;
    void this.initScene();
  }

  ngOnChanges(_changes: SimpleChanges): void {
    if (this.viewReady && this.threeLib) {
      this.rebuildGeometry();
    }
  }

  private async initScene(): Promise<void> {
    const THREE = await import('three');
    if (this.destroyed) return;
    this.threeLib = THREE;
    const el = this.host.nativeElement;
    const width = el.clientWidth || 400;
    const height = el.clientHeight || 256;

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
    this.camera.position.set(0, 1.8, 4.2);
    this.camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    const directional = new THREE.DirectionalLight(0x38bdf8, 1.2);
    directional.position.set(3, 5, 4);
    this.scene.add(ambient, directional);

    this.rebuildGeometry();
    this.animate();
  }

  private rebuildGeometry(): void {
    const THREE = this.threeLib;
    if (!this.scene || !THREE) return;

    if (this.mesh) {
      this.scene.remove(this.mesh);
      this.mesh.geometry.dispose();
      (this.mesh.material as THREE.Material).dispose();
    }
    if (this.edges) {
      this.scene.remove(this.edges);
      this.edges.geometry.dispose();
      (this.edges.material as THREE.Material).dispose();
    }

    const safeSides = Math.max(3, Math.min(64, Math.round(this.sides || 3)));
    const geo = new THREE.CylinderGeometry(1.4, 1.4, 0.55, safeSides);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.35,
      roughness: 0.3,
      metalness: 0.2,
    });
    this.mesh = new THREE.Mesh(geo, mat);

    const edgeGeo = new THREE.EdgesGeometry(geo);
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });
    this.edges = new THREE.LineSegments(edgeGeo, edgeMat);

    this.scene.add(this.mesh, this.edges);
  }

  private animate = (): void => {
    if (!this.renderer || !this.scene || !this.camera) return;
    if (this.mesh && this.edges) {
      this.mesh.rotation.y += 0.008;
      this.edges.rotation.y += 0.008;
    }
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
