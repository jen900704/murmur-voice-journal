// The label of the 一起玩 door on the 換角度 home. A tiny module of its own, so the home page
// can show the door without loading the feature (js/modes/modes-view.js loads on first use).
import { loc } from '../locale.js';
export const DOOR_TEXT = loc('modes.door', { zh: '一起玩', en: 'Play together' });
export const DOOR_HASH = '#play';
