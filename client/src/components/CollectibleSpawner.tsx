import { useFrame } from '@react-three/fiber';
import { useGame } from '../lib/stores/useGame';
import { useAudio } from '../lib/stores/useAudio';
import Collectible from './Collectible';
import * as THREE from 'three';

export default function CollectibleSpawner() {
  const {
    platforms,
    collectibles,
    addCollectible,
    removeCollectible,
    incrementCollectibles,
    playerPosition,
    phase,
  } = useGame();
  const { playSuccess } = useAudio();

  useFrame(() => {
    if (phase !== 'playing') return;

    // Spawn logic
    const lastPlatform = platforms[platforms.length - 1];
    if (lastPlatform && lastPlatform.position[0] > playerPosition.x) {
      const shouldSpawn = Math.random() < 0.6; // 60% chance to spawn on a platform
      const lastCollectible = collectibles[collectibles.length - 1];
      const spawnX = lastPlatform.position[0];

      if (shouldSpawn && (!lastCollectible || spawnX > lastCollectible.position[0] + 5)) {
        const collectible = {
          id: `collectible_${Date.now()}`,
          position: [spawnX, lastPlatform.position[1] + 2, 0],
        };
        addCollectible(collectible);
      }
    }

    // Collision and cleanup logic
    const playerVec = new THREE.Vector3(playerPosition.x, playerPosition.y, playerPosition.z);
    collectibles.forEach(collectible => {
      const collectibleVec = new THREE.Vector3(...collectible.position);
      if (playerVec.distanceTo(collectibleVec) < 1.5) {
        removeCollectible(collectible.id);
        incrementCollectibles();
        playSuccess();
      }

      // Cleanup old collectibles
      if (collectible.position[0] < playerPosition.x - 50) {
        removeCollectible(collectible.id);
      }
    });
  });

  return (
    <group>
      {collectibles.map(collectible => (
        <Collectible key={collectible.id} position={collectible.position} />
      ))}
    </group>
  );
}
