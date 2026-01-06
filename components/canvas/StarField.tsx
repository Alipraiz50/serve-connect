'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
// Ensure you have the maath declaration file or ignore the type if strictly necessary
// @ts-ignore
import * as random from 'maath/random/dist/maath-random.esm';

export default function StarField() {
  // FIX: Added 'null' as the initial value
  const ref = useRef<any>(null);
  
  // Generate random points in a sphere
  // @ts-ignore
  const sphere = random.inSphere(new Float32Array(6000), { radius: 1.2 });

  useFrame((state, delta) => {
    // Check if ref.current exists before rotating
    if (ref.current) {
      ref.current.rotation.x -= delta / 20;
      ref.current.rotation.y -= delta / 30;
    }
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={sphere} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="#818cf8"
          size={0.002}
          sizeAttenuation={true}
          depthWrite={false}
        />
      </Points>
    </group>
  );
}