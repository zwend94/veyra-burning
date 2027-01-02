import assert from 'node:assert/strict';
import check from './gpu-check.cjs';
for(const renderer of ['ANGLE (Google, Vulkan SwiftShader Device)', 'llvmpipe (LLVM)', 'Mesa softpipe', 'Microsoft Basic Render Driver', 'lavapipe', null, '', 'unknown']) assert.equal(check.hardwareRenderer(renderer),false);
for(const renderer of ['ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Direct3D11)', 'Mesa Intel(R) UHD Graphics', 'Apple M5']) assert.equal(check.hardwareRenderer(renderer),true);
console.log('ok    hardware verification refuses software and unreported renderer');
