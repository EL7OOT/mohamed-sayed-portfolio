import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useNavStore } from "@/game/state";
import {
  introView,
  destinationView,
  overviewView,
  type CamView,
} from "@/game/nav";

/**
 * The one stepper: drives the camera every frame.
 * Ambient drift + cursor parallax in free exploration, smooth damped
 * transitions to destinations, respectful of reduced motion.
 */
export function CameraRig() {
  const target = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const curLook = useRef(new THREE.Vector3(0, 2.4, 0));
  const drift = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = useNavStore.getState();
    const narrow = state.size.width < 640;

    let view: CamView;
    if (s.phase === "intro") {
      drift.current += s.reducedMotion ? 0 : dt * 0.04;
      const a = drift.current;
      const intro = introView(narrow);
      view = {
        position: [
          intro.position[0] + Math.sin(a) * 2,
          intro.position[1] + Math.sin(a * 1.6) * 0.5,
          intro.position[2],
        ],
        look: intro.look,
      };
    } else if (s.activeDest) {
      view = destinationView(s.activeDest, narrow);
      // Gentle idle drift while admiring a destination (never during entry).
      if (!s.reducedMotion) {
        const t = state.clock.elapsedTime;
        view = {
          position: [
            view.position[0] + Math.sin(t * 0.32) * 0.4,
            view.position[1] + Math.sin(t * 0.47) * 0.22,
            view.position[2] + Math.cos(t * 0.29) * 0.4,
          ],
          look: view.look,
        };
      }
    } else {
      drift.current += s.reducedMotion ? 0 : dt * 0.045;
      const a = drift.current;
      const overview = overviewView(narrow);
      view = {
        position: [
          overview.position[0] + Math.sin(a) * 2.4,
          overview.position[1] + Math.sin(a * 1.7) * 0.6,
          overview.position[2] + Math.cos(a) * 1.6,
        ],
        look: overview.look,
      };
    }

    target.set(...view.position);
    look.set(...view.look);
    // Dev hook: current target for sandbox checks.
    (window as unknown as { __camTarget?: string }).__camTarget =
      `${target.x.toFixed(2)},${target.y.toFixed(2)},${target.z.toFixed(2)}`;


    // Subtle cursor parallax while free-exploring (not during transitions).
    if (
      s.phase === "world" &&
      !s.activeDest &&
      !s.reducedMotion
    ) {
      target.x += state.pointer.x * 1.3;
      target.y += state.pointer.y * 0.7;
    }

    if (s.instantCamera) {
      state.camera.position.copy(target);
      curLook.current.copy(look);
      s.finishInstant();
    } else {
      const k = s.reducedMotion ? 9 : 2.4;
      const t = 1 - Math.exp(-k * dt);
      state.camera.position.lerp(target, t);
      curLook.current.lerp(look, t);
    }
    state.camera.lookAt(curLook.current);
    // Dev hook: live camera position for sandbox checks (verify scripts).
    (window as unknown as { __camPos?: string }).__camPos =
      `${state.camera.position.x.toFixed(2)},${state.camera.position.y.toFixed(2)},${state.camera.position.z.toFixed(2)}`;
  });


  return null;
}
