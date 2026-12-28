// Positive evidence required for a hardware-backed run; default test mode
// remains SwiftShader for reproducibility. The reported adapter is also logged
// so a reviewer can check virtualization and real device evidence separately.
function hardwareRenderer(renderer) {
  return typeof renderer === 'string' && !!renderer.trim() &&
    !/swiftshader|llvmpipe|softpipe|software|basic render|swrast|lavapipe|unknown|unavailable/i.test(renderer);
}
module.exports={hardwareRenderer};
