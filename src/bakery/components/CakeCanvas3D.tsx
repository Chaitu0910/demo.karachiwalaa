import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { CakeCustomization } from '../types';
import { buildCakeRig, BuiltCakeRig } from '../three/cakeBuilder';
import { createContactShadowTexture } from '../three/textures';

export type CameraPreset = 'hero' | 'front' | 'side' | 'top';

export interface CakeCanvas3DHandle {
  captureSnapshot: () => string | null;
  resetView: () => void;
}

interface CakeCanvas3DProps {
  config: CakeCustomization;
  explode?: number; // 0..1
  autoRotate?: boolean;
  cameraPreset?: CameraPreset;
  presetNonce?: number;
  className?: string;
}

const PRESET_POSITIONS: Record<CameraPreset, THREE.Vector3> = {
  hero: new THREE.Vector3(3.1, 3.0, 4.9),
  front: new THREE.Vector3(0.0, 2.35, 5.4),
  side: new THREE.Vector3(5.3, 2.35, 0.4),
  top: new THREE.Vector3(0.0, 6.2, 2.0),
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3(0, 1.55, 0);

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const CakeCanvas3D = forwardRef<CakeCanvas3DHandle, CakeCanvas3DProps>(
  function CakeCanvas3D(
    {
      config,
      explode = 0,
      autoRotate = true,
      cameraPreset = 'hero',
      presetNonce = 0,
      className = '',
    },
    ref
  ) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [contextLost, setContextLost] = useState(false);

    // Refs to communicate latest props to the stable WebGL lifecycle without teardown
    const explodeTargetRef = useRef(explode);
    const currentExplodeRef = useRef(explode);
    const autoRotateRef = useRef(autoRotate);
    const configRef = useRef(config);
    const transitionActiveRef = useRef(false);
    const desiredCamPosRef = useRef(PRESET_POSITIONS[cameraPreset].clone());

    const sceneStateRef = useRef<{
      renderer: THREE.WebGLRenderer;
      scene: THREE.Scene;
      camera: THREE.PerspectiveCamera;
      controls: OrbitControls;
      cakeGroup: THREE.Group;
      rig: BuiltCakeRig | null;
      isSoftwareGl: boolean;
      maxAnisotropy: number;
      requestRender: () => void;
    } | null>(null);

    useEffect(() => {
      explodeTargetRef.current = explode;
      sceneStateRef.current?.requestRender();
    }, [explode]);

    useEffect(() => {
      autoRotateRef.current = autoRotate;
      sceneStateRef.current?.requestRender();
    }, [autoRotate]);

    useEffect(() => {
      desiredCamPosRef.current.copy(PRESET_POSITIONS[cameraPreset]);
      if (presetNonce > 0) {
        transitionActiveRef.current = true;
        sceneStateRef.current?.requestRender();
      }
    }, [cameraPreset, presetNonce]);

    // Rebuild procedural cake rig whenever flavor, size, diet, message, or candles change
    useEffect(() => {
      configRef.current = config;
      const st = sceneStateRef.current;
      if (!st) return;

      if (st.rig) {
        st.cakeGroup.remove(st.rig.root);
        st.rig.dispose();
        st.rig = null;
      }

      const nextRig = buildCakeRig(config, st.maxAnisotropy, st.isSoftwareGl);
      // Apply current explode factor immediately on rebuild so layers don't pop back down
      const eVal = currentExplodeRef.current;
      nextRig.explodableLayers.forEach((layer) => {
        layer.object.position.y = layer.baseY + layer.offsetY * eVal;
      });
      st.cakeGroup.add(nextRig.root);
      st.rig = nextRig;
      st.requestRender();
    }, [config.flavorId, config.sizeId, config.diet, config.message, config.candles]);

    useImperativeHandle(ref, () => ({
      captureSnapshot: () => {
        const st = sceneStateRef.current;
        if (!st) return null;
        try {
          st.renderer.render(st.scene, st.camera);
          return st.renderer.domElement.toDataURL('image/jpeg', 0.86);
        } catch {
          return null;
        }
      },
      resetView: () => {
        desiredCamPosRef.current.copy(PRESET_POSITIONS.hero);
        transitionActiveRef.current = true;
        sceneStateRef.current?.requestRender();
      },
    }));

    // Mount WebGL scene once
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareGl();
      const width = Math.max(240, container.clientWidth);
      const height = Math.max(240, container.clientHeight);

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          alpha: false,
        });
      } catch {
        setContextLost(true);
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.setAttribute('aria-label', 'Interactive 3D cake viewer');
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const handleContextRestored = () => {
        setContextLost(false);
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x16161a);
      scene.fog = new THREE.FogExp2(0x16161a, 0.055);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      pmremGenerator.dispose();

      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
      camera.position.copy(PRESET_POSITIONS[cameraPreset]);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;
      controls.minDistance = 2.8;
      controls.maxDistance = 9.5;
      controls.minPolarAngle = 0.18;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.target.copy(_targetLook);
      controls.update();

      // Studio lighting rig: warm key + cool hemi + subtle brass rim + softbox (GPU only)
      const hemi = new THREE.HemisphereLight(0xd9e1f0, 0x3b2c1a, 0.85);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.2);
      keyLight.position.set(4.5, 7.2, 4.8);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 1024;
        keyLight.shadow.mapSize.height = 1024;
        const d = 3.5;
        keyLight.shadow.camera.left = -d;
        keyLight.shadow.camera.right = d;
        keyLight.shadow.camera.top = d;
        keyLight.shadow.camera.bottom = -d;
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 16;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xd4a854, 1.05);
      rimLight.position.set(-4.2, 3.8, -4.6);
      scene.add(rimLight);

      if (!isSoftwareGl) {
        RectAreaLightUniformsLib.init();
        const softbox = new THREE.RectAreaLight(0xfff5e4, 2.4, 4.5, 2.8);
        softbox.position.set(-3.2, 4.5, 2.8);
        softbox.lookAt(0, 1.4, 0);
        scene.add(softbox);
      }

      // Studio floor disk + soft radial contact shadow
      const floorGeom = new THREE.CircleGeometry(14, 64);
      const floorMat = new THREE.MeshStandardMaterial({
        color: 0x18181d,
        roughness: 0.82,
        metalness: 0.08,
      });
      const floor = new THREE.Mesh(floorGeom, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.01;
      floor.receiveShadow = true;
      scene.add(floor);

      const shadowTex = createContactShadowTexture();
      const shadowGeom = new THREE.PlaneGeometry(4.4, 4.4);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      });
      const shadowPlane = new THREE.Mesh(shadowGeom, shadowMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = 0.005;
      scene.add(shadowPlane);

      // Cake holder group
      const cakeGroup = new THREE.Group();
      scene.add(cakeGroup);

      const maxAnisotropy = isSoftwareGl ? 1 : renderer.capabilities.getMaxAnisotropy();
      const initialRig = buildCakeRig(configRef.current, maxAnisotropy, isSoftwareGl);
      cakeGroup.add(initialRig.root);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // Coalesced render + software-WebGL fence pacing
      let disposed = false;
      let frameId = 0;
      let renderBusy = false;
      let renderDirty = false;
      let lastTime = performance.now();
      let elapsedSec = 0;

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const needsContinuousAnimation = () => {
        const hasFlames = (sceneStateRef.current?.rig?.flameMeshes.length ?? 0) > 0;
        const exploding =
          Math.abs(explodeTargetRef.current - currentExplodeRef.current) > 0.002;
        return (
          autoRotateRef.current ||
          transitionActiveRef.current ||
          exploding ||
          hasFlames
        );
      };

      const requestRender = () => {
        if (disposed) return;
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = window.requestAnimationFrame(() => {
          if (disposed) return;
          renderDirty = false;
          const now = performance.now();
          const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
          lastTime = now;
          elapsedSec += dt;

          // Smooth exploded-layer damping
          const prevExp = currentExplodeRef.current;
          const nextExp = THREE.MathUtils.damp(
            prevExp,
            explodeTargetRef.current,
            7.5,
            dt
          );
          currentExplodeRef.current = nextExp;
          const activeRig = sceneStateRef.current?.rig;
          if (activeRig && Math.abs(nextExp - prevExp) > 0.0004) {
            activeRig.explodableLayers.forEach((layer) => {
              layer.object.position.y = layer.baseY + layer.offsetY * nextExp;
            });
          }

          // Smooth turntable spin (paused on drag or software WebGL idle)
          if (autoRotateRef.current && !transitionActiveRef.current) {
            cakeGroup.rotation.y += dt * (isSoftwareGl ? 0.14 : 0.24);
          }

          // Candle flame organic flicker
          if (activeRig && activeRig.flameMeshes.length > 0) {
            activeRig.flameMeshes.forEach((flame) => {
              const p = Number(flame.userData.phase || 0);
              const flick = 1 + Math.sin(elapsedSec * 14 + p) * 0.12 + Math.cos(elapsedSec * 23 + p) * 0.07;
              flame.scale.set(0.68, 1.85 * flick, 0.68);
            });
            if (activeRig.candleLight) {
              activeRig.candleLight.intensity = 1.65 + Math.sin(elapsedSec * 11) * 0.28;
            }
          }

          // Smooth camera preset transition
          if (transitionActiveRef.current) {
            _targetPos.copy(desiredCamPosRef.current);
            camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 6.5, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 6.5, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 6.5, dt);
            controls.target.y = THREE.MathUtils.damp(
              controls.target.y,
              _targetLook.y + currentExplodeRef.current * 0.45,
              6.5,
              dt
            );
            if (camera.position.distanceTo(_targetPos) < 0.025) {
              transitionActiveRef.current = false;
            }
          }

          controls.update();
          renderer.render(scene, camera);

          const done = () => {
            renderBusy = false;
            if (renderDirty || needsContinuousAnimation()) {
              requestRender();
            }
          };
          if (isSoftwareGl) afterDraw(done);
          else done();
        });
      };

      const onControlStart = () => {
        transitionActiveRef.current = false;
      };
      const onControlChange = () => {
        requestRender();
      };
      controls.addEventListener('start', onControlStart);
      controls.addEventListener('change', onControlChange);

      const resizeObserver = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (!rect || rect.width < 10 || rect.height < 10) return;
        camera.aspect = rect.width / rect.height;
        camera.updateProjectionMatrix();
        renderer.setSize(rect.width, rect.height);
        requestRender();
      });
      resizeObserver.observe(container);

      sceneStateRef.current = {
        renderer,
        scene,
        camera,
        controls,
        cakeGroup,
        rig: initialRig,
        isSoftwareGl,
        maxAnisotropy,
        requestRender,
      };

      requestRender();

      return () => {
        disposed = true;
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        resizeObserver.disconnect();
        controls.removeEventListener('start', onControlStart);
        controls.removeEventListener('change', onControlChange);
        controls.dispose();
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
        if (sceneStateRef.current?.rig) {
          sceneStateRef.current.rig.dispose();
        }
        floorGeom.dispose();
        floorMat.dispose();
        shadowGeom.dispose();
        shadowMat.dispose();
        shadowTex.dispose();
        envRT.dispose();
        renderer.dispose();
        sceneStateRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#16161A] ${className}`}>
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        {contextLost && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#18181D] text-center p-6">
            <p className="font-serif text-xl text-[#F5EFE4]">
              3D preview is temporarily unavailable
            </p>
            <p className="mt-2 text-sm text-[#9E9689] max-w-xs">
              Your browser paused WebGL rendering. Reload the page to restore the live 3D cake studio.
            </p>
          </div>
        )}
      </div>
    );
  }
);
