import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import type * as THREE from 'three';

/**
 * ThreeHeroComponent — interactive Three.js mathematical WebGL canvas
 * displaying a rotating geodesic polyhedron and golden-angle Fibonacci lattice.
 * Pauses automatically when scrolled out of view and falls back gracefully
 * when WebGL is unavailable (e.g., headless test environments).
 */
@Component({
  selector: 'app-three-hero',
  standalone: false,
  template: `<div #canvasHost class="three-hero-host" aria-hidden="true"></div>`,
  styles: [
    `
      .three-hero-host {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        overflow: hidden;
        opacity: 0.85;
      }
    `,
  ],
})
export class ThreeHeroComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvasHost', { static: true }) canvasHost!: ElementRef<HTMLDivElement>;

  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private polyhedron?: THREE.LineSegments;
  private particles?: THREE.Points;
  private observer?: IntersectionObserver;
  private rafId: number | null = null;
  private isVisible = true;
  private pointerX = 0;
  private pointerY = 0;

  private destroyed = false;

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    void this.initScene();
    this.setupVisibilityObserver();
  }

  private async initScene(): Promise<void> {
    const THREE = await import('three');
    if (this.destroyed) return;
    const host = this.canvasHost.nativeElement;
    const width = host.clientWidth || 800;
    const height = host.clientHeight || 360;

    try {
      this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    host.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.z = 5.5;

    // Geodesic icosahedron wireframe
    const icoGeo = new THREE.IcosahedronGeometry(1.85, 1);
    const wireGeo = new THREE.WireframeGeometry(icoGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.35,
    });
    this.polyhedron = new THREE.LineSegments(wireGeo, wireMat);
    this.polyhedron.position.set(1.6, 0.1, 0);
    this.scene.add(this.polyhedron);
    icoGeo.dispose();

    // Fibonacci golden-angle particle lattice
    const count = 220;
    const positions = new Float32Array(count * 3);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const scale = 2.4;
      positions[i * 3] = Math.cos(theta) * radius * scale;
      positions[i * 3 + 1] = y * scale;
      positions[i * 3 + 2] = Math.sin(theta) * radius * scale;
    }
    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const ptMat = new THREE.PointsMaterial({
      color: 0x6366f1,
      size: 0.055,
      transparent: true,
      opacity: 0.55,
    });
    this.particles = new THREE.Points(ptGeo, ptMat);
    this.particles.position.set(1.6, 0.1, 0);
    this.scene.add(this.particles);

    this.animate();
  }

  private setupVisibilityObserver(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    this.observer = new IntersectionObserver((entries) => {
      this.isVisible = entries[0]?.isIntersecting ?? true;
      if (this.isVisible && this.rafId === null && this.renderer) {
        this.animate();
      }
    });
    this.observer.observe(this.canvasHost.nativeElement);
  }

  private animate = (): void => {
    if (!this.isVisible || !this.renderer || !this.scene || !this.camera) {
      this.rafId = null;
      return;
    }

    if (this.polyhedron) {
      this.polyhedron.rotation.y += 0.0025 + this.pointerX * 0.002;
      this.polyhedron.rotation.x += 0.0012 + this.pointerY * 0.002;
    }
    if (this.particles) {
      this.particles.rotation.y -= 0.0015;
    }

    this.renderer.render(this.scene, this.camera);
    this.rafId = requestAnimationFrame(this.animate);
  };

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    this.pointerX = (event.clientX / window.innerWidth - 0.5) * 0.5;
    this.pointerY = (event.clientY / window.innerHeight - 0.5) * 0.5;
  }

  @HostListener('window:resize')
  onResize(): void {
    if (!this.renderer || !this.camera) return;
    const host = this.canvasHost.nativeElement;
    const width = host.clientWidth || 800;
    const height = host.clientHeight || 360;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.observer?.disconnect();
    this.polyhedron?.geometry.dispose();
    (this.polyhedron?.material as THREE.Material | undefined)?.dispose();
    this.particles?.geometry.dispose();
    (this.particles?.material as THREE.Material | undefined)?.dispose();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}
