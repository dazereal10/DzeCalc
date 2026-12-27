/**
 * Pemetaan nama ikon di RESULT_META ke komponen lucide-react-native.
 * Dipisah agar kartu hasil dan panel penjelasan memakai ikon yang sama.
 */
import {
  Binary,
  Boxes,
  Braces,
  Cpu,
  Layers,
  Network,
  Radio,
  Route,
  ShieldCheck,
  Shuffle,
} from 'lucide-react-native'

export const RESULT_ICONS = {
  network: Network,
  layers: Layers,
  radio: Radio,
  shield: ShieldCheck,
  shuffle: Shuffle,
  route: Route,
  boxes: Boxes,
  cpu: Cpu,
  binary: Binary,
  braces: Braces,
}
