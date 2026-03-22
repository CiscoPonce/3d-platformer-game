import { useMemo } from 'react';
import { RigidBody, CylinderCollider, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import { useWorld } from '../../lib/stores/useWorld';
import { Collectible3D } from '../Entities/Collectible3D';
import { Enemy3D } from '../Entities/Enemy3D';

export function PreludeWorld() {
  return (
    <group name="prelude-world">
      <CircuitBoardBase />
      <CyberpunkCity />
      <MountainNOA />
      <CyberPortal />
      <CityFurniture />
      <StreetEntities />
      <TechAtmosphere />
    </group>
  );
}

// 1. Circuit Board Style Base (Oval Platform)
function CircuitBoardBase() {
  const radiusX = 180;
  const radiusZ = 120;
  const thickness = 3;
  
  const [colorMap, normalMap, roughnessMap] = useTexture([
    '/textures/Asphalt016_1K-JPG_Color.jpg',
    '/textures/Asphalt016_1K-JPG_NormalGL.jpg',
    '/textures/Asphalt016_1K-JPG_Roughness.jpg',
  ]);
  
  useMemo(() => {
    [colorMap, normalMap, roughnessMap].forEach(texture => {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(30, 20);
    });
  }, [colorMap, normalMap, roughnessMap]);
  
  const circuitTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    
    ctx.fillStyle = '#0a1520';
    ctx.fillRect(0, 0, 512, 512);
    
    // Simple grid only
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.2;
    const gridSize = 32;
    for (let x = 0; x < 512; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    for (let y = 0; y < 512; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(10, 6);
    
    return texture;
  }, []);
  
  return (
    <group>
      <RigidBody type="fixed" position={[0, -thickness / 2, 0]} colliders={false} name="ground">
        <CuboidCollider args={[radiusX, thickness / 2, radiusZ]} />
        
        <mesh receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[radiusX * 2, thickness, radiusZ * 2]} />
          <meshStandardMaterial 
            map={colorMap}
            normalMap={normalMap}
            roughnessMap={roughnessMap}
            color="#1a2530"
            roughness={0.9}
            metalness={0.1}
          />
        </mesh>
        
        <mesh position={[0, thickness / 2 + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[radiusX * 2, radiusZ * 2]} />
          <meshBasicMaterial 
            map={circuitTexture}
            transparent
            opacity={0.9}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        
        <mesh position={[0, thickness / 2 + 0.01, 0]}>
          <boxGeometry args={[radiusX * 2, thickness, radiusZ * 2]} />
          <meshStandardMaterial 
            color="#00ffff"
            emissive="#00ffff"
            emissiveIntensity={0.2}
            transparent
            opacity={0.1}
            wireframe
          />
        </mesh>
      </RigidBody>
      

    </group>
  );
}



function CyberpunkCity() {
  const buildings = useMemo(() => {
    const arr = [];
    const centerX = 30;
    const centerZ = -10;
    
    for (let x = -4; x <= 4; x++) {
      for (let z = -4; z <= 4; z++) {
        if (Math.random() > 0.4) {
          const posX = centerX + x * 18;
          const posZ = centerZ + z * 18;
          
          const width = 6 + Math.random() * 4;
          const height = 15 + Math.random() * 25;
          const depth = 6 + Math.random() * 4;
          
          arr.push({
            key: `center-${x}-${z}`,
            position: [posX, height / 2, posZ] as [number, number, number],
            size: [width, height, depth] as [number, number, number],
            hasWindows: true,
          });
        }
      }
    }
    
    for (let i = 0; i < 15; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 60 + Math.random() * 80;
      const posX = Math.cos(angle) * distance;
      const posZ = Math.sin(angle) * distance;
      
      if ((posX * posX) / (160 * 160) + (posZ * posZ) / (100 * 100) < 1) {
        const width = 5 + Math.random() * 3;
        const height = 8 + Math.random() * 15;
        const depth = 5 + Math.random() * 3;
        
        arr.push({
          key: `outer-${i}`,
          position: [posX, height / 2, posZ] as [number, number, number],
          size: [width, height, depth] as [number, number, number],
          hasWindows: true,
        });
      }
    }
    
    return arr;
  }, []);
  
  return (
    <group name="cyberpunk-city">
      {buildings.map((b) => {
        const { key, ...buildingProps } = b;
        return <CyberBuilding key={key} {...buildingProps} />;
      })}
    </group>
  );
}

function CyberBuilding({ position, size, hasWindows }: any) {
  const [w, h, d] = size;
  
  const windowTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    
    // Dark building base
    ctx.fillStyle = '#0a1520';
    ctx.fillRect(0, 0, 128, 256);
    
    // Simple window grid
    const rows = Math.floor(h / 3);
    const cols = 2;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = 20 + col * 50;
        const y = 10 + row * (256 / rows);
        const isOn = Math.random() > 0.3;
        
        ctx.fillStyle = isOn ? '#00ffff' : '#1a2530';
        ctx.fillRect(x, y, 35, 20);
      }
    }
    
    return new THREE.CanvasTexture(canvas);
  }, [h]);
  
  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      <CuboidCollider args={[w / 2, h / 2, d / 2]} />
      
      <mesh castShadow={false} receiveShadow userData={{ collidable: true }} name="building">
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial 
          map={windowTexture}
          color="#0f1a25"
          emissive="#00ffff"
          emissiveIntensity={0.15}
          roughness={0.6}
          metalness={0.7}
        />
      </mesh>
      

    </RigidBody>
  );
}

