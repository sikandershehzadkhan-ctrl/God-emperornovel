import assert from 'node:assert/strict';
import fs from 'node:fs';

const app=fs.readFileSync('public/app.js','utf8');
const served=fs.readFileSync('public/app-17.24.0.js','utf8');
assert.ok(served.includes('const menuFocusable=()=>'),'Served application bundle must include the accessible drawer behavior');
assert.ok(app.includes('id="imperialMenuDrawer" aria-label="Main navigation" aria-hidden="true" tabindex="-1"'),'Navigation drawer must be programmatically focusable');
assert.ok(app.includes("const menuFocusable=()=>"),'Drawer must identify keyboard-focusable controls');
assert.ok(app.includes("(menuFocusable()[0]||menuDrawer)?.focus()"),'Opening the drawer must move focus into it');
assert.ok(app.includes("if(e.key==='Escape'){e.preventDefault();closeMenu({restoreFocus:true});return}"),'Escape must close an open drawer and restore focus');
assert.ok(app.includes("if(e.shiftKey&&(document.activeElement===first||document.activeElement===menuDrawer))"),'Shift+Tab must wrap focus to the final drawer control');
assert.ok(app.includes("else if(!e.shiftKey&&document.activeElement===last)"),'Tab must wrap focus to the first drawer control');
assert.ok(app.includes("if(restoreFocus&&wasOpen)menuButton?.focus()"),'Closing the drawer must optionally restore focus to its trigger');
assert.ok(app.includes("if(menuButton?.getAttribute('aria-expanded')!=='true')return"),'Keyboard handling must not intercept keys while the drawer is closed');
console.log('Imperial navigation accessibility regression passed: focus entry, keyboard trap, Escape close and focus restoration.');
