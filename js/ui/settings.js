// "作戦設定": start time and smoking habit, saved to localStorage.

import { toLocalInputValue, shortDateTime } from '../format.js';
import { toast } from '../lib/toast.js';

const $ = id => document.getElementById(id);
const FIELDS = ['perDay', 'price', 'perPack']; // input ids are "in" + capitalised name

/** @param {() => void} onChange  called after the settings are saved */
export function initSettings(app, onChange) {
  const { state, save } = app.store;
  const input = name => $('in' + name[0].toUpperCase() + name.slice(1));
  const defaultStart = Date.parse(app.config.startAt);

  const fill = () => {
    $('inStart').value = toLocalInputValue(state.start);
    FIELDS.forEach(f => { input(f).value = state[f]; });
  };

  $('resetBtn').textContent = `開始日時を ${shortDateTime(defaultStart, app.config.timeZone)} に戻す`;

  $('saveBtn').onclick = () => {
    const start = new Date($('inStart').value).getTime();
    if (!isNaN(start)) state.start = Math.min(start, Date.now());
    FIELDS.forEach(f => { state[f] = +input(f).value || app.config.defaults[f]; });
    save(); fill(); onChange();
    toast('作戦設定を更新した');
  };

  $('resetBtn').onclick = () => {
    state.start = defaultStart;
    save(); fill(); onChange();
    toast(`開始日時を ${shortDateTime(defaultStart, app.config.timeZone)} に戻した`);
  };

  fill();
}