function MountainNOA() {
  return (
    <group position={[-120, 0, -30]} name="mt-noa">
      <RigidBody type="fixed" colliders="hull">
        <mesh position={[0, 20, 0]} castShadow receiveShadow>
          <coneGeometry args={[35, 40, 8]} />
          <meshStandardMaterial 
            color="#1a2530"
            roughness={0.9}
            metalness={0.2}
          />
        </mesh>
        

        
        <mesh position={[0, 42, 0]}>
          <coneGeometry args={[2, 4, 4]} />
          <meshStandardMaterial 
            color="#ffffff"
            emissive="#00ffff"
            emissiveIntensity={1}
          />
        </mesh>
      </RigidBody>
      
      <mesh position={[0, 45, 0]} rotation={[0, Math.PI / 4, 0]}>
        <planeGeometry args={[15, 3]} />
        <meshBasicMaterial 
          color="#00ffff"
          transparent
          opacity={0.8}
        />
      </mesh>
    </group>
  );
}

function CyberPortal() {
  const { startClimbing } = useWorld();
  
  return (
    <group position={[-100, 0, -20]} name="portal">
      {/* Portal frame */}
      <mesh position={[0, 6, 0]} userData={{ collidable: true }}>
        <boxGeometry args={[2, 14, 2]} />
        <meshStandardMaterial 
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={1}
          metalness={0.9}
        />
      </mesh>
      <mesh position={[10, 6, 0]} userData={{ collidable: true }}>
        <boxGeometry args={[2, 14, 2]} />
        <meshStandardMaterial 
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={1}
          metalness={0.9}
        />
      </mesh>
      <mesh position={[5, 12, 0]} userData={{ collidable: true }}>
        <boxGeometry args={[12, 2, 2]} />
        <meshStandardMaterial 
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={1}
          metalness={0.9}
        />
      </mesh>
      
      {/* Portal trigger */}
      <RigidBody 
        type="fixed" 
        position={[5, 6, 0]}
        sensor
        onIntersectionEnter={(e) => {
          if (e.other.rigidBodyObject?.name === 'player') startClimbing();
        }}
      >
        <CuboidCollider args={[5, 6, 2]} sensor />
        <mesh>
          <boxGeometry args={[10, 12, 1]} />
          <meshStandardMaterial 
            color="#00ffff" 
            emissive="#00ffff" 
            emissiveIntensity={2} 
            transparent 
            opacity={0.6} 
          />
        </mesh>
      </RigidBody>
      
      <pointLight position={[5, 6, 3]} intensity={8} color="#00ffff" distance={30} />
      <pointLight position={[5, 6, -3]} intensity={4} color="#00ffff" distance={20} />
    </group>
  );
}

