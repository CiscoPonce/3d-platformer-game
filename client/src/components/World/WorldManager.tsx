import { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Platform3D, FloatingPlatform, MovingPlatform, BouncyPlatform } from './Platform3D';
import { Collectible3D } from '../Entities/Collectible3D';
import { Enemy3D } from '../Entities/Enemy3D';
import { useGame } from '../../lib/stores/useGame';

const CHUNK_SIZE = 50;
const RENDER_DISTANCE = 2;
const PLATFORM_MIN_HEIGHT = 0;
const PLATFORM_MAX_HEIGHT = 8;

interface Chunk {
  x: number;
  z: number;
  platforms: PlatformData[];
  collectibles: CollectibleData[];
  enemies: EnemyData[];
}

interface PlatformData {
  position: [number, number, number];
  size: [number, number, number];
  type: 'static' | 'moving' | 'bouncy' | 'floating';
}

interface CollectibleData {
  position: [number, number, number];
  type: 'coin' | 'gem' | 'health';
}

interface EnemyData {
  position: [number, number, number];
  patrolRange: number;
  speed: number;
}

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = Math.sin(s * 12.9898 + 78.233) * 43758.5453;
    return s - Math.floor(s);
  };
}

function generateChunk(chunkX: number, chunkZ: number, worldSeed: number): Chunk {
  const platforms: PlatformData[] = [];
  const collectibles: CollectibleData[] = [];
  const enemies: EnemyData[] = [];
  
  const seed = worldSeed + chunkX * 1000 + chunkZ;
  const random = seededRandom(seed);

  const platformCount = Math.floor(random() * 4 + 2);
  
  for (let i = 0; i < platformCount; i++) {
    const localX = (random() - 0.5) * (CHUNK_SIZE - 15);
    const localZ = (random() - 0.5) * (CHUNK_SIZE - 15);
    const worldX = chunkX * CHUNK_SIZE + localX;
    const worldZ = chunkZ * CHUNK_SIZE + localZ;
    const worldY = random() * (PLATFORM_MAX_HEIGHT - PLATFORM_MIN_HEIGHT) + PLATFORM_MIN_HEIGHT;
    
    const typeRoll = random();
    let type: PlatformData['type'] = 'static';
    if (typeRoll > 0.85) type = 'bouncy';
    else if (typeRoll > 0.7) type = 'moving';
    else if (typeRoll > 0.5) type = 'floating';

    const width = random() * 4 + 3;
    const depth = random() * 4 + 3;
    const height = random() * 0.5 + 0.3;

    platforms.push({
      position: [worldX, worldY, worldZ],
      size: [width, height, depth],
      type,
    });

    if (random() > 0.4) {
      const coinCount = Math.floor(random() * 3) + 1;
      for (let j = 0; j < coinCount; j++) {
        collectibles.push({
          position: [
            worldX + (random() - 0.5) * width * 0.5,
            worldY + 1.5,
            worldZ + (random() - 0.5) * depth * 0.5
          ],
          type: random() > 0.85 ? (random() > 0.5 ? 'gem' : 'health') : 'coin',
        });
      }
    }
  }

  if (random() > 0.6) {
    const enemyCount = Math.floor(random() * 2) + 1;
    for (let i = 0; i < enemyCount; i++) {
      const platIdx = Math.floor(random() * platforms.length);
      const plat = platforms[platIdx];
      enemies.push({
        position: [plat.position[0], plat.position[1] + 0.5, plat.position[2]],
        patrolRange: random() * 3 + 2,
        speed: random() * 1 + 1.5,
      });
    }
  }

  return { x: chunkX, z: chunkZ, platforms, collectibles, enemies };
}

function ChunkComponent({ chunk }: { chunk: Chunk }) {
  return (
    <group>
      {chunk.platforms.map((platform, i) => {
        const key = `p_${chunk.x}_${chunk.z}_${i}`;
        switch (platform.type) {
          case 'moving':
            return (
              <MovingPlatform
                key={key}
                position={platform.position}
                size={platform.size as [number, number, number]}
                range={4}
                speed={0.8}
              />
            );
          case 'bouncy':
            return (
              <BouncyPlatform
                key={key}
                position={platform.position}
              />
            );
          case 'floating':
            return (
              <FloatingPlatform
                key={key}
                position={platform.position}
                size={platform.size as [number, number, number]}
              />
            );
          default:
            return (
              <Platform3D
                key={key}
                position={platform.position}
                size={platform.size as [number, number, number]}
              />
            );
        }
      })}
      {chunk.collectibles.map((c, i) => (
        <Collectible3D
          key={`c_${chunk.x}_${chunk.z}_${i}`}
          position={c.position}
          type={c.type}
        />
      ))}
      {chunk.enemies.map((e, i) => (
        <Enemy3D
          key={`e_${chunk.x}_${chunk.z}_${i}`}
          position={e.position}
          patrolRange={e.patrolRange}
          speed={e.speed}
        />
      ))}
    </group>
  );
}

export function WorldManager() {
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const { gameState, playerPosition } = useGame();
  const worldSeed = useMemo(() => Math.random() * 10000, []);
  const loadedKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    loadedKeysRef.current.clear();
    setChunks([]);
  }, [gameState]);

  useFrame(() => {
    if (gameState !== 'playing') return;

    const playerChunkX = Math.floor(playerPosition.x / CHUNK_SIZE);
    const playerChunkZ = Math.floor(playerPosition.z / CHUNK_SIZE);

    const newChunks: Chunk[] = [];
    let hasNewChunks = false;

    for (let dx = -RENDER_DISTANCE; dx <= RENDER_DISTANCE; dx++) {
      for (let dz = -RENDER_DISTANCE; dz <= RENDER_DISTANCE; dz++) {
        const chunkX = playerChunkX + dx;
        const chunkZ = playerChunkZ + dz;
        const key = `${chunkX}_${chunkZ}`;

        if (!loadedKeysRef.current.has(key)) {
          const chunk = generateChunk(chunkX, chunkZ, worldSeed);
          loadedKeysRef.current.add(key);
          newChunks.push(chunk);
          hasNewChunks = true;
        }
      }
    }

    if (hasNewChunks) {
      setChunks(prev => {
        const allChunks = [...prev, ...newChunks];
        return allChunks.filter(chunk => {
          const key = `${chunk.x}_${chunk.z}`;
          const dx = Math.abs(chunk.x - playerChunkX);
          const dz = Math.abs(chunk.z - playerChunkZ);
          if (dx > RENDER_DISTANCE + 1 || dz > RENDER_DISTANCE + 1) {
            loadedKeysRef.current.delete(key);
            return false;
          }
          return true;
        });
      });
    }
  });

  return (
    <group>
      <Platform3D position={[0, -0.5, 0]} size={[15, 1, 15]} color="#2a2a3a" />
      <Platform3D position={[0, -10, 0]} size={[200, 1, 200]} color="#1a1a2e" />
      {chunks.map((chunk) => (
        <ChunkComponent key={`${chunk.x}_${chunk.z}`} chunk={chunk} />
      ))}
    </group>
  );
}

export default WorldManager;
