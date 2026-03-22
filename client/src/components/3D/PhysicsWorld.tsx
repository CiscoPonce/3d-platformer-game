import { Physics } from '@react-three/rapier';
import { ReactNode } from 'react';

interface PhysicsWorldProps {
  children: ReactNode;
  gravity?: [number, number, number];
  debug?: boolean;
}

export function PhysicsWorld({ 
  children, 
  gravity = [0, -20, 0],
  debug = false 
}: PhysicsWorldProps) {
  return (
    <Physics 
      gravity={gravity} 
      debug={debug}
      timeStep="vary"
      paused={false}
    >
      {children}
    </Physics>
  );
}

export default PhysicsWorld;