function CityFurniture() {
  const furniture = useMemo(() => {
    const items = [];
    
    // Street lights around city perimeter and main streets
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      const x = Math.cos(angle) * 130;
      const z = Math.sin(angle) * 85;
      items.push({
        type: 'streetlight',
        key: `light-${i}`,
        position: [x, 0, z] as [number, number, number],
      });
    }
    
    // Barriers around the city center
    for (let i = 0; i < 15; i++) {
      const angle = (i / 15) * Math.PI * 2;
      const distance = 50 + Math.random() * 20;
      const x = 30 + Math.cos(angle) * distance;
      const z = -10 + Math.sin(angle) * distance;
      
      items.push({
        type: 'barrier',
        key: `barrier-${i}`,
        position: [x, 0, z] as [number, number, number],
      });
    }
    
    // Tech crates scattered around
    for (let i = 0; i < 12; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 60 + Math.random() * 50;
      const x = Math.cos(angle) * distance;
      const z = Math.sin(angle) * distance;
      
      if ((x * x) / (150 * 150) + (z * z) / (95 * 95) < 1) {
        items.push({
          type: 'crate',
          key: `crate-${i}`,
          position: [x, 0, z] as [number, number, number],
          rotation: Math.random() * Math.PI * 2,
        });
      }
    }
    
    // Antenna towers at key locations
    const antennaPositions = [
      [100, 0, 50],
      [-100, 0, 50],
      [100, 0, -50],
      [-50, 0, -70],
      [0, 0, 90],
      [140, 0, 0],
    ];
    
    antennaPositions.forEach((pos, i) => {
      items.push({
        type: 'antenna',
        key: `antenna-${i}`,
        position: pos as [number, number, number],
      });
    });
    
    return items;
  }, []);
  
  return (
    <group name="city-furniture">
      {furniture.map((item) => {
        switch (item.type) {
          case 'streetlight':
            return <StreetLight key={item.key} position={item.position} />;
          case 'barrier':
            return <Barrier key={item.key} position={item.position} />;
          case 'crate':
            return <TechCrate key={item.key} position={item.position} rotation={item.rotation || 0} />;
          case 'antenna':
            return <AntennaTower key={item.key} position={item.position} />;
          default:
            return null;
        }
      })}
    </group>
  );
}

function StreetLight({ position }: { position: [number, number, number] }) {
  return (
    <RigidBody type="fixed" position={[position[0], 0, position[2]]} colliders={false}>
      <CuboidCollider args={[0.3, 3, 0.3]} />
      
      {/* Pole */}
      <mesh position={[0, 3, 0]} userData={{ collidable: true }} name="streetlight">
        <cylinderGeometry args={[0.2, 0.2, 6]} />
        <meshStandardMaterial color="#2a2a3a" metalness={0.8} roughness={0.3} />
      </mesh>
      
      {/* Light fixture */}
      <mesh position={[0, 6.5, 0]}>
        <boxGeometry args={[0.8, 0.5, 0.8]} />
        <meshStandardMaterial 
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={1}
        />
      </mesh>
      
      {/* Light */}
      <pointLight position={[0, 6, 0]} color="#00ffff" intensity={1.5} distance={12} />
    </RigidBody>
  );
}

function Barrier({ position }: { position: [number, number, number] }) {
  return (
    <RigidBody type="fixed" position={[position[0], 0, position[2]]} colliders={false}>
      <CuboidCollider args={[0.3, 0.5, 0.3]} />
      
      <mesh position={[0, 0.5, 0]} userData={{ collidable: true }} name="barrier">
        <cylinderGeometry args={[0.3, 0.3, 1]} />
        <meshStandardMaterial 
          color="#ff6600"
          emissive="#ff6600"
          emissiveIntensity={0.3}
          metalness={0.7}
          roughness={0.4}
        />
      </mesh>
      
      {/* Warning stripes */}
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.31, 0.31, 0.2]} />
        <meshBasicMaterial color="#ffff00" />
      </mesh>
    </RigidBody>
  );
}

