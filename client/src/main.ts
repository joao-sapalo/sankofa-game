import './style.css';
import { buildUiShell } from './game/uiHtml';
import { createGameSession } from './game/gameSession';

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const ui = document.getElementById('ui') as HTMLDivElement;
buildUiShell(ui);
createGameSession(canvas);
