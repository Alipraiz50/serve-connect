'use client';

import { Canvas } from '@react-three/fiber';
// Ensure this path is correct based on your folder structure
import StarField from '@/components/canvas/StarField'; 

// CRITICAL: This must be 'export default function'
export default function Background3D() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 1] }}>
        <StarField />
      </Canvas>
    </div>
  );
}