function TechCrate({ position, rotation }: { position: [number, number, number]; rotation: number }) {
  return (
    <RigidBody type="fixed" position={[position[0], 0.8, position[2]]} rotation={[0, rotation, 0]} colliders={false}>
      <CuboidCollider args={[0.8, 0.8, 0.8]} />
      
      <mesh userData={{ collidable: true }} name="crate">
        <boxGeometry args={[1.6, 1.6, 1.6]} />
        <meshStandardMaterial 
          color="#1a2530"
          metalness={0.6}
          roughness={0.7}
        />
      </mesh>
      
      {/* Cyan corner accents */}
      {[
        [-0.8, 0.8, -0.8],
        [0.8, 0.8, -0.8],
        [-0.8, 0.8, 0.8],
        [0.8, 0.8, 0.8],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <boxGeometry args={[0.2, 0.2, 0.2]} />
          <meshStandardMaterial 
            color="#00ffff"
            emissive="#00ffff"
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}
    </RigidBody>
  );
}

function AntennaTower({ position }: { position: [number, number, number] }) {
  return (
    <RigidBody type="fixed" position={[position[0], 0, position[2]]} colliders={false}>
      <CuboidCollider args={[0.5, 5, 0.5]} />
      
      {/* Base */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.5, 1, 1.5]} />
        <meshStandardMaterial color="#2a2a3a" metalness={0.7} roughness={0.4} />
      </mesh>
      
      {/* Tower */}
      <mesh position={[0, 5, 0]} userData={{ collidable: true }} name="antenna">
        <cylinderGeometry args={[0.2, 0.4, 8]} />
        <meshStandardMaterial color="#3a3a4a" metalness={0.8} roughness={0.3} />
      </mesh>
      
      {/* Antenna dishes */}
      {[3, 5, 7].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, i * Math.PI / 3]}>
          <cylinderGeometry args={[0.6, 0.6, 0.1, 16]} />
          <meshStandardMaterial 
            color="#00ffff"
            emissive="#00ffff"
            emissiveIntensity={0.3}
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
      ))}
      
      {/* Blinking light on top */}
      <mesh position={[0, 9.5, 0]}>
        <sphereGeometry args={[0.3, 8, 8]} />
        <meshStandardMaterial 
          color="#ff0000"
          emissive="#ff0000"
          emissiveIntensity={2}
        />
      </mesh>
      <pointLight position={[0, 9.5, 0]} color="#ff0000" intensity={1} distance={8} />
    </RigidBody>
  );
}

function StreetEntities() {
  const entities = useMemo(() => {
    const collectibles = [];
    const enemies = [];
    
    for (let i = 0; i < 30; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 30 + Math.random() * 120;
      const x = Math.cos(angle) * distance;
      const z = Math.sin(angle) * distance;
      
      if ((x * x) / (160 * 160) + (z * z) / (100 * 100) < 1) {
        collectibles.push({
          key: `col-${i}`,
          pos: [x, 1.5, z] as [number, number, number],
          type: Math.random() > 0.8 ? 'gem' : 'coin',
        });
      }
    }
    
    for (let i = 0; i < 5; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const distance = 50 + Math.random() * 80;
      const x = Math.cos(angle) * distance;
      const z = Math.sin(angle) * distance;
      
      enemies.push({
        key: `enemy-${i}`,
        pos: [x, 2, z] as [number, number, number],
      });
    }
    
    return { collectibles, enemies };
  }, []);
  
  return (
    <group name="entities">
      {entities.collectibles.map(({ key, pos, type }) => (
        <Collectible3D key={key} position={pos} type={type as any} />
      ))}
      {entities.enemies.map(({ key, pos }) => (
        <Enemy3D key={key} position={pos} patrolRange={15} speed={1.5} />
      ))}
    </group>
  );
}

function TechAtmosphere() {
  const backgroundTexture = useTexture('/textures/Background_4.png');
  
  useMemo(() => {
    if (backgroundTexture) {
      backgroundTexture.mapping = THREE.EquirectangularReflectionMapping;
      backgroundTexture.colorSpace = THREE.SRGBColorSpace;
    }
  }, [backgroundTexture]);
  
  return (
    <group>
      <mesh scale={[1, 1, 1]} rotation={[0, Math.PI, 0]}>
        <sphereGeometry args={[400, 60, 40]} />
        <meshBasicMaterial 
          map={backgroundTexture} 
          side={THREE.BackSide}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
      
      <fog attach="fog" args={['#0a1520', 100, 300]} />
      
      <ambientLight intensity={0.3} color="#4080ff" />
      <hemisphereLight args={['#4080ff', '#0a1520', 0.4]} />
      
      <directionalLight
        position={[-100, 120, -80]}
        intensity={1.0}
        color="#80b0ff"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-far={400}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
      />
      

    </group>
  );
}

export default PreludeWorld;
