// Curriculum metadata must describe existing conversations, not invented material.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const previous = {v:6, level:'B1', cards:{c01:{stage:2}}, conversationReviews:[{text:'thank you',unit:'A1·여행',due:123}]};
const previousJson = JSON.stringify(previous);
const context = {S:previous};
vm.createContext(context);
for (const file of ['conversations.js','task-framework.js']) {
  vm.runInContext(fs.readFileSync(path.join(root,'js',file),'utf8'), context, {filename:file});
}
const inventory = vm.runInContext(`({conversations:CONVERSATIONS, tasks:TASK_FRAMEWORK, get:taskFrameworkFor})`, context);
const conversationIds = Object.keys(inventory.conversations).sort();
const taskIds = Object.keys(inventory.tasks).sort();
assert.strictEqual(conversationIds.length,60,'the existing 60 conversations remain available');
assert.deepStrictEqual(taskIds,conversationIds,'every conversation has exactly one task description');
const norm = s => s.normalize('NFKC').toLowerCase().replace(/[’‘`]/g,"'").replace(/[^a-z0-9]+/g,' ').trim();
for (const id of conversationIds) {
  const task = inventory.get(id);
  const lesson = inventory.conversations[id];
  assert(task && task === inventory.tasks[id],`${id}: known ID resolves`);
  assert.strictEqual(typeof task.goal,'string',`${id}: goal is text`);
  assert(task.goal.trim() && task.context.trim() && task.support.trim() && task.transfer.trim(),`${id}: required descriptions are present`);
  assert(Array.isArray(task.demands) && task.demands.length && task.demands.every(s=>typeof s==='string' && s.trim()),`${id}: task demands are present`);
  assert(Array.isArray(task.phrases) && task.phrases.length,`${id}: task examples are present`);
  const lines = lesson.turns.flatMap(t=>[t[0],t[2]]).map(norm);
  for (const phrase of task.phrases) {
    assert(typeof phrase === 'string' && norm(phrase) && lines.some(line=>(` ${line} `).includes(` ${norm(phrase)} `)),`${id}: phrase must occur in the actual English conversation: ${phrase}`);
  }
  assert(!Object.prototype.hasOwnProperty.call(task,'issues'),`${id}: review concerns must not leak into user-facing data`);
}
assert.strictEqual(inventory.get('A0·없는 단원'),null,'unknown and old IDs fall back without inventing a task');
assert.strictEqual(inventory.get(null),null,'empty IDs are safe');
assert.strictEqual(JSON.stringify(context.S),previousJson,'reading metadata does not modify older learner data');
console.log('task framework: 60 existing conversations, verified expressions and legacy data PASS');
