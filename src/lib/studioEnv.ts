import * as THREE from 'three';

/**
 * Generates a high-contrast studio light-tent PMREM environment texture so
 * brushed metal clasps, copper foil accents, and laminated clearcoat surfaces
 * catch authentic softbox reflections without external HDR network assets.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#060e0c');

  // Overhead warm ivory key softbox
  const keyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.05, 2.85), side: THREE.DoubleSide })
  );
  keyPanel.position.set(-4.5, 5.2, 4.5);
  keyPanel.lookAt(0, 0, 0);
  envScene.add(keyPanel);

  // Cool deep-teal vertical strip rim light (right rear)
  const rimTeal = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 11),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.95, 1.85), side: THREE.DoubleSide })
  );
  rimTeal.position.set(6.0, 0.5, -2.5);
  rimTeal.lookAt(0, 0, 0);
  envScene.add(rimTeal);

  // Warm burnt-copper floor bounce strip (left low)
  const bounceCopper = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 2.6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.15, 0.58), side: THREE.DoubleSide })
  );
  bounceCopper.position.set(-4.0, -4.5, 2.5);
  bounceCopper.lookAt(0, 0, 0);
  envScene.add(bounceCopper);

  // Crisp narrow specular highlight strip for metallic edge glints
  const specStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 4.35, 4.1), side: THREE.DoubleSide })
  );
  specStrip.position.set(2.8, 3.2, 5.8);
  specStrip.lookAt(0, 0, 0);
  envScene.add(specStrip);

  const envRT = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();

  keyPanel.geometry.dispose();
  (keyPanel.material as THREE.Material).dispose();
  rimTeal.geometry.dispose();
  (rimTeal.material as THREE.Material).dispose();
  bounceCopper.geometry.dispose();
  (bounceCopper.material as THREE.Material).dispose();
  specStrip.geometry.dispose();
  (specStrip.material as THREE.Material).dispose();

  return envRT.texture;
}